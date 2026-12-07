/**
 * Brand asset generator (run after changing /public/me.jpeg or adding native blueprints):
 *
 *   bun run scripts/build-assets.ts
 *
 * Emits PWA icons (192/512), apple-touch-icon (180), main 1200×630 Open Graph
 * card (/og.png), and per-entry 1200×630 OG cards for indexable articles
 * (/og/blog/<slug>.png), ventures (/og/ventures/<slug>.png), and topic pillar
 * hubs (/og/topics/<slug>.png).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { TOPICS } from "../app/lib/topics";
import { VENTURES } from "../app/lib/ventures";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");
const BLOG_OG_DIR = path.join(PUBLIC_DIR, "og", "blog");
const VENTURES_OG_DIR = path.join(PUBLIC_DIR, "og", "ventures");
const TOPICS_OG_DIR = path.join(PUBLIC_DIR, "og", "topics");
const AVATAR = path.join(PUBLIC_DIR, "me.jpeg");
const INDEX_PATH = path.resolve(process.cwd(), "app/content/generated/index.json");

const CARBON = "#090b10";
const EMERALD = "#10b981";
const AMBER = "#f59e0b";
const TITANIUM = "#212836";
const TEXT = "#f0f6fc";
const MUTED = "#8b949e";

function escapeSvg(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);

  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,:;–—-]+$/, "")}…`;
  }
  return lines;
}

async function createCircleAvatar(size: number): Promise<Buffer> {
  const circleMask = Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#ffffff"/></svg>`,
  );
  return sharp(AVATAR)
    .resize(size, size, { fit: "cover", position: "centre" })
    .composite([{ input: circleMask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

async function buildIcons() {
  for (const size of [192, 512, 180]) {
    const name = size === 180 ? "apple-touch-icon.png" : `icon-${size}.png`;
    await sharp(AVATAR)
      .resize(size, size, { fit: "cover", position: "centre" })
      .png()
      .toFile(path.join(PUBLIC_DIR, name));
    console.log(`✓ ${name} (${size}×${size})`);
  }
}

async function buildOgImage(avatar280: Buffer, totalArticles: number) {
  const width = 1200;
  const height = 630;
  const articleLabel =
    totalArticles > 0 ? `${totalArticles} engineering articles` : "engineering blueprints";

  const baseSvg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="dots" width="36" height="36" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="rgba(240,246,252,0.06)"/>
    </pattern>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${EMERALD}"/>
      <stop offset="1" stop-color="${AMBER}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.4" r="0.6">
      <stop offset="0" stop-color="rgba(16,185,129,0.14)"/>
      <stop offset="1" stop-color="rgba(16,185,129,0)"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="${CARBON}"/>
  <rect width="${width}" height="${height}" fill="url(#dots)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  <rect x="0" y="${height - 8}" width="${width}" height="8" fill="url(#accent)"/>
  <text x="80" y="100" font-family="Lato, DejaVu Sans, sans-serif" font-size="24" fill="${EMERALD}" letter-spacing="1.5">~/celiovieira.com  ·  @celio_vieira  ·  @celio1878</text>
  <text x="80" y="255" font-family="Lato, DejaVu Sans, sans-serif" font-weight="bold" font-size="88" fill="${TEXT}">Célio Vieira</text>
  <text x="80" y="325" font-family="Lato, DejaVu Sans, sans-serif" font-weight="600" font-size="38" fill="${EMERALD}">Founder, AI &amp; Data Engineer</text>
  <text x="80" y="410" font-family="Lato, DejaVu Sans, sans-serif" font-size="30" fill="${MUTED}">Architecting AI Systems, Lakehouses</text>
  <text x="80" y="453" font-family="Lato, DejaVu Sans, sans-serif" font-size="30" fill="${MUTED}">&amp; Distributed Cloud Engines</text>
  <text x="80" y="555" font-family="Lato, DejaVu Sans, sans-serif" font-size="24" fill="${MUTED}">aldeon.app  ·  ${VENTURES.length} live products  ·  ${escapeSvg(articleLabel)}</text>
  <circle cx="970" cy="315" r="152" fill="none" stroke="${TITANIUM}" stroke-width="2"/>
  <circle cx="970" cy="315" r="146" fill="none" stroke="${EMERALD}" stroke-width="3" opacity="0.6"/>
</svg>`;

  await sharp(Buffer.from(baseSvg))
    .composite([{ input: avatar280, left: 970 - 140, top: 315 - 140 }])
    .png()
    .toFile(path.join(PUBLIC_DIR, "og.png"));

  console.log("✓ og.png (1200×630)");
}

interface IndexEntry {
  slug: string;
  title: string;
  tags: string[];
  source: "native" | "substack";
  wordCount: number;
  readTimeMinutes: number;
  indexable?: boolean;
}

interface OgCardOptions {
  badge: string;
  meta: string;
  title: string;
  tags: string[];
  footerPath: string;
  accentColor: string;
  badgeFill: string;
  badgeStroke: string;
  outPath: string;
  avatar96: Buffer;
}

async function renderCardOgImage(opts: OgCardOptions) {
  const width = 1200;
  const height = 630;
  const titleLines = wrapLines(opts.title, 30, 3);
  const titleStartY = titleLines.length === 1 ? 265 : titleLines.length === 2 ? 235 : 205;
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="80" y="${titleStartY + idx * 68}" font-family="Lato, DejaVu Sans, sans-serif" font-weight="bold" font-size="52" fill="${TEXT}">${escapeSvg(line)}</text>`,
    )
    .join("\n  ");

  const badgeWidth = Math.max(250, Math.min(460, Math.round(opts.badge.length * 12.5) + 42));
  const tagsLabel = escapeSvg(opts.tags.slice(0, 4).join("  ·  "));

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="dots" width="36" height="36" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="rgba(240,246,252,0.06)"/>
    </pattern>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${EMERALD}"/>
      <stop offset="1" stop-color="${AMBER}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.9" cy="0.2" r="0.65">
      <stop offset="0" stop-color="rgba(16,185,129,0.14)"/>
      <stop offset="1" stop-color="rgba(16,185,129,0)"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="${CARBON}"/>
  <rect width="${width}" height="${height}" fill="url(#dots)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  <rect x="0" y="${height - 8}" width="${width}" height="8" fill="url(#accent)"/>
  <rect x="80" y="76" width="${badgeWidth}" height="40" rx="8" fill="${opts.badgeFill}" stroke="${opts.badgeStroke}" stroke-width="1.5"/>
  <text x="98" y="103" font-family="Lato, DejaVu Sans, sans-serif" font-weight="bold" font-size="18" fill="${opts.accentColor}" letter-spacing="1.2">${escapeSvg(opts.badge)}</text>
  <text x="${98 + badgeWidth}" y="103" font-family="Lato, DejaVu Sans, sans-serif" font-size="20" fill="${MUTED}">${escapeSvg(opts.meta)}</text>
  ${titleSvg}
  <text x="80" y="455" font-family="Lato, DejaVu Sans, sans-serif" font-size="22" fill="${opts.accentColor}">${tagsLabel}</text>
  <line x1="80" y1="490" x2="1120" y2="490" stroke="${TITANIUM}" stroke-width="1.5"/>
  <text x="196" y="542" font-family="Lato, DejaVu Sans, sans-serif" font-weight="bold" font-size="26" fill="${TEXT}">Célio Vieira (celiovieira)</text>
  <text x="196" y="575" font-family="Lato, DejaVu Sans, sans-serif" font-size="20" fill="${MUTED}">${escapeSvg(opts.footerPath)}  ·  @celio_vieira  ·  @celio1878  ·  aldeon.app</text>
  <circle cx="128" cy="548" r="52" fill="none" stroke="${opts.accentColor}" stroke-width="2.5" opacity="0.7"/>
</svg>`;

  await sharp(Buffer.from(svg))
    .composite([{ input: opts.avatar96, left: 128 - 48, top: 548 - 48 }])
    .png()
    .toFile(opts.outPath);
}

function pruneStalePngs(dir: string, expectedFiles: Set<string>) {
  if (!fs.existsSync(dir)) return;
  for (const file of fs.readdirSync(dir)) {
    if (file.endsWith(".png") && !expectedFiles.has(file)) {
      fs.rmSync(path.join(dir, file));
    }
  }
}

async function buildBlogOgImages(posts: IndexEntry[], avatar96: Buffer) {
  fs.mkdirSync(BLOG_OG_DIR, { recursive: true });
  const indexablePosts = posts.filter(
    (p) => p.indexable ?? (p.source === "native" || p.wordCount >= 300),
  );
  const expected = new Set(indexablePosts.map((p) => `${p.slug}.png`));
  pruneStalePngs(BLOG_OG_DIR, expected);

  for (const post of indexablePosts) {
    const isNative = post.source === "native";
    await renderCardOgImage({
      badge: isNative ? "ENGINEERING BLUEPRINT" : "TECHNICAL DISPATCH",
      meta: `${post.readTimeMinutes} min ${isNative ? "blueprint" : "read"}`,
      title: post.title,
      tags: post.tags,
      footerPath: "celiovieira.com/blog",
      accentColor: isNative ? EMERALD : AMBER,
      badgeFill: isNative ? "rgba(16,185,129,0.12)" : "rgba(245,158,11,0.12)",
      badgeStroke: isNative ? "rgba(16,185,129,0.4)" : "rgba(245,158,11,0.4)",
      outPath: path.join(BLOG_OG_DIR, `${post.slug}.png`),
      avatar96,
    });
  }

  console.log(`✓ Generated ${indexablePosts.length} per-article OG cards → public/og/blog/`);
}

async function buildVentureAndTopicOgImages(avatar96: Buffer) {
  fs.mkdirSync(VENTURES_OG_DIR, { recursive: true });
  pruneStalePngs(VENTURES_OG_DIR, new Set(VENTURES.map((v) => `${v.slug}.png`)));
  for (const venture of VENTURES) {
    await renderCardOgImage({
      badge: `ALDEON VENTURE · ${venture.name.toUpperCase()}`,
      meta: venture.meta.en,
      title: venture.tagline.en,
      tags: venture.chips.en,
      footerPath: `celiovieira.com/ventures/${venture.slug}`,
      accentColor: EMERALD,
      badgeFill: "rgba(16,185,129,0.12)",
      badgeStroke: "rgba(16,185,129,0.4)",
      outPath: path.join(VENTURES_OG_DIR, `${venture.slug}.png`),
      avatar96,
    });
  }

  fs.mkdirSync(TOPICS_OG_DIR, { recursive: true });
  pruneStalePngs(TOPICS_OG_DIR, new Set(TOPICS.map((t) => `${t.slug}.png`)));
  for (const topic of TOPICS) {
    await renderCardOgImage({
      badge: "ENGINEERING PILLAR HUB",
      meta: "Bilingual Knowledge Cluster",
      title: topic.title.en,
      tags: topic.keywords,
      footerPath: `celiovieira.com/topics/${topic.slug}`,
      accentColor: EMERALD,
      badgeFill: "rgba(16,185,129,0.12)",
      badgeStroke: "rgba(16,185,129,0.4)",
      outPath: path.join(TOPICS_OG_DIR, `${topic.slug}.png`),
      avatar96,
    });
  }

  console.log(
    `✓ Generated ${VENTURES.length} venture + ${TOPICS.length} topic OG cards → public/og/{ventures,topics}/`,
  );
}

async function main() {
  const posts = fs.existsSync(INDEX_PATH)
    ? (JSON.parse(fs.readFileSync(INDEX_PATH, "utf-8")) as IndexEntry[])
    : [];
  const [avatar280, avatar96] = await Promise.all([
    createCircleAvatar(280),
    createCircleAvatar(96),
  ]);
  await buildIcons();
  await buildOgImage(avatar280, posts.length);
  if (posts.length > 0) {
    await buildBlogOgImages(posts, avatar96);
  }
  await buildVentureAndTopicOgImages(avatar96);
}

main().catch((err) => {
  console.error("Asset build failed:", err);
  process.exit(1);
});
