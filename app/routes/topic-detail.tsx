import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  Layers,
  Sparkles,
  SquareArrowOutUpRight,
} from "lucide-react";
import { useMemo } from "react";
import { Link, data, useLoaderData } from "react-router";
import { Breadcrumbs } from "~/components/breadcrumbs";
import { Nav } from "~/components/nav";
import { Reveal } from "~/components/reveal";
import { Footer } from "~/components/sections/footer";
import { TldrBox } from "~/components/tldr-box";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { useLocalizedMeta } from "~/hooks/use-localized-meta";
import { useI18n, useLocalizedPath } from "~/i18n";
import { getTrackById } from "~/lib/academy";
import { getAllPosts, resolvePostForLocale } from "~/lib/blog";
import {
  buildHreflangLinks,
  getLocaleFromPathname,
  localizePath,
  toAbsoluteUrl,
} from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import {
  buildTopicHubGraph,
  clampMetaText,
  getOgAlternateLocale,
  getOgLocale,
  getTopicDetailBreadcrumbs,
  getTopicOgImageUrl,
  ROBOTS_INDEX,
  ROBOTS_NOINDEX,
  safeJsonLd,
} from "~/lib/seo";
import { getTopicBySlug, matchesTopicTags } from "~/lib/topics";
import { getVentureBySlug } from "~/lib/ventures";
import { formatDate } from "~/utils/dates";
import type { Route } from "./+types/topic-detail";

export async function loader({ params }: Route.LoaderArgs) {
  const topic = params.slug ? getTopicBySlug(params.slug) : undefined;
  if (!topic) {
    throw data("Topic pillar not found", { status: 404 });
  }
  const matchingPosts = getAllPosts().filter((post) => matchesTopicTags(post.tags, topic));
  // Feature native deep blueprints first, preserving chronological order within each tier.
  matchingPosts.sort((a, b) => {
    if (a.source !== b.source) return a.source === "native" ? -1 : 1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
  return { topic, matchingPosts };
}

export function meta({ params, location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const topic = params.slug ? getTopicBySlug(params.slug) : undefined;
  if (!topic) {
    return [
      { title: dictionaries[locale].meta.notFoundTitle },
      { name: "robots", content: ROBOTS_NOINDEX },
    ];
  }

  const enPath = `/topics/${topic.slug}`;
  const ptPath = `/pt/topics/${topic.slug}`;
  const canonicalUrl = toAbsoluteUrl(localizePath(enPath, locale));
  const title = `${topic.title[locale]} — Célio Vieira`;
  const description = clampMetaText(topic.description[locale], 158);
  const ogImage = getTopicOgImageUrl(topic.slug);

  return [
    { title },
    { name: "description", content: description },
    { name: "keywords", content: topic.keywords.join(", ") },
    { name: "author", content: "Célio Vieira" },
    { name: "robots", content: ROBOTS_INDEX },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: canonicalUrl },
    { property: "og:locale", content: getOgLocale(locale) },
    { property: "og:locale:alternate", content: getOgAlternateLocale(locale) },
    { property: "og:image", content: ogImage },
    { property: "og:site_name", content: "Célio Vieira" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@celio1878" },
    { name: "twitter:creator", content: "@celio1878" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
    ...buildHreflangLinks({ enPath, ptPath, activeLocale: locale }),
  ];
}

export default function TopicDetailRoute() {
  const { topic, matchingPosts } = useLoaderData<typeof loader>();
  const { dict, locale } = useI18n();
  const localizedPath = useLocalizedPath();

  const pageTitle = `${topic.title[locale]} — Célio Vieira`;
  const pageDescription = clampMetaText(topic.description[locale], 158);
  useLocalizedMeta(pageTitle, pageDescription);

  const resolvedPosts = useMemo(
    () => matchingPosts.map((post) => resolvePostForLocale(post, locale)),
    [matchingPosts, locale],
  );
  const relatedVentures = useMemo(
    () => topic.relatedVentureSlugs.map((slug) => getVentureBySlug(slug)).filter(Boolean),
    [topic.relatedVentureSlugs],
  );
  const relatedTracks = useMemo(
    () => topic.relatedTrackIds.map((id) => getTrackById(id)).filter(Boolean),
    [topic.relatedTrackIds],
  );

  const breadcrumbs = getTopicDetailBreadcrumbs(locale, topic);

  return (
    <div className="min-h-screen flex flex-col pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(buildTopicHubGraph(locale, topic, matchingPosts)),
        }}
      />
      <Nav />

      <main className="flex-1 container mx-auto px-4 sm:px-6 max-w-5xl py-10" id="main">
        <Breadcrumbs items={breadcrumbs} className="mb-6" />

        <div className="mb-8">
          <Link
            to={localizedPath("/topics")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary transition-colors"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{dict.topicsPage.backToTopics}</span>
          </Link>
        </div>

        <Reveal>
          <header className="mb-10 pb-8 border-b border-gray-200/80 dark:border-gray-800/80">
            <Badge
              variant="outline"
              className="mb-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 font-mono text-xs font-bold"
            >
              <Layers size={12} className="mr-1.5" aria-hidden="true" />
              <span>{dict.topicsPage.badge}</span>
            </Badge>

            <h1
              id="topic-headline"
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4 text-balance"
            >
              {topic.title[locale]}
            </h1>

            <p className="text-base sm:text-xl font-semibold text-emerald-600 dark:text-emerald-400 mb-4">
              {topic.subtitle[locale]}
            </p>

            <p
              id="topic-summary"
              className="text-base text-slate-600 dark:text-slate-300 leading-relaxed text-pretty max-w-3xl"
            >
              {topic.description[locale]}
            </p>
          </header>
        </Reveal>

        <Reveal delay={60}>
          <TldrBox
            title={dict.topicsPage.tldrTitle}
            badgeLabel={dict.blog.tldrBadge}
            items={topic.tldr[locale]}
            className="mb-10"
          />
        </Reveal>

        {/* Canonical Wikidata Entities & Ventures/Tracks Strip */}
        <Reveal delay={100}>
          <section className="mb-12 grid gap-6 md:grid-cols-2">
            {relatedVentures.length > 0 && (
              <Card className="border border-slate-200/80 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    {dict.topicsPage.venturesHeading}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {relatedVentures.map((venture) =>
                    venture ? (
                      <Link
                        key={venture.slug}
                        to={localizedPath(`/ventures/${venture.slug}`)}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200/70 dark:border-[#212836] hover:border-primary/50 transition-colors group"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                            {venture.name}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {venture.tagline[locale]}
                          </div>
                        </div>
                        <ArrowRight
                          size={13}
                          className="text-primary shrink-0"
                          aria-hidden="true"
                        />
                      </Link>
                    ) : null,
                  )}
                </CardContent>
              </Card>
            )}

            <div className="space-y-6">
              {relatedTracks.length > 0 && (
                <Card className="border border-slate-200/80 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <GraduationCap size={13} className="text-primary" aria-hidden="true" />
                      <span>{dict.topicsPage.academyHeading}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {relatedTracks.map((track) =>
                      track ? (
                        <Link
                          key={track.id}
                          to={localizedPath(`/academy?track=${track.id}`)}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200/70 dark:border-[#212836] hover:border-primary/50 transition-colors"
                        >
                          <span className="font-semibold text-sm">{track.title[locale]}</span>
                          <ArrowRight
                            size={13}
                            className="text-primary shrink-0"
                            aria-hidden="true"
                          />
                        </Link>
                      ) : null,
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="border border-slate-200/80 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    {dict.topicsPage.entitiesHeading}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {topic.aboutEntities.map((entity) => (
                      <a
                        key={entity.sameAs}
                        href={entity.sameAs}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#212836] text-xs font-mono text-slate-700 dark:text-slate-300 hover:border-primary/50 hover:text-primary transition-colors"
                      >
                        <span>{entity.name}</span>
                        <SquareArrowOutUpRight size={10} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        </Reveal>

        {/* Published Blueprints & Articles */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen size={18} className="text-primary" aria-hidden="true" />
              <span>{dict.topicsPage.articlesHeading}</span>
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {dict.topicsPage.articlesCount.replace("{count}", String(resolvedPosts.length))}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {resolvedPosts.map((post) => (
              <Link
                key={post.slug}
                to={localizedPath(`/blog/${post.slug}`)}
                className="group block"
              >
                <Card className="card-hover h-full flex flex-col border border-slate-200/90 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75">
                  <CardHeader className="pb-2 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-2 text-[11px] font-mono text-muted-foreground">
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        {post.source === "native" && <Sparkles size={11} aria-hidden="true" />}
                        <span>
                          {post.source === "native"
                            ? dict.blog.sourceBlueprint
                            : dict.blog.sourceSubstack}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={11} aria-hidden="true" />
                        <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
                      </span>
                    </div>
                    <CardTitle className="text-base font-bold group-hover:text-primary transition-colors text-balance">
                      {post.title}
                    </CardTitle>
                    <CardDescription className="text-xs mt-1.5 line-clamp-3 leading-relaxed">
                      {post.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0 flex items-center justify-between text-xs font-mono text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={11} aria-hidden="true" />
                      <span>
                        {post.readTimeMinutes} {dict.blog.readTime}
                      </span>
                    </span>
                    <span className="text-primary inline-flex items-center gap-1 font-semibold">
                      <span>{dict.latestInsights.readArticle}</span>
                      <ArrowRight size={11} aria-hidden="true" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
