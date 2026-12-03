/**
 * Automated SEO & GEO audit gate — validates the compiled SSR server bundle
 * (`./build/server/index.js`) and `public/` assets directly in-process:
 *   - Every URL in /sitemap.xml returns HTTP 200 and matches canonical/hreflang
 *   - Every JSON-LD @graph parses cleanly with zero unresolved @id references
 *   - Every Speakable CSS selector and FAQPage Q&A matches visible HTML
 *   - Image sitemap entries and blueprint OG PNGs exist on disk
 *   - Filtered search URLs (?q=/?track=) emit noindex, follow
 *   - 404 routes render HTML <title> + noindex, nofollow
 *   - /llms.txt and /llms-full.txt expose disambiguated entity context
 *
 * Run after `bun run build`:
 *   bun run audit:seo
 */
import fs from "node:fs";
import path from "node:path";
import { createRequestHandler } from "react-router";
import { SITE_URL } from "../app/lib/locale-routing";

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
      const desc = decodeHtmlEntities(rawDesc);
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

    const htmlAlts = [
      ...html.matchAll(/<link[^>]*rel="alternate"[^>]*href[lL]ang="([^"]+)"[^>]*href="([^"]+)"/g),
    ].map((m) => ({ hreflang: m[1], href: m[2] }));
    for (const alt of alts) {
      if (!htmlAlts.some((h) => h.hreflang === alt.hreflang && h.href === alt.href)) {
        errors.push(`${loc}: HTML missing hreflang=${alt.hreflang} (${alt.href})`);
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
          if (node["@type"] === "FAQPage" && Array.isArray(node.mainEntity)) {
            const decodedHtml = decodeHtmlEntities(html);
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

  // 2. Verify filtered search params emit noindex, follow while keeping canonical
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

  // 3. Verify 404 routes render HTML <title> + noindex, nofollow
  for (const missingPath of [
    "/no-such-page",
    "/pt/no-such-page",
    "/blog/definitely-missing-article",
    "/academy/definitely-missing-lesson",
  ]) {
    const res = await handler(new Request(`${SITE_URL}${missingPath}`));
    const html = await res.text();
    if (res.status !== 404) errors.push(`${missingPath}: expected status 404, got ${res.status}`);
    if (!html.includes("<title>")) errors.push(`${missingPath}: 404 missing <title>`);
    if (!html.includes('content="noindex, nofollow"')) {
      errors.push(`${missingPath}: 404 missing noindex, nofollow`);
    }
  }

  // 4. Verify GEO endpoints
  for (const endpoint of ["/llms.txt", "/llms-full.txt"]) {
    const res = await handler(new Request(`${SITE_URL}${endpoint}`));
    const body = await res.text();
    if (res.status !== 200) errors.push(`${endpoint}: expected 200, got ${res.status}`);
    for (const token of ["celiovieira", "celio_vieira", "aldeon.app", "Entity Disambiguation"]) {
      if (!body.includes(token)) errors.push(`${endpoint}: missing "${token}"`);
    }
  }

  if (errors.length > 0) {
    console.error(`✗ SEO/GEO audit failed with ${errors.length} issue(s):`);
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(
    `✓ SEO/GEO audit passed: ${urlBlocks.length} sitemap URLs, ${checkedImages.size} sitemap images, 0 unresolved JSON-LD refs, FAQ & Speakable verified.`,
  );
}

main().catch((err) => {
  console.error("SEO audit crashed:", err);
  process.exit(1);
});
