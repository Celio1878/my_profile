import { getAllLessons } from "~/lib/academy";
import { getIndexablePosts } from "~/lib/blog";
import { localizePath, SITE_URL } from "~/lib/locale-routing";
import { getPostOgImageUrl, getTopicOgImageUrl, getVentureOgImageUrl } from "~/lib/seo";
import { getAllTopics } from "~/lib/topics";
import { getAllVentures } from "~/lib/ventures";
import type { Route } from "./+types/sitemap";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

interface ImageEntry {
  loc: string;
  title: string;
}

interface UrlEntry {
  loc: string;
  lastmod?: string;
  priority: string;
  alternates?: Array<{ hreflang: string; href: string }>;
  images?: ImageEntry[];
}

function renderUrlEntry(entry: UrlEntry): string {
  const lines = ["  <url>", `    <loc>${escapeXml(entry.loc)}</loc>`];
  if (entry.lastmod) {
    lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
  }
  lines.push(`    <priority>${entry.priority}</priority>`);
  for (const alt of entry.alternates ?? []) {
    lines.push(
      `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`,
    );
  }
  for (const img of entry.images ?? []) {
    lines.push(
      "    <image:image>",
      `      <image:loc>${escapeXml(img.loc)}</image:loc>`,
      `      <image:title>${escapeXml(img.title)}</image:title>`,
      "    </image:image>",
    );
  }
  lines.push("  </url>");
  return lines.join("\n");
}

function bilingualAlternates(enPath: string, ptPath: string) {
  const enHref = `${SITE_URL}${enPath}`;
  const ptHref = `${SITE_URL}${ptPath}`;
  return [
    { hreflang: "en", href: enHref },
    { hreflang: "pt-BR", href: ptHref },
    { hreflang: "x-default", href: enHref },
  ];
}

export function loader({}: Route.LoaderArgs) {
  const indexablePosts = getIndexablePosts();
  const lessons = getAllLessons();
  const ventures = getAllVentures();
  const topics = getAllTopics();
  const latestDate = indexablePosts[0]?.date ?? "2026-11-26";

  const staticRoutes: Array<{
    enPath: string;
    ptPath: string;
    priority: string;
    images?: ImageEntry[];
  }> = [
    {
      enPath: "/",
      ptPath: "/pt",
      priority: "1.0",
      images: [
        {
          loc: `${SITE_URL}/og.png`,
          title: "Célio Vieira (celiovieira) — Founder, AI & Data Engineer",
        },
        { loc: `${SITE_URL}/me.jpeg`, title: "Célio Vieira — @celio_vieira" },
      ],
    },
    { enPath: "/ventures", ptPath: "/pt/ventures", priority: "0.9" },
    { enPath: "/topics", ptPath: "/pt/topics", priority: "0.9" },
    { enPath: "/blog", ptPath: "/pt/blog", priority: "0.9" },
    { enPath: "/academy", ptPath: "/pt/academy", priority: "0.9" },
    {
      enPath: "/about",
      ptPath: "/pt/about",
      priority: "0.8",
      images: [{ loc: `${SITE_URL}/me.jpeg`, title: "Célio Vieira (celiovieira · @celio_vieira)" }],
    },
  ];

  const entries: UrlEntry[] = [];

  for (const route of staticRoutes) {
    const alternates = bilingualAlternates(route.enPath, route.ptPath);
    entries.push({
      loc: `${SITE_URL}${route.enPath}`,
      lastmod: latestDate,
      priority: route.priority,
      alternates,
      images: route.images,
    });
    entries.push({
      loc: `${SITE_URL}${route.ptPath}`,
      lastmod: latestDate,
      priority: route.priority,
      alternates,
      images: route.images,
    });
  }

  for (const venture of ventures) {
    const enPath = `/ventures/${venture.slug}`;
    const ptPath = localizePath(enPath, "pt-BR");
    const alternates = bilingualAlternates(enPath, ptPath);
    const images = [
      { loc: getVentureOgImageUrl(venture.slug), title: `${venture.name} — Célio Vieira` },
    ];
    entries.push({
      loc: `${SITE_URL}${enPath}`,
      lastmod: latestDate,
      priority: "0.85",
      alternates,
      images,
    });
    entries.push({
      loc: `${SITE_URL}${ptPath}`,
      lastmod: latestDate,
      priority: "0.85",
      alternates,
      images,
    });
  }

  for (const topic of topics) {
    const enPath = `/topics/${topic.slug}`;
    const ptPath = localizePath(enPath, "pt-BR");
    const alternates = bilingualAlternates(enPath, ptPath);
    entries.push({
      loc: `${SITE_URL}${enPath}`,
      lastmod: latestDate,
      priority: "0.85",
      alternates,
      images: [{ loc: getTopicOgImageUrl(topic.slug), title: topic.title.en }],
    });
    entries.push({
      loc: `${SITE_URL}${ptPath}`,
      lastmod: latestDate,
      priority: "0.85",
      alternates,
      images: [{ loc: getTopicOgImageUrl(topic.slug), title: topic.title["pt-BR"] }],
    });
  }

  for (const lesson of lessons) {
    const enPath = `/academy/${lesson.slug}`;
    const ptPath = localizePath(enPath, "pt-BR");
    const alternates = bilingualAlternates(enPath, ptPath);
    const lastmod = lesson.publishedAt ?? latestDate;
    entries.push({ loc: `${SITE_URL}${enPath}`, lastmod, priority: "0.7", alternates });
    entries.push({ loc: `${SITE_URL}${ptPath}`, lastmod, priority: "0.7", alternates });
  }

  for (const post of indexablePosts) {
    const enPath = `/blog/${post.slug}`;
    const hasPt = Boolean(post.availableLocales?.includes("pt-BR"));
    const postImages = [{ loc: getPostOgImageUrl(post), title: post.title }];
    if (hasPt) {
      const ptPath = localizePath(enPath, "pt-BR");
      const alternates = bilingualAlternates(enPath, ptPath);
      entries.push({
        loc: `${SITE_URL}${enPath}`,
        lastmod: post.date,
        priority: "0.8",
        alternates,
        images: postImages,
      });
      entries.push({
        loc: `${SITE_URL}${ptPath}`,
        lastmod: post.date,
        priority: "0.8",
        alternates,
        images: postImages,
      });
    } else {
      entries.push({
        loc: `${SITE_URL}${enPath}`,
        lastmod: post.date,
        priority: "0.65",
        images: postImages,
      });
    }
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries.map(renderUrlEntry),
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
