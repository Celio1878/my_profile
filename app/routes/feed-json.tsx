import { getIndexablePosts, resolvePostForLocale } from "~/lib/blog";
import { getLocaleFromPathname, localizePath, SITE_URL, toAbsoluteUrl } from "~/lib/locale-routing";
import { getPostOgImageUrl } from "~/lib/seo";
import type { Route } from "./+types/feed-json";

export function loader({ request }: Route.LoaderArgs) {
  const routeLocale = getLocaleFromPathname(new URL(request.url).pathname);
  const isPt = routeLocale === "pt-BR";
  const allIndexable = getIndexablePosts();

  const ordered = isPt
    ? [
        ...allIndexable.filter((p) => p.availableLocales?.includes("pt-BR")),
        ...allIndexable.filter((p) => !p.availableLocales?.includes("pt-BR")),
      ].slice(0, 50)
    : allIndexable.slice(0, 50);

  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: isPt
      ? "Célio Vieira — Hub de Conhecimento & Blueprints"
      : "Célio Vieira — Knowledge Hub & Discoveries",
    home_page_url: `${SITE_URL}${isPt ? "/pt/blog" : "/blog"}`,
    feed_url: `${SITE_URL}${isPt ? "/pt/feed.json" : "/feed.json"}`,
    description: isPt
      ? "Blueprints práticos de engenharia, IA aplicada, lakehouses e arquitetura de sistemas por Célio Vieira (aldeon.app)."
      : "Engineering blueprints, applied AI architectures, and lakehouse lessons from Célio Vieira and Aldeon (aldeon.app).",
    icon: `${SITE_URL}/icon-512.png`,
    favicon: `${SITE_URL}/favicon-32x32.png`,
    language: isPt ? "pt-BR" : "en-US",
    authors: [
      {
        name: "Célio Vieira",
        url: `${SITE_URL}/`,
        avatar: `${SITE_URL}/me.jpeg`,
      },
    ],
    items: ordered.map((post) => {
      const hasPt = Boolean(post.availableLocales?.includes("pt-BR"));
      const resolved = resolvePostForLocale(post, isPt && hasPt ? "pt-BR" : "en");
      const url = toAbsoluteUrl(
        isPt && hasPt ? localizePath(`/blog/${post.slug}`, "pt-BR") : `/blog/${post.slug}`,
      );
      const tldrText =
        resolved.tldr && resolved.tldr.length > 0
          ? `\n\nKey takeaways:\n- ${resolved.tldr.join("\n- ")}`
          : "";
      return {
        id: url,
        url,
        title: resolved.title,
        summary: resolved.description || resolved.excerpt,
        content_text: `${resolved.description || resolved.excerpt}${tldrText}`,
        image: getPostOgImageUrl(post),
        date_published: `${post.date}T00:00:00Z`,
        tags: post.tags,
        language: resolved.resolvedLocale,
        ...(post.canonicalUrl ? { external_url: post.canonicalUrl } : {}),
      };
    }),
  };

  return new Response(JSON.stringify(feed, null, 2) + "\n", {
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
