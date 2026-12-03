/**
 * IndexNow bulk URL submission helper for Bing, Copilot, ChatGPT Search & DuckDuckGo.
 *
 * Usage:
 *   bun run seo:indexnow --dry-run   # Print payload & verify key file without network request
 *   bun run seo:indexnow             # Submit all canonical EN + /pt URLs to api.indexnow.org
 */
import fs from "node:fs";
import path from "node:path";
import { ACADEMY_LESSONS } from "../app/lib/academy";
import { localizePath, SITE_URL } from "../app/lib/locale-routing";
import { TOPICS } from "../app/lib/topics";
import { VENTURES } from "../app/lib/ventures";

export const INDEXNOW_KEY = "a8f4c2e91b7d40369c5e2a18f3b7d904";
export const INDEXNOW_HOST = "celiovieira.com";
export const INDEXNOW_KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;

interface IndexEntry {
  slug: string;
  source: "native" | "substack";
  wordCount: number;
  indexable?: boolean;
  availableLocales?: string[];
}

export function collectIndexNowUrls(): string[] {
  const indexPath = path.resolve(process.cwd(), "app/content/generated/index.json");
  const posts = JSON.parse(fs.readFileSync(indexPath, "utf-8")) as IndexEntry[];

  const urls = new Set<string>([
    `${SITE_URL}/`,
    `${SITE_URL}/pt`,
    `${SITE_URL}/about`,
    `${SITE_URL}/pt/about`,
    `${SITE_URL}/ventures`,
    `${SITE_URL}/pt/ventures`,
    `${SITE_URL}/topics`,
    `${SITE_URL}/pt/topics`,
    `${SITE_URL}/blog`,
    `${SITE_URL}/pt/blog`,
    `${SITE_URL}/academy`,
    `${SITE_URL}/pt/academy`,
    `${SITE_URL}/llms.txt`,
    `${SITE_URL}/llms-full.txt`,
    `${SITE_URL}/feed.json`,
    `${SITE_URL}/pt/feed.json`,
  ]);

  for (const venture of VENTURES) {
    urls.add(`${SITE_URL}/ventures/${venture.slug}`);
    urls.add(`${SITE_URL}${localizePath(`/ventures/${venture.slug}`, "pt-BR")}`);
  }

  for (const topic of TOPICS) {
    urls.add(`${SITE_URL}/topics/${topic.slug}`);
    urls.add(`${SITE_URL}${localizePath(`/topics/${topic.slug}`, "pt-BR")}`);
  }

  for (const lesson of ACADEMY_LESSONS) {
    urls.add(`${SITE_URL}/academy/${lesson.slug}`);
    urls.add(`${SITE_URL}${localizePath(`/academy/${lesson.slug}`, "pt-BR")}`);
  }

  for (const post of posts) {
    const isIndexable = post.indexable ?? (post.source === "native" || post.wordCount >= 300);
    if (!isIndexable) continue;
    urls.add(`${SITE_URL}/blog/${post.slug}`);
    if (post.availableLocales?.includes("pt-BR")) {
      urls.add(`${SITE_URL}${localizePath(`/blog/${post.slug}`, "pt-BR")}`);
    }
  }

  return Array.from(urls);
}

export function buildIndexNowPayload(urls = collectIndexNowUrls()) {
  return {
    host: INDEXNOW_HOST,
    key: INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY_LOCATION,
    urlList: urls,
  };
}

async function main() {
  const keyFile = path.resolve(process.cwd(), "public", `${INDEXNOW_KEY}.txt`);
  if (!fs.existsSync(keyFile)) {
    console.error(`✗ Missing IndexNow key file: ${keyFile}`);
    process.exit(1);
  }
  const keyText = fs.readFileSync(keyFile, "utf-8").trim();
  if (keyText !== INDEXNOW_KEY) {
    console.error(`✗ IndexNow key file mismatch (${keyText} != ${INDEXNOW_KEY})`);
    process.exit(1);
  }

  const payload = buildIndexNowPayload();
  const isDryRun = process.argv.includes("--dry-run");

  if (isDryRun) {
    console.log(
      `✓ IndexNow dry-run ready: ${payload.urlList.length} URLs for ${payload.host} (keyLocation: ${payload.keyLocation})`,
    );
    return;
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`✗ IndexNow submission failed (${res.status}): ${body}`);
    process.exit(1);
  }

  console.log(`✓ IndexNow submitted ${payload.urlList.length} URLs (HTTP ${res.status}).`);
}

if (process.argv[1]?.endsWith("submit-indexnow.ts")) {
  main().catch((err) => {
    console.error("IndexNow submission error:", err);
    process.exit(1);
  });
}
