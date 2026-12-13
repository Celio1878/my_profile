---
title: "Zero-Cloud Secret Isolation & 5-Channel Publishing Hardening: OS Keyring Vaults, Substack ProseMirror & Loopback OAuth PKCE"
slug: "zero-cloud-secret-isolation-five-channel-publishing-hardening"
description: "Hardening local-first social publishing: OS Keyring Fernet vaults, zero IndexedDB secrets, PBKDF2 backups, Substack ProseMirror JSON serialization, and ASCII header guards."
date: "2026-12-13"
tags: ["Security", "Local-First", "OAuth", "Privacy", "Architecture"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Eliminated browser IndexedDB secret storage completely; live social credentials reside exclusively in Desktop OS Keyring + 0600 Fernet vaults or Mobile expo-secure-store."
  - "Fixed Substack 400 draft_body errors by serializing ProseMirror AST documents as JSON strings alongside draft_bylines and silent publication-host /reauthenticate/start calls."
  - "Prevented masked UI placeholders (U+25CF bullets) from breaking HTTP ASCII headers via _resolve_override_secret and assert_valid_ascii_secret across all 5 channels."
  - "Added local BYO OAuth 2.0 PKCE loopback callbacks, CLI connect/doctor diagnostics, Meta permanent Page tokens, Instagram FINISHED polling, and PBKDF2-Fernet backups."
---

## Why Local-First Still Requires Defense-in-Depth

Moving away from cloud databases does not automatically make an application secure. In early local-first web prototypes, storing OAuth tokens inside browser `IndexedDB` left credentials exposed to browser extensions or same-origin scripts, while forwarding UI-masked secret strings into outbound HTTP headers caused subtle runtime crashes across all five publishing APIs.

In **PostHub v2** (`posts/services`, `posts/mobile`, and `aldeon.app/postshub`), we enforced **Maximum Local Security** across credential storage, backup portability, OAuth flows, and outbound HTTP adapters.

---

## 1. Zero `IndexedDB` Secrets, OS Keyring Vault & PBKDF2 Backups

First, we drew a hard security boundary in the browser: **`IndexedDB` stores drafts and schedules only—never tokens, cookies, or API secrets.**

When running live publishing on desktop (`127.0.0.1:8010`), `LocalSecretVault` in `app/core/crypto.py` encrypts every social credential payload with Fernet (`AES-128-CBC + HMAC-SHA256`) using a master key resolved in strict priority order:

1. Explicit `POSTHUB_MASTER_KEY` environment override (useful in headless CI or Docker).
2. **OS Keyring (`keyring.get_password("posthub-local-vault", "master-key")`)** — automatically migrating any legacy disk key into the system keychain and unlinking `.master.key`.
3. Owner-only `0o600` `.master.key` inside a `0o700` data directory when running on headless Linux without a DBus Secret Service.

To guarantee safe multi-device portability without exposing raw secrets, `POST /api/backup/export` wraps credentials using **PBKDF2-HMAC-SHA256 (`600,000` iterations)** + Fernet encryption, while API status responses strip nested `meta_pages[].access_token` values so raw page tokens never reach browser memory.

---

## 2. Substack `draft_body` Serialization & Masked-Cookie ASCII Guards

Integrating directly with Substack's publishing APIs surfaced three production failure signatures that standard HTTP clients rarely warn about:

1. **Substack `400 {"param":"draft_body","value":{"type":"doc",...}}`:** Substack's `/api/v1/drafts` endpoint rejects a nested JSON object for `draft_body`. It requires a **JSON-encoded string** (`json.dumps(prosemirror_doc)`) alongside `draft_bylines` and existing `draft_id` reuse on retries.
2. **Masked UI Bullet Overrides (`'ascii' codec can't encode characters in position 13-20`):** When a Settings form hydrates a saved credential as `"●●●●●●●●"` (`U+25CF`) and sends it back as `cookie_override`, outbound HTTP header encoding crashes on `substack.sid=●●●●●●●●`.
3. **Copy-Paste Invisible Characters:** Copying cookies from browser DevTools frequently introduces zero-width spaces (`U+200B..U+200F`), BOMs, or non-breaking spaces (`\u00a0`).

Our `substack_prosemirror.py` module resolves all three deterministically:

```python
_INVISIBLE_CHARS_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\ufeff]")
_MASKED_SECRET_RE = re.compile(r"^[*●•]{4,}$")

def assert_valid_ascii_secret(value: str, label: str) -> str:
    cleaned = strip_copy_paste_artifacts(value)
    if not cleaned:
        raise ValueError(f"{label} is missing — please configure it in Settings.")
    if _MASKED_SECRET_RE.fullmatch(cleaned) or any(ch in cleaned for ch in ("●", "•")):
        raise ValueError(f"{label} appears masked or corrupted — paste a fresh value.")
    if any(ord(ch) < 32 or ord(ch) > 126 for ch in cleaned):
        raise ValueError(f"{label} contains non-ASCII characters.")
    return cleaned
```

In addition, `_ProseMirrorBuilder` translates sanitized HTML (`h2`/`h3`/`p`/`blockquote`/`ul`/`ol`/`pre`/`code`/`a`) into Substack's full ProseMirror AST, `parse_substack_session_input()` parses raw cookies, `Cookie:` headers, or full DevTools `cURL` commands into `substack.sid` + `connect.sid` + sanitized `User-Agent`, and silent publication-host `/reauthenticate/start` probes reuse `build_substack_headers()` before dispatching `substack_send_email` broadcasts.

---

## 3. Hardening Loopback OAuth PKCE & All 5 Social Channels

Without a central OAuth backend, PostHub runs **BYO OAuth 2.0 PKCE** directly against loopback (`/api/oauth/callback/<platform>`) on desktop—exempted from `StrictOriginMiddleware` browser-origin blocks while strictly validating state/PKCE verifiers—paired with `uv run posthub connect` and `uv run posthub doctor` CLI commands.

Each of the five channels enforces its own platform-specific reliability guardrails:

| Platform | Protocol & Hardening Rules |
| :--- | :--- |
| **LinkedIn** | Primary `/rest/posts` (`Linkedin-Version: 202604`) with automatic `/v2/ugcPosts` image fallback on `400/426/403/404` responses. |
| **X (Twitter)** | Dual OAuth 2.0 PKCE auto-refresh + RFC 5849 OAuth 1.0a HMAC-SHA1 chunked media upload. |
| **Substack** | JSON-serialized `html_to_prosemirror_json()`, `draft_bylines`, `existing_substack_post_id` retry reuse, and silent `/reauthenticate/start`. |
| **Facebook** | Meta Graph `v21.0` automatic long-lived Page token upgrade with masked `meta_pages[].access_token` API responses. |
| **Instagram** | Media container creation + explicit `FINISHED` status polling prior to `media_publish` (preventing error `9007`). |

---

## Verification & Quality Gates

- **Secret & Origin Audits:** Verified zero `IndexedDB` credential writes across `aldeon/app`, zero masked-bullet leaks across Web/Desktop/Mobile, `StrictOriginMiddleware` `403` tests, and `gitleaks` clean across `posts/services`, `posts/mobile`, and `aldeon/app`.
- **Automated Suites:** `21/21` pytest tests (`posts/services`), `47/47` unit tests (`posts/mobile`), and `218/218` `bun test` checks (`aldeon/app`).
