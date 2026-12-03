#!/usr/bin/env python3
"""Google Search Console API v1 verification & sitemap audit CLI for sc-domain:celiovieira.com."""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import socket
import sys
import threading
import time
import urllib.parse
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from pathlib import Path
from typing import Any
import requests
from google.auth.transport.requests import AuthorizedSession, Request
from google.oauth2 import credentials as oauth_credentials
from google.oauth2 import service_account

DEFAULT_SITE_URL = "sc-domain:celiovieira.com"
DEFAULT_BASE_URL = "https://celiovieira.com"
DEFAULT_SITEMAP_URL = f"{DEFAULT_BASE_URL}/sitemap.xml"
DEFAULT_TOKEN_PATH = Path.home() / ".config" / "celiovieira" / "gsc-token.json"

WEBMASTERS_SCOPE = "https://www.googleapis.com/auth/webmasters"
WEBMASTERS_READONLY_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly"

PRIORITY_PATHS = [
    "/",
    "/pt",
    "/about",
    "/pt/about",
    "/ventures",
    "/pt/ventures",
    "/ventures/swango",
    "/ventures/ragon",
    "/ventures/memon",
    "/topics",
    "/topics/applied-ai-rag",
    "/blog",
    "/pt/blog",
    "/academy",
    "/pt/academy",
    "/blog/aldeon-unified-edge-ssr-multi-cloud-ecosystem",
    "/blog/ragon-air-gapped-zero-leak-rag-studio",
]

ALIAS_PROBES = [
    f"{DEFAULT_BASE_URL}/celiovieira",
    f"{DEFAULT_BASE_URL}/celio_vieira",
    f"{DEFAULT_BASE_URL}/celio-vieira",
    f"{DEFAULT_BASE_URL}/founder",
    "https://www.celiovieira.com/",
]

ENTITY_QUERY_REGEX = r"(celio.?vieira|celio1878|aldeon|swango|ragon|memon|handspeak|agy)"


class AuthConfigurationError(RuntimeError):
    """Raised when Search Console credentials are unavailable."""


@dataclass(frozen=True)
class InspectionTarget:
    url: str
    kind: str  # "canonical" or "alias"


def normalize_comparable_url(url: str | None) -> str:
    if not url:
        return ""
    parsed = urllib.parse.urlsplit(url.strip())
    path = parsed.path or ""
    if path == "/":
        path = ""
    return urllib.parse.urlunsplit((parsed.scheme.lower(), parsed.netloc.lower(), path, parsed.query, ""))


def parse_sitemap_urls(xml_text: str) -> list[str]:
    root = ET.fromstring(xml_text)
    seen: set[str] = set()
    urls: list[str] = []
    for elem in root.iter():
        if elem.tag.endswith("loc") and elem.text:
            loc = elem.text.strip()
            if loc and loc not in seen:
                seen.add(loc)
                urls.append(loc)
    return urls


def fetch_sitemap_urls(sitemap_url: str, timeout: int = 20) -> list[str]:
    if sitemap_url.startswith(("http://", "https://")):
        resp = requests.get(sitemap_url, timeout=timeout)
        resp.raise_for_status()
        return parse_sitemap_urls(resp.text)
    return parse_sitemap_urls(Path(sitemap_url).read_text(encoding="utf-8"))


def build_inspection_targets(
    mode: str,
    base_url: str,
    sitemap_urls: list[str],
    custom_urls: list[str] | None = None,
) -> list[InspectionTarget]:
    base = base_url.rstrip("/")
    seen: set[str] = set()
    targets: list[InspectionTarget] = []

    def add(url: str, kind: str) -> None:
        if url not in seen:
            seen.add(url)
            targets.append(InspectionTarget(url=url, kind=kind))

    if mode == "custom":
        for item in custom_urls or []:
            add(item, "canonical")
        return targets

    if mode == "priority":
        for path_part in PRIORITY_PATHS:
            add(f"{base}{path_part}", "canonical")
        for alias in ALIAS_PROBES:
            add(alias, "alias")
        return targets

    for loc in sitemap_urls:
        add(loc, "canonical")
    if mode == "full":
        for alias in ALIAS_PROBES:
            add(alias, "alias")
    return targets


def resolve_credentials(
    auth_mode: str = "auto",
    scope: str = WEBMASTERS_SCOPE,
    service_account_path: str | None = None,
    token_path: Path = DEFAULT_TOKEN_PATH,
) -> tuple[Any, str]:
    sa_candidate = service_account_path or os.environ.get("GOOGLE_APPLICATION_CREDENTIALS", "")
    if auth_mode in ("auto", "service-account") and sa_candidate:
        sa_path = Path(sa_candidate).expanduser()
        if not sa_path.is_file():
            raise AuthConfigurationError(f"Service account file not found: {sa_path}")
        return service_account.Credentials.from_service_account_file(str(sa_path), scopes=[scope]), "service_account"

    effective_token = Path(os.environ.get("GSC_TOKEN_FILE", str(token_path))).expanduser()
    if auth_mode in ("auto", "oauth") and effective_token.is_file():
        creds = oauth_credentials.Credentials.from_authorized_user_file(str(effective_token), scopes=[scope])
        if creds.expired and creds.refresh_token:
            creds.refresh(Request())
        return creds, "oauth_cached"

    raise AuthConfigurationError(
        "No Search Console credentials found. Set GOOGLE_APPLICATION_CREDENTIALS=/path/to/sa.json "
        "and grant its service account email Full access on sc-domain:celiovieira.com."
    )


class SearchConsoleClient:
    """Thin Search Console API v1 + Webmasters v3 REST client."""

    def __init__(self, session: Any, site_url: str = DEFAULT_SITE_URL) -> None:
        self.session = session
        self.site_url = site_url
        self._encoded_site = urllib.parse.quote(site_url, safe="")

    def _request_json(self, method: str, url: str, json_body: dict[str, Any] | None = None) -> dict[str, Any]:
        last_error: Exception | None = None
        for attempt in range(4):
            try:
                resp = self.session.request(method, url, json=json_body, timeout=(15, 120))
            except requests.exceptions.RequestException as exc:
                last_error = exc
                if attempt < 3:
                    time.sleep(1.5 * (2**attempt))
                    continue
                raise RuntimeError(f"Search Console API {method} {url} transport error: {exc}") from exc
            if resp.status_code in (429, 500, 502, 503) and attempt < 3:
                last_error = RuntimeError(f"HTTP {resp.status_code}")
                time.sleep(1.5 * (2**attempt))
                continue
            if not resp.ok:
                raise RuntimeError(f"Search Console API {method} {url} failed ({resp.status_code}): {resp.text[:500]}")
            return resp.json() if resp.text else {}
        raise RuntimeError(f"Search Console API request failed: {last_error}")

    def list_sites(self) -> dict[str, Any]:
        return self._request_json("GET", "https://www.googleapis.com/webmasters/v3/sites")

    def list_sitemaps(self) -> dict[str, Any]:
        return self._request_json("GET", f"https://www.googleapis.com/webmasters/v3/sites/{self._encoded_site}/sitemaps")

    def submit_sitemap(self, feedpath: str) -> dict[str, Any]:
        encoded_feed = urllib.parse.quote(feedpath, safe="")
        return self._request_json(
            "PUT",
            f"https://www.googleapis.com/webmasters/v3/sites/{self._encoded_site}/sitemaps/{encoded_feed}",
        )

    def inspect_url(self, inspection_url: str, language_code: str = "en-US") -> dict[str, Any]:
        return self._request_json(
            "POST",
            "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
            json_body={"inspectionUrl": inspection_url, "siteUrl": self.site_url, "languageCode": language_code},
        )

    def query_analytics(
        self,
        start_date: str,
        end_date: str,
        dimensions: list[str],
        row_limit: int = 50,
        dimension_filter_groups: list[dict[str, Any]] | None = None,
        data_state: str = "all",
    ) -> dict[str, Any]:
        body: dict[str, Any] = {
            "startDate": start_date,
            "endDate": end_date,
            "dimensions": dimensions,
            "rowLimit": row_limit,
            "dataState": data_state,
        }
        if dimension_filter_groups:
            body["dimensionFilterGroups"] = dimension_filter_groups
        return self._request_json(
            "POST",
            f"https://www.googleapis.com/webmasters/v3/sites/{self._encoded_site}/searchAnalytics/query",
            json_body=body,
        )


def classify_inspection_result(target: InspectionTarget, payload: dict[str, Any]) -> dict[str, Any]:
    result = payload.get("inspectionResult", {})
    idx = result.get("indexStatusResult", {})
    rich = result.get("richResultsResult", {})
    verdict = idx.get("verdict", "VERDICT_UNSPECIFIED")
    coverage_state = idx.get("coverageState", "")
    robots_state = idx.get("robotsTxtState", "")
    indexing_state = idx.get("indexingState", "")
    fetch_state = idx.get("pageFetchState", "")
    user_canonical = idx.get("userCanonical")
    google_canonical = idx.get("googleCanonical")
    rich_verdict = rich.get("verdict", "VERDICT_UNSPECIFIED")
    rich_types = [item["richResultType"] for item in rich.get("detectedItems", []) or [] if item.get("richResultType")]

    issues: list[str] = []
    status = "ok"
    if robots_state == "DISALLOWED":
        issues.append("Blocked by robots.txt")
        status = "error"
    if fetch_state in ("SERVER_ERROR", "ACCESS_FORBIDDEN", "ACCESS_DENIED", "BLOCKED_ROBOTS_TXT"):
        issues.append(f"Fetch error: {fetch_state}")
        status = "error"
    elif target.kind == "canonical" and fetch_state in ("NOT_FOUND", "SOFT_404", "REDIRECT_ERROR", "OTHER_ERROR"):
        issues.append(f"Canonical fetch error: {fetch_state}")
        status = "error"
    if target.kind == "canonical" and ("NOINDEX" in indexing_state.upper() or "BLOCKED" in indexing_state.upper()):
        issues.append(f"Indexing blocked: {indexing_state}")
        status = "error"
    if target.kind == "canonical" and google_canonical and user_canonical:
        if normalize_comparable_url(google_canonical) != normalize_comparable_url(user_canonical):
            issues.append(f"Canonical mismatch (user={user_canonical} vs google={google_canonical})")
            status = "warning" if status != "error" else status
    if rich_verdict == "FAIL":
        issues.append("Rich results FAIL")
        status = "warning" if status != "error" else status
    if status == "ok" and verdict == "FAIL":
        issues.append(f"Inspection verdict FAIL ({coverage_state})")
        status = "error"
    elif status == "ok" and verdict == "NEUTRAL":
        lower_cov = coverage_state.lower()
        if any(tok in lower_cov for tok in ("unknown", "discovered", "crawled")):
            status = "pending_index"
        elif target.kind == "canonical" and "redirect" in lower_cov:
            issues.append(f"Canonical URL redirects ({coverage_state})")
            status = "error"
        elif target.kind == "canonical":
            issues.append(f"Neutral state: {coverage_state}")
            status = "warning"

    return {
        "url": target.url,
        "kind": target.kind,
        "status": status,
        "verdict": verdict,
        "coverageState": coverage_state,
        "robotsTxtState": robots_state,
        "indexingState": indexing_state,
        "pageFetchState": fetch_state,
        "lastCrawlTime": idx.get("lastCrawlTime"),
        "userCanonical": user_canonical,
        "googleCanonical": google_canonical,
        "richResultsVerdict": rich_verdict,
        "richResultTypes": rich_types,
        "issues": issues,
    }


def run_analytics_audit(client: SearchConsoleClient, days: int = 90) -> dict[str, Any]:
    end_date = dt.date.today().isoformat()
    start_date = (dt.date.today() - dt.timedelta(days=days)).isoformat()
    top_queries = client.query_analytics(start_date, end_date, ["query"], row_limit=50)
    top_pages = client.query_analytics(start_date, end_date, ["page"], row_limit=50)
    entity_queries = client.query_analytics(
        start_date,
        end_date,
        ["query", "page"],
        row_limit=100,
        dimension_filter_groups=[{"filters": [{"dimension": "query", "operator": "includingRegex", "expression": ENTITY_QUERY_REGEX}]}],
    )
    return {
        "startDate": start_date,
        "endDate": end_date,
        "topQueries": top_queries.get("rows", []),
        "topPages": top_pages.get("rows", []),
        "entityQueries": entity_queries.get("rows", []),
    }


def summarize_report(report: dict[str, Any]) -> str:
    inspections: list[dict[str, Any]] = report.get("inspections", [])
    counts = {k: sum(1 for row in inspections if row["status"] == k) for k in ("ok", "pending_index", "warning", "error")}
    lines = [
        f"# Google Search Console Report (`{report.get('siteUrl', DEFAULT_SITE_URL)}`)",
        "",
        f"- **Generated:** {report.get('generatedAt')}",
        f"- **Permission Level:** {report.get('propertyPermissionLevel', 'unknown')}",
        f"- **Inspected URLs:** {len(inspections)} (OK: {counts['ok']}, Pending: {counts['pending_index']}, Warnings: {counts['warning']}, Errors: {counts['error']})",
        "",
        "## Sitemaps Status",
        "",
    ]
    for sm in report.get("sitemaps", []):
        lines.append(f"- `{sm.get('path')}` — lastDownloaded={sm.get('lastDownloaded')}, warnings={sm.get('warnings', 0)}, errors={sm.get('errors', 0)}")
    flagged = [r for r in inspections if r["status"] in ("error", "warning")]
    lines.extend(["", "## Flagged Anomalies", ""])
    if not flagged:
        lines.append("- None (`0` errors and `0` warnings).")
    else:
        for row in flagged:
            lines.append(f"- `{row['status']}` {row['url']} — {'; '.join(row['issues'])}")
    top_queries = report.get("analytics", {}).get("topQueries", [])
    lines.extend(["", "## Top Search Analytics Queries", ""])
    if not top_queries:
        lines.append("- No queries recorded in selected window.")
    else:
        for row in top_queries[:20]:
            lines.append(f"- `{row['keys'][0]}`: clicks={row.get('clicks', 0)}, impr={row.get('impressions', 0)}, pos={row.get('position', 0):.1f}")
    lines.append("")
    return "\n".join(lines)


def execute_verification(args: argparse.Namespace) -> dict[str, Any]:
    scope = WEBMASTERS_READONLY_SCOPE if args.readonly else WEBMASTERS_SCOPE
    creds, auth_used = resolve_credentials(args.auth_mode, scope, args.service_account)
    if not creds.valid:
        creds.refresh(Request())
    client = SearchConsoleClient(AuthorizedSession(creds), site_url=args.site_url)
    sites = {s.get("siteUrl"): s.get("permissionLevel") for s in client.list_sites().get("siteEntry", [])}
    if args.site_url not in sites:
        raise RuntimeError(f"Credentials ({auth_used}) lack access to {args.site_url}: {list(sites.keys())}")
    if args.submit_sitemap:
        if args.readonly:
            raise RuntimeError("--submit-sitemap requires write scope.")
        client.submit_sitemap(args.sitemap_url)
    sitemaps_resp = client.list_sitemaps()
    sitemap_urls = fetch_sitemap_urls(args.sitemap_url) if args.inspect_mode in ("full", "sitemap") else []
    targets = [] if args.inspect_mode == "none" else build_inspection_targets(args.inspect_mode, args.base_url, sitemap_urls, args.url)

    inspections_by_idx: dict[int, dict[str, Any]] = {}
    if targets:
        tls_state = threading.local()
        lock = threading.Lock()
        done = 0

        def worker(item: tuple[int, InspectionTarget]) -> tuple[int, dict[str, Any]]:
            nonlocal done
            idx, target = item
            wclient = getattr(tls_state, "client", None)
            if wclient is None:
                wclient = SearchConsoleClient(AuthorizedSession(creds), site_url=args.site_url)
                tls_state.client = wclient
            res = classify_inspection_result(target, wclient.inspect_url(target.url))
            with lock:
                done += 1
                print(f"[gsc] [{done}/{len(targets)}] {res['status'].upper()} {target.url}", file=sys.stderr, flush=True)
            return idx, res

        with ThreadPoolExecutor(max_workers=max(1, min(args.workers, len(targets)))) as pool:
            for idx, res in pool.map(worker, enumerate(targets)):
                inspections_by_idx[idx] = res

    return {
        "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "siteUrl": args.site_url,
        "sitemapUrl": args.sitemap_url,
        "propertyPermissionLevel": sites[args.site_url],
        "sitemaps": sitemaps_resp.get("sitemap", []),
        "inspections": [inspections_by_idx[i] for i in range(len(targets))],
        "analytics": run_analytics_audit(client, days=args.analytics_days),
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Verify Google Search Console for sc-domain:celiovieira.com")
    parser.add_argument("--site-url", default=DEFAULT_SITE_URL)
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    parser.add_argument("--sitemap-url", default=DEFAULT_SITEMAP_URL)
    parser.add_argument("--auth-mode", choices=["auto", "service-account", "oauth"], default="auto")
    parser.add_argument("--service-account", default=None)
    parser.add_argument("--readonly", action="store_true")
    parser.add_argument("--submit-sitemap", action="store_true")
    parser.add_argument("--inspect-mode", choices=["full", "priority", "sitemap", "custom", "none"], default="priority")
    parser.add_argument("--workers", type=int, default=12)
    parser.add_argument("--url", action="append", default=[])
    parser.add_argument("--analytics-days", type=int, default=90)
    parser.add_argument("--json-out", default=None)
    parser.add_argument("--md-out", default=None)
    parser.add_argument("--ipv4", action="store_true")
    args = parser.parse_args(argv)
    if args.ipv4:
        import urllib3.util.connection as urllib3_conn
        urllib3_conn.allowed_gai_family = lambda: socket.AF_INET
    try:
        report = execute_verification(args)
    except AuthConfigurationError as exc:
        print(f"[gsc] {exc}", file=sys.stderr)
        return 2
    md = summarize_report(report)
    if args.json_out:
        out_j = Path(args.json_out)
        out_j.parent.mkdir(parents=True, exist_ok=True)
        out_j.write_text(json.dumps(report, indent=2), encoding="utf-8")
    if args.md_out:
        out_m = Path(args.md_out)
        out_m.parent.mkdir(parents=True, exist_ok=True)
        out_m.write_text(md, encoding="utf-8")
    print(md)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
