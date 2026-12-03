import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Layers,
  SquareArrowOutUpRight,
  Tag,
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
import { trackOutbound } from "~/lib/analytics";
import { getPostBySlug, resolvePostForLocale, type BlogPost } from "~/lib/blog";
import {
  buildHreflangLinks,
  getLocaleFromPathname,
  localizePath,
  toAbsoluteUrl,
} from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import {
  buildVentureDetailGraph,
  clampMetaText,
  getOgAlternateLocale,
  getOgLocale,
  getVentureDetailBreadcrumbs,
  getVentureOgImageUrl,
  ROBOTS_INDEX,
  ROBOTS_NOINDEX,
  safeJsonLd,
} from "~/lib/seo";
import { getTopicBySlug } from "~/lib/topics";
import { getVentureBySlug } from "~/lib/ventures";
import type { Route } from "./+types/venture-detail";

export async function loader({ params }: Route.LoaderArgs) {
  const venture = params.slug ? getVentureBySlug(params.slug) : undefined;
  if (!venture) {
    throw data("Venture not found", { status: 404 });
  }
  const blueprints = venture.relatedBlueprintSlugs
    .map((slug) => getPostBySlug(slug))
    .filter((post): post is BlogPost => Boolean(post));
  return { venture, blueprints };
}

export function meta({ params, location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const venture = params.slug ? getVentureBySlug(params.slug) : undefined;
  if (!venture) {
    return [
      { title: dictionaries[locale].meta.notFoundTitle },
      { name: "robots", content: ROBOTS_NOINDEX },
    ];
  }

  const enPath = `/ventures/${venture.slug}`;
  const ptPath = `/pt/ventures/${venture.slug}`;
  const canonicalUrl = toAbsoluteUrl(localizePath(enPath, locale));
  const title = `${venture.name} — Célio Vieira (Aldeon)`;
  const description = clampMetaText(`${venture.name}: ${venture.tagline[locale]}`, 158);
  const ogImage = getVentureOgImageUrl(venture.slug);

  return [
    { title },
    { name: "description", content: description },
    {
      name: "keywords",
      content: `${venture.name}, Aldeon, Célio Vieira, ${venture.chips[locale].join(", ")}`,
    },
    { name: "author", content: "Célio Vieira" },
    { name: "robots", content: ROBOTS_INDEX },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "article" },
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

export default function VentureDetailRoute() {
  const { venture, blueprints } = useLoaderData<typeof loader>();
  const { dict, locale } = useI18n();
  const localizedPath = useLocalizedPath();

  const pageTitle = `${venture.name} — Célio Vieira (Aldeon)`;
  const pageDescription = clampMetaText(`${venture.name}: ${venture.tagline[locale]}`, 158);
  useLocalizedMeta(pageTitle, pageDescription);

  const resolvedBlueprints = useMemo(
    () => blueprints.map((post) => resolvePostForLocale(post, locale)),
    [blueprints, locale],
  );
  const relatedTopics = useMemo(
    () => venture.relatedTopicSlugs.map((slug) => getTopicBySlug(slug)).filter(Boolean),
    [venture.relatedTopicSlugs],
  );
  const relatedTracks = useMemo(
    () => venture.relatedTrackIds.map((id) => getTrackById(id)).filter(Boolean),
    [venture.relatedTrackIds],
  );

  const breadcrumbs = getVentureDetailBreadcrumbs(locale, venture);

  return (
    <div className="min-h-screen flex flex-col pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(buildVentureDetailGraph(locale, venture)),
        }}
      />
      <Nav />

      <main className="flex-1 container mx-auto px-4 sm:px-6 max-w-4xl py-10" id="main">
        <Breadcrumbs items={breadcrumbs} className="mb-6" />

        <div className="mb-8">
          <Link
            to={localizedPath("/ventures")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary transition-colors"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{dict.venturesPage.backToVentures}</span>
          </Link>
        </div>

        <Reveal>
          <header className="mb-10 pb-8 border-b border-gray-200/80 dark:border-gray-800/80">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 font-mono text-xs font-bold"
              >
                {venture.badge[locale]}
              </Badge>
              <span className="text-xs font-mono text-emerald-500 font-semibold">
                {venture.meta[locale]}
              </span>
            </div>

            <h1
              id="venture-headline"
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3 text-balance"
            >
              {venture.name}
            </h1>

            <p className="text-base sm:text-xl font-semibold text-emerald-600 dark:text-emerald-400 mb-4">
              {venture.tagline[locale]}
            </p>

            <p
              id="venture-summary"
              className="text-base text-slate-600 dark:text-slate-300 leading-relaxed text-pretty mb-6"
            >
              {venture.description[locale]}
            </p>

            <p className="text-xs font-mono text-muted-foreground mb-5">
              {dict.venturesPage.authorLabel}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              {venture.links.map((ext) => (
                <a
                  key={ext.url}
                  href={ext.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackOutbound(ext.url, `venture_${venture.slug}`)}
                  className={
                    ext.primary
                      ? "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition-colors shadow-sm"
                      : "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono border border-slate-200 dark:border-[#212836] bg-white/70 dark:bg-[#111620] text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                  }
                >
                  <span>{ext.label[locale]}</span>
                  <SquareArrowOutUpRight size={12} aria-hidden="true" />
                </a>
              ))}
            </div>
          </header>
        </Reveal>

        <Reveal delay={60}>
          <TldrBox
            title={dict.venturesPage.architectureHeading}
            badgeLabel={venture.operatingSystem}
            items={venture.architectureHighlights[locale]}
            className="mb-10"
          />
        </Reveal>

        <Reveal delay={100}>
          <section className="mb-10 grid gap-6 md:grid-cols-2">
            <Card className="border border-slate-200/80 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold font-mono uppercase tracking-wider text-muted-foreground">
                  {dict.venturesPage.problemHeading}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed text-pretty">
                  {venture.problemSolved[locale]}
                </p>
              </CardContent>
            </Card>

            <Card className="border border-slate-200/80 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold font-mono uppercase tracking-wider text-muted-foreground">
                  {dict.venturesPage.stackHeading}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 font-mono">
                  {venture.chips[locale].map((chip) => (
                    <Badge
                      key={chip}
                      variant="outline"
                      className="text-xs bg-slate-100/60 dark:bg-[#161e2b]/60"
                    >
                      {chip}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        </Reveal>

        {resolvedBlueprints.length > 0 && (
          <Reveal delay={140}>
            <section className="mb-10">
              <h2 className="text-xl font-bold mb-5 text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen size={18} className="text-primary" aria-hidden="true" />
                <span>{dict.venturesPage.blueprintsHeading}</span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {resolvedBlueprints.map((post) => (
                  <Link
                    key={post.slug}
                    to={localizedPath(`/blog/${post.slug}`)}
                    className="group block"
                  >
                    <Card className="h-full border border-slate-200/80 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75 group-hover:border-primary/50 transition-colors">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold group-hover:text-primary transition-colors text-balance">
                          {post.title}
                        </CardTitle>
                        <CardDescription className="text-xs line-clamp-2">
                          {post.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0 text-xs font-mono text-primary inline-flex items-center gap-1">
                        <span>{dict.latestInsights.readArticle}</span>
                        <ArrowRight size={12} aria-hidden="true" />
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          </Reveal>
        )}

        {(relatedTopics.length > 0 || relatedTracks.length > 0) && (
          <Reveal delay={180}>
            <section className="grid sm:grid-cols-2 gap-6 pt-6 border-t border-gray-200/80 dark:border-gray-800/80">
              {relatedTopics.length > 0 && (
                <div>
                  <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                    <Tag size={13} className="text-primary" aria-hidden="true" />
                    <span>{dict.venturesPage.topicsHeading}</span>
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {relatedTopics.map((topic) =>
                      topic ? (
                        <Link
                          key={topic.slug}
                          to={localizedPath(`/topics/${topic.slug}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border border-slate-200 dark:border-[#212836] bg-white/70 dark:bg-[#111620] hover:border-primary/50 hover:text-primary transition-colors"
                        >
                          <Layers size={12} aria-hidden="true" />
                          <span>{topic.title[locale]}</span>
                        </Link>
                      ) : null,
                    )}
                  </div>
                </div>
              )}

              {relatedTracks.length > 0 && (
                <div>
                  <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                    <GraduationCap size={13} className="text-primary" aria-hidden="true" />
                    <span>{dict.venturesPage.academyHeading}</span>
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {relatedTracks.map((track) =>
                      track ? (
                        <Link
                          key={track.id}
                          to={localizedPath(`/academy?track=${track.id}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border border-slate-200 dark:border-[#212836] bg-white/70 dark:bg-[#111620] hover:border-primary/50 hover:text-primary transition-colors"
                        >
                          <span>{track.title[locale]}</span>
                          <ArrowRight size={11} aria-hidden="true" />
                        </Link>
                      ) : null,
                    )}
                  </div>
                </div>
              )}
            </section>
          </Reveal>
        )}
      </main>

      <Footer />
    </div>
  );
}
