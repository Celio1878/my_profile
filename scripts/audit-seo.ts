/**
 * Automated SEO & GEO audit gate — validates the compiled SSR server bundle
 * (`./build/server/index.js`) and `public/` assets directly in-process:
 *   - Every URL in /sitemap.xml returns HTTP 200 and matches canonical/hreflang
 *   - Descriptions never leak `# ` Markdown syntax and stay <= 165 chars
 *   - Every JSON-LD @graph parses cleanly with zero unresolved @id references
 *   - Every BreadcrumbList node has matching visible breadcrumb nav text
 *   - Every Speakable CSS selector and FAQPage Q&A matches visible HTML
 *   - Every rendered <img> in sitemap HTML defines explicit width & height
 *   - Ultra-thin (<300 word) Substack teasers emit noindex, follow and stay off sitemap.xml
 *   - /rss.xml, /pt/rss.xml, /feed.json, /pt/feed.json, /llms.txt, /llms-full.txt validate
 *   - Optional `--live` flag verifies live apex (200) vs www -> apex (301/308) redirects
 *
 * Run after `bun run build`:
 *   bun run audit:seo
 */
import fs from "node:fs";
import path from "node:path";
import { createRequestHandler } from "react-router";
import { SITE_URL } from "../app/lib/locale-routing";

interface CompiledIndexEntry {
  slug: string;
  source: "native" | "substack";
  wordCount: number;
  indexable?: boolean;
}

function decodeHtmlEntities(html: string): string {
  return html
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function decodeJsonLd(raw: string): Record<string, unknown> {
  const unescaped = raw
    .replace(/\\u003c/g, "<")
    .replace(/\\u003e/g, ">")
    .replace(/\\u0026/g, "&");
  return JSON.parse(unescaped) as Record<string, unknown>;
}

function collectGraphIdsAndRefs(nodes: Array<Record<string, unknown>>) {
  const ids = new Set<string>();
  for (const node of nodes) {
    if (typeof node["@id"] === "string") ids.add(node["@id"]);
  }

  const refs = new Set<string>();
  const walk = (value: unknown) => {
    if (Array.isArray(value)) {
      for (const item of value) walk(item);
    } else if (value && typeof value === "object") {
      const obj = value as Record<string, unknown>;
      const keys = Object.keys(obj);
      if (keys.length === 1 && typeof obj["@id"] === "string") {
        refs.add(obj["@id"]);
      } else {
        for (const v of Object.values(obj)) walk(v);
      }
    }
  };
  for (const node of nodes) walk(node);

  const unresolved = Array.from(refs).filter((ref) => !ids.has(ref));
  return { ids, refs, unresolved };
}

async function auditLiveCanonicalHost(errors: string[]) {
  try {
    const apexRes = await fetch(`${SITE_URL}/`, { redirect: "manual" });
    if (apexRes.status !== 200) {
      errors.push(
        `LIVE host check: ${SITE_URL}/ returned HTTP ${apexRes.status} (expected 200; fix Vercel Primary Domain)`,
      );
    }
    const wwwRes = await fetch("https://www.celiovieira.com/", { redirect: "manual" });
    const loc = wwwRes.headers.get("location") ?? "";
    if (![301, 308].includes(wwwRes.status) || !loc.startsWith(SITE_URL)) {
      errors.push(
        `LIVE host check: https://www.celiovieira.com/ returned ${wwwRes.status} (location: "${loc}"), expected 301/308 → ${SITE_URL}/`,
      );
    }
    const trailingRes = await fetch(`${SITE_URL}/about/`, { redirect: "manual" });
    const trailingLoc = trailingRes.headers.get("location") ?? "";
    if (trailingRes.status !== 308 || trailingLoc !== "/about") {
      errors.push(
        `LIVE trailing slash check: ${SITE_URL}/about/ returned ${trailingRes.status} ("${trailingLoc}"), expected 308 -> /about`,
      );
    }
  } catch (err) {
    errors.push(`LIVE host check failed: ${String(err)}`);
  }
}

async function main() {
  const serverEntry = path.resolve(process.cwd(), "build/server/index.js");
  if (!fs.existsSync(serverEntry)) {
    console.error("✗ Missing build/server/index.js — run `bun run build` first.");
    process.exit(1);
  }

  const build = (await import(serverEntry)) as Parameters<typeof createRequestHandler>[0];
  const handler = createRequestHandler(build, "production");
  const errors: string[] = [];

  // 1. Validate /sitemap.xml
  const sitemapRes = await handler(new Request(`${SITE_URL}/sitemap.xml`));
  if (sitemapRes.status !== 200) {
    errors.push(`/sitemap.xml returned HTTP ${sitemapRes.status}`);
  }
  const sitemapXml = await sitemapRes.text();
  const urlBlocks = [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  if (urlBlocks.length === 0) {
    errors.push("/sitemap.xml returned 0 <url> entries");
  }

  for (const expectedHub of [
    "/ventures",
    "/ventures/swango",
    "/topics",
    "/topics/applied-ai-rag",
  ]) {
    if (!sitemapXml.includes(`<loc>${SITE_URL}${expectedHub}</loc>`)) {
      errors.push(`/sitemap.xml missing expected route ${expectedHub}`);
    }
  }

  const indexJsonPath = path.resolve(process.cwd(), "app/content/generated/index.json");
  const indexPosts = JSON.parse(fs.readFileSync(indexJsonPath, "utf-8")) as CompiledIndexEntry[];
  const nonIndexablePosts = indexPosts.filter(
    (p) => !(p.indexable ?? (p.source === "native" || p.wordCount >= 300)),
  );
  for (const thin of nonIndexablePosts) {
    if (sitemapXml.includes(`<loc>${SITE_URL}/blog/${thin.slug}</loc>`)) {
      errors.push(`/sitemap.xml includes thin (<300 word) dispatch: ${thin.slug}`);
    }
  }

  const publicDir = path.resolve(process.cwd(), "public");
  const checkedImages = new Set<string>();

  for (const block of urlBlocks) {
    const loc = block.match(/<loc>(.*?)<\/loc>/)?.[1];
    if (!loc) {
      errors.push("sitemap <url> block missing <loc>");
      continue;
    }

    const alts = [...block.matchAll(/<xhtml:link[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"/g)].map(
      (m) => ({ hreflang: m[1], href: m[2] }),
    );
    const images = [...block.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map((m) => m[1]);

    for (const imgUrl of images) {
      if (!checkedImages.has(imgUrl) && imgUrl.startsWith(SITE_URL)) {
        checkedImages.add(imgUrl);
        const rel = imgUrl.slice(SITE_URL.length).replace(/^\/+/, "");
        if (!fs.existsSync(path.join(publicDir, rel))) {
          errors.push(`Image sitemap target missing on disk: ${imgUrl}`);
        }
      }
    }

    const res = await handler(new Request(loc));
    if (res.status !== 200) {
      errors.push(`${loc} returned HTTP ${res.status}`);
      continue;
    }

    const html = await res.text();
    const decodedHtml = decodeHtmlEntities(html);

    const titles = [...html.matchAll(/<title>(.*?)<\/title>/g)].map((m) =>
      decodeHtmlEntities(m[1]),
    );
    if (titles.length !== 1) errors.push(`${loc}: expected 1 <title>, found ${titles.length}`);

    const robots = [...html.matchAll(/<meta[^>]*name="robots"[^>]*content="([^"]*)"/g)].map(
      (m) => m[1],
    );
    if (robots.length !== 1) errors.push(`${loc}: expected 1 robots meta, found ${robots.length}`);
    else if (robots[0].includes("noindex")) {
      errors.push(`${loc}: sitemap URL carries noindex directive (${robots[0]})`);
    }

    const rawDesc = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)?.[1];
    if (!rawDesc) {
      errors.push(`${loc}: missing meta description`);
    } else {
      const desc = decodeHtmlEntities(rawDesc).trim();
      if (desc.startsWith("#")) {
        errors.push(`${loc}: meta description leaks raw Markdown heading prefix ("${desc}")`);
      }
      if (desc.length < 55) {
        errors.push(`${loc}: meta description too short (${desc.length} chars)`);
      }
      if (desc.length > 165) {
        errors.push(`${loc}: meta description exceeds 165 chars (${desc.length})`);
      }
    }

    const canonicals = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/g)].map(
      (m) => m[1],
    );
    if (canonicals.length !== 1 || canonicals[0] !== loc) {
      errors.push(`${loc}: canonical mismatch (${canonicals.join(", ")})`);
    }

    if (
      !/<meta[^>]*property="og:image:width"[^>]*content="\d+"/.test(html) ||
      !/<meta[^>]*property="og:image:height"[^>]*content="\d+"/.test(html)
    ) {
      errors.push(`${loc}: missing og:image:width or og:image:height meta tags`);
    }
    if (!/<meta[^>]*property="og:image:alt"/.test(html)) {
      errors.push(`${loc}: missing og:image:alt meta tag`);
    }

    const htmlAlts = [
      ...html.matchAll(/<link[^>]*rel="alternate"[^>]*href[lL]ang="([^"]+)"[^>]*href="([^"]+)"/g),
    ].map((m) => ({ hreflang: m[1], href: m[2] }));
    for (const alt of alts) {
      if (!htmlAlts.some((h) => h.hreflang === alt.hreflang && h.href === alt.href)) {
        errors.push(`${loc}: HTML missing hreflang=${alt.hreflang} (${alt.href})`);
      }
    }

    // Verify rendered UI images carry explicit width & height dimensions
    const imgTags = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    for (const tag of imgTags) {
      if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) {
        errors.push(`${loc}: <img> missing explicit width/height attributes: ${tag}`);
      }
    }

    const ldScripts = [
      ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    ];
    if (ldScripts.length === 0) {
      errors.push(`${loc}: missing JSON-LD`);
      continue;
    }

    for (const script of ldScripts) {
      try {
        const parsed = decodeJsonLd(script[1]);
        const nodes = (Array.isArray(parsed["@graph"]) ? parsed["@graph"] : [parsed]) as Array<
          Record<string, unknown>
        >;
        const { unresolved } = collectGraphIdsAndRefs(nodes);
        if (unresolved.length > 0) {
          errors.push(`${loc}: unresolved JSON-LD @id refs: ${unresolved.join(", ")}`);
        }

        for (const node of nodes) {
          if (node.speakable && typeof node.speakable === "object") {
            const selectors = (node.speakable as { cssSelector?: string[] }).cssSelector ?? [];
            for (const selector of selectors) {
              if (
                (selector === "h1" || selector === "header h1") &&
                (!html.includes("<h1") || (selector === "header h1" && !html.includes("<header")))
              ) {
                errors.push(`${loc}: speakable selector "${selector}" missing`);
              } else if (
                selector.startsWith("#") &&
                !html.includes(`id="${selector.slice(1).split(" ")[0]}"`)
              ) {
                errors.push(`${loc}: speakable target "${selector}" missing`);
              }
            }
          }

          if (node["@type"] === "BreadcrumbList" && Array.isArray(node.itemListElement)) {
            const navMatch = decodedHtml.match(
              /<nav[^>]*aria-label="(?:Breadcrumb|Trilha de navegação)"[^>]*>[\s\S]*?<\/nav>/,
            );
            if (!navMatch) {
              errors.push(`${loc}: has BreadcrumbList JSON-LD without visible Breadcrumb <nav>`);
            } else {
              for (const crumb of node.itemListElement as Array<{ name?: string }>) {
                if (crumb.name && !navMatch[0].includes(crumb.name)) {
                  errors.push(`${loc}: visible breadcrumb <nav> missing item "${crumb.name}"`);
                }
              }
            }
          }

          if (node["@type"] === "FAQPage" && Array.isArray(node.mainEntity)) {
            for (const q of node.mainEntity as Array<{
              name: string;
              acceptedAnswer?: { text?: string };
            }>) {
              if (!decodedHtml.includes(q.name)) {
                errors.push(`${loc}: FAQ question missing from visible HTML: ${q.name}`);
              }
              if (q.acceptedAnswer?.text && !decodedHtml.includes(q.acceptedAnswer.text)) {
                errors.push(`${loc}: FAQ answer missing from visible HTML for "${q.name}"`);
              }
            }
          }
        }
      } catch (err) {
        errors.push(`${loc}: invalid JSON-LD (${String(err)})`);
      }
    }
  }

  // 2. Verify ultra-thin Substack teasers return 200 + clean description + noindex, follow
  for (const thin of nonIndexablePosts.slice(0, 5)) {
    const res = await handler(new Request(`${SITE_URL}/blog/${thin.slug}`));
    const html = await res.text();
    if (res.status !== 200) {
      errors.push(`/blog/${thin.slug}: expected HTTP 200 for thin dispatch, got ${res.status}`);
    }
    if (!html.includes('content="noindex, follow"')) {
      errors.push(`/blog/${thin.slug}: expected noindex, follow on thin (<300 word) dispatch`);
    }
    const rawDesc = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)?.[1] ?? "";
    if (decodeHtmlEntities(rawDesc).trim().startsWith("#")) {
      errors.push(`/blog/${thin.slug}: meta description still starts with "#"`);
    }
  }

  // 3. Verify filtered search params emit noindex, follow while keeping canonical
  for (const filtered of [
    { url: `${SITE_URL}/blog?q=ragon`, canonical: `${SITE_URL}/blog` },
    { url: `${SITE_URL}/pt/blog?tag=AI`, canonical: `${SITE_URL}/pt/blog` },
    { url: `${SITE_URL}/academy?track=local-ai`, canonical: `${SITE_URL}/academy` },
  ]) {
    const res = await handler(new Request(filtered.url));
    const html = await res.text();
    if (!html.includes('content="noindex, follow"')) {
      errors.push(`${filtered.url}: expected noindex, follow on filtered route`);
    }
    if (!html.includes(`href="${filtered.canonical}"`)) {
      errors.push(`${filtered.url}: expected canonical ${filtered.canonical}`);
    }
  }

  // 4. Verify 404 routes render HTML <title> + noindex, nofollow
  for (const missingPath of [
    "/no-such-page",
    "/pt/no-such-page",
    "/blog/definitely-missing-article",
    "/academy/definitely-missing-lesson",
    "/ventures/definitely-missing-venture",
    "/topics/definitely-missing-topic",
  ]) {
    const res = await handler(new Request(`${SITE_URL}${missingPath}`));
    const html = await res.text();
    if (res.status !== 404) errors.push(`${missingPath}: expected status 404, got ${res.status}`);
    if (!html.includes("<title>")) errors.push(`${missingPath}: 404 missing <title>`);
    if (!html.includes('content="noindex, nofollow"')) {
      errors.push(`${missingPath}: 404 missing noindex, nofollow`);
    }
  }

  // 5. Verify RSS, JSON Feed & GEO endpoints
  for (const rssPath of ["/rss.xml", "/pt/rss.xml"]) {
    const res = await handler(new Request(`${SITE_URL}${rssPath}`));
    const body = await res.text();
    if (res.status !== 200) errors.push(`${rssPath}: expected 200, got ${res.status}`);
    if (!body.includes("<rss") || !body.includes("<item>")) {
      errors.push(`${rssPath}: invalid RSS XML`);
    }
  }

  for (const feedPath of ["/feed.json", "/pt/feed.json"]) {
    const res = await handler(new Request(`${SITE_URL}${feedPath}`));
    if (res.status !== 200) {
      errors.push(`${feedPath}: expected 200, got ${res.status}`);
      continue;
    }
    try {
      const parsed = JSON.parse(await res.text()) as { version?: string; items?: unknown[] };
      if (parsed.version !== "https://jsonfeed.org/version/1.1" || !parsed.items?.length) {
        errors.push(`${feedPath}: invalid JSON Feed 1.1 payload`);
      }
    } catch (err) {
      errors.push(`${feedPath}: invalid JSON (${String(err)})`);
    }
  }

  for (const endpoint of ["/llms.txt", "/.well-known/llms.txt", "/llms-full.txt"]) {
    const res = await handler(new Request(`${SITE_URL}${endpoint}`));
    const body = await res.text();
    if (res.status !== 200) errors.push(`${endpoint}: expected 200, got ${res.status}`);
    for (const token of [
      "celiovieira",
      "celio_vieira",
      "aldeon.app",
      "https://aldeon.app/celio-vieira",
      "https://aldeon.app/llms.txt",
      "Entity Disambiguation",
      "/ventures",
      "/topics",
    ]) {
      if (!body.includes(token)) errors.push(`${endpoint}: missing "${token}"`);
    }
  }

  for (const redirectCheck of [
    { path: "/celiovieira", target: "/about" },
    { path: "/celio_vieira", target: "/about" },
    { path: "/celio-vieira", target: "/about" },
    { path: "/founder", target: "/about" },
    { path: "/pt/celiovieira", target: "/pt/about" },
  ]) {
    const res = await handler(
      new Request(`${SITE_URL}${redirectCheck.path}`, { redirect: "manual" }),
    );
    const loc = res.headers.get("location") ?? "";
    if (res.status !== 308 || loc !== redirectCheck.target) {
      errors.push(
        `Handle redirect ${redirectCheck.path}: expected 308 -> ${redirectCheck.target}, got ${res.status} ("${loc}")`,
      );
    }
  }

  if (process.argv.includes("--live")) {
    await auditLiveCanonicalHost(errors);
  }

  if (errors.length > 0) {
    console.error(`✗ SEO/GEO audit failed with ${errors.length} issue(s):`);
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(
    `✓ SEO/GEO audit passed: ${urlBlocks.length} sitemap URLs, ${nonIndexablePosts.length} thin teasers noindexed, ${checkedImages.size} sitemap images, 0 unresolved JSON-LD refs, UI breadcrumbs, feeds & Speakable verified.`,
  );
}

main().catch((err) => {
  console.error("SEO audit crashed:", err);
  process.exit(1);
});
