import { getIndexablePosts, resolvePostForLocale } from "~/lib/blog";
import { getLocaleFromPathname, localizePath, SITE_URL, toAbsoluteUrl } from "~/lib/locale-routing";
import type { Route } from "./+types/rss";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function loader({ request }: Route.LoaderArgs) {
  const routeLocale = getLocaleFromPathname(new URL(request.url).pathname);
  const isPt = routeLocale === "pt-BR";
  const allIndexable = getIndexablePosts();

  // On Portuguese RSS, prioritize articles with native PT-BR editions first.
  const ordered = isPt
    ? [
        ...allIndexable.filter((p) => p.availableLocales?.includes("pt-BR")),
        ...allIndexable.filter((p) => !p.availableLocales?.includes("pt-BR")),
      ].slice(0, 50)
    : allIndexable.slice(0, 50);

  const items = ordered
    .map((post) => {
      const hasPt = Boolean(post.availableLocales?.includes("pt-BR"));
      const resolved = resolvePostForLocale(post, isPt && hasPt ? "pt-BR" : "en");
      const link = toAbsoluteUrl(
        isPt && hasPt ? localizePath(`/blog/${post.slug}`, "pt-BR") : `/blog/${post.slug}`,
      );
      const pubDate = new Date(`${post.date}T00:00:00Z`).toUTCString();
      const categories = post.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join("\n");
      return [
        "    <item>",
        `      <title>${escapeXml(resolved.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <author>contact@celiovieira.com (${escapeXml(post.author)})</author>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(resolved.description || resolved.excerpt)}</description>`,
        categories,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const selfHref = `${SITE_URL}${isPt ? "/pt/rss.xml" : "/rss.xml"}`;
  const channelLink = `${SITE_URL}${isPt ? "/pt/blog" : "/blog"}`;
  const channelTitle = isPt
    ? "Célio Vieira — Hub de Conhecimento &amp; Blueprints"
    : "Célio Vieira — Knowledge Hub &amp; Discoveries";
  const channelDesc = isPt
    ? "Blueprints práticos de engenharia, IA aplicada, data lakehouses e arquitetura de sistemas por Célio Vieira (aldeon.app)."
    : "Engineering blueprints, applied AI architectures, and lakehouse lessons from the Aldeon venture ecosystem.";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${channelTitle}</title>
    <link>${channelLink}</link>
    <atom:link href="${selfHref}" rel="self" type="application/rss+xml"/>
    <description>${channelDesc}</description>
    <language>${isPt ? "pt-BR" : "en-us"}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
