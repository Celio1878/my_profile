import { ArrowRight, Compass, Layers } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router";
import { Breadcrumbs } from "~/components/breadcrumbs";
import { Nav } from "~/components/nav";
import { Reveal } from "~/components/reveal";
import { Footer } from "~/components/sections/footer";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { useLocalizedMeta } from "~/hooks/use-localized-meta";
import { useI18n, useLocalizedPath } from "~/i18n";
import { getAllPosts } from "~/lib/blog";
import {
  buildHreflangLinks,
  getLocaleFromPathname,
  localizePath,
  SITE_URL,
  toAbsoluteUrl,
} from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import {
  buildTopicsIndexGraph,
  getOgAlternateLocale,
  getOgLocale,
  getTopicsIndexBreadcrumbs,
  ROBOTS_INDEX,
  safeJsonLd,
} from "~/lib/seo";
import { getAllTopics, matchesTopicTags } from "~/lib/topics";
import type { Route } from "./+types/topics-index";

export function meta({ location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const d = dictionaries[locale];
  const pageUrl = toAbsoluteUrl(localizePath("/topics", locale));

  return [
    { title: d.meta.topicsTitle },
    { name: "description", content: d.meta.topicsDescription },
    { name: "keywords", content: d.meta.homeKeywords },
    { name: "author", content: "Célio Vieira" },
    { name: "robots", content: ROBOTS_INDEX },
    { property: "og:title", content: d.meta.topicsTitle },
    { property: "og:description", content: d.meta.topicsDescription },
    { property: "og:type", content: "website" },
    { property: "og:url", content: pageUrl },
    { property: "og:locale", content: getOgLocale(locale) },
    { property: "og:locale:alternate", content: getOgAlternateLocale(locale) },
    { property: "og:image", content: `${SITE_URL}/og.png` },
    { property: "og:site_name", content: "Célio Vieira" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@celio1878" },
    { name: "twitter:creator", content: "@celio1878" },
    { name: "twitter:title", content: d.meta.topicsTitle },
    { name: "twitter:description", content: d.meta.topicsDescription },
    { name: "twitter:image", content: `${SITE_URL}/og.png` },
    ...buildHreflangLinks({ enPath: "/topics", ptPath: "/pt/topics", activeLocale: locale }),
  ];
}

export default function TopicsIndexRoute() {
  const { dict, locale } = useI18n();
  const localizedPath = useLocalizedPath();
  const topics = useMemo(() => getAllTopics(), []);
  const posts = useMemo(() => getAllPosts(), []);

  useLocalizedMeta(dict.meta.topicsTitle, dict.meta.topicsDescription);

  const topicStats = useMemo(
    () =>
      topics.map((topic) => ({
        topic,
        count: posts.filter((post) => matchesTopicTags(post.tags, topic)).length,
      })),
    [topics, posts],
  );

  return (
    <div className="min-h-screen flex flex-col pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(buildTopicsIndexGraph(locale)),
        }}
      />
      <Nav />

      <main className="flex-1 container mx-auto px-4 sm:px-6 max-w-5xl py-12" id="main">
        <Breadcrumbs items={getTopicsIndexBreadcrumbs(locale)} className="mb-8" />

        <Reveal>
          <header className="mb-12 max-w-3xl">
            <Badge
              variant="outline"
              className="mb-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-mono text-xs font-bold"
            >
              <Compass size={12} className="mr-1.5" aria-hidden="true" />
              <span>{dict.topicsPage.badge}</span>
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4 text-balance">
              {dict.topicsPage.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed text-pretty mb-6">
              {dict.topicsPage.subtitle}
            </p>
            <Link
              to={localizedPath("/blog")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold border border-slate-200 dark:border-[#212836] bg-white/75 dark:bg-[#111620] hover:border-primary/50 hover:text-primary transition-colors"
            >
              <span>{dict.topicsPage.exploreBlog}</span>
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </header>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6">
          {topicStats.map(({ topic, count }, idx) => (
            <Reveal key={topic.slug} delay={idx * 60 + 60}>
              <Card className="card-hover h-full flex flex-col border border-slate-200/90 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75 backdrop-blur-md">
                <CardHeader className="pb-3 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge
                      variant="outline"
                      className="text-xs font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                    >
                      <Layers size={11} className="mr-1" aria-hidden="true" />
                      <span>{dict.topicsPage.articlesCount.replace("{count}", String(count))}</span>
                    </Badge>
                  </div>
                  <CardTitle className="text-xl font-bold text-balance">
                    <Link
                      to={localizedPath(`/topics/${topic.slug}`)}
                      className="hover:text-primary transition-colors"
                    >
                      {topic.title[locale]}
                    </Link>
                  </CardTitle>
                  <CardDescription className="text-sm mt-2 text-slate-600 dark:text-slate-300 leading-relaxed">
                    {topic.subtitle[locale]}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-1.5 mb-5 font-mono">
                    {topic.keywords.slice(0, 5).map((kw) => (
                      <Badge
                        key={kw}
                        variant="outline"
                        className="text-[11px] bg-slate-100/50 dark:bg-[#161e2b]/50"
                      >
                        {kw}
                      </Badge>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-[#212836]">
                    <Link
                      to={localizedPath(`/topics/${topic.slug}`)}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-primary hover:underline"
                    >
                      <span>{dict.topicsPage.viewPillar}</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
