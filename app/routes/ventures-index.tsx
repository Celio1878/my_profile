import {
  ArrowRight,
  BookOpen,
  Compass,
  Layers,
  PackageCheck,
  Paintbrush,
  Search,
  Share2,
  Sparkles,
  SquareArrowOutUpRight,
  Terminal,
} from "lucide-react";
import type { FC } from "react";
import { Link } from "react-router";
import { Breadcrumbs } from "~/components/breadcrumbs";
import { Nav } from "~/components/nav";
import { Reveal } from "~/components/reveal";
import { Footer } from "~/components/sections/footer";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { useLocalizedMeta } from "~/hooks/use-localized-meta";
import { useI18n, useLocalizedPath } from "~/i18n";
import { trackOutbound } from "~/lib/analytics";
import {
  buildHreflangLinks,
  getLocaleFromPathname,
  localizePath,
  SITE_URL,
  toAbsoluteUrl,
} from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import {
  buildVenturesIndexGraph,
  getOgAlternateLocale,
  getOgLocale,
  getVenturesIndexBreadcrumbs,
  ROBOTS_INDEX,
  safeJsonLd,
} from "~/lib/seo";
import { getAllVentures, type VentureSpec } from "~/lib/ventures";
import type { Route } from "./+types/ventures-index";

export function meta({ location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const d = dictionaries[locale];
  const pageUrl = toAbsoluteUrl(localizePath("/ventures", locale));

  return [
    { title: d.meta.venturesTitle },
    { name: "description", content: d.meta.venturesDescription },
    { name: "keywords", content: d.meta.homeKeywords },
    { name: "author", content: "Célio Vieira" },
    { name: "robots", content: ROBOTS_INDEX },
    { property: "og:title", content: d.meta.venturesTitle },
    { property: "og:description", content: d.meta.venturesDescription },
    { property: "og:type", content: "website" },
    { property: "og:url", content: pageUrl },
    { property: "og:locale", content: getOgLocale(locale) },
    { property: "og:locale:alternate", content: getOgAlternateLocale(locale) },
    { property: "og:image", content: `${SITE_URL}/og.png` },
    { property: "og:site_name", content: "Célio Vieira" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@celio1878" },
    { name: "twitter:creator", content: "@celio1878" },
    { name: "twitter:title", content: d.meta.venturesTitle },
    { name: "twitter:description", content: d.meta.venturesDescription },
    { name: "twitter:image", content: `${SITE_URL}/og.png` },
    ...buildHreflangLinks({ enPath: "/ventures", ptPath: "/pt/ventures", activeLocale: locale }),
  ];
}

const VentureIcon: FC<{ slug: VentureSpec["slug"] }> = ({ slug }) => {
  switch (slug) {
    case "swango":
      return <Compass size={18} className="text-emerald-500" aria-hidden="true" />;
    case "ragon":
      return <Search size={18} className="text-cyan-500" aria-hidden="true" />;
    case "memon":
      return <Terminal size={18} className="text-indigo-400" aria-hidden="true" />;
    case "handspeak":
      return <Sparkles size={18} className="text-teal-400" aria-hidden="true" />;
    case "be-your-stories":
      return <BookOpen size={18} className="text-sky-500" aria-hidden="true" />;
    case "pack":
      return <PackageCheck size={18} className="text-amber-500" aria-hidden="true" />;
    case "tatu-design":
      return <Paintbrush size={18} className="text-purple-500" aria-hidden="true" />;
    default:
      return <Share2 size={18} className="text-emerald-500" aria-hidden="true" />;
  }
};

export default function VenturesIndexRoute() {
  const { dict, locale } = useI18n();
  const localizedPath = useLocalizedPath();
  const ventures = getAllVentures();

  useLocalizedMeta(dict.meta.venturesTitle, dict.meta.venturesDescription);

  return (
    <div className="min-h-screen flex flex-col pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(buildVenturesIndexGraph(locale)),
        }}
      />
      <Nav />

      <main className="flex-1 container mx-auto px-4 sm:px-6 max-w-5xl py-12" id="main">
        <Breadcrumbs items={getVenturesIndexBreadcrumbs(locale)} className="mb-8" />

        <Reveal>
          <header className="mb-12 max-w-3xl">
            <Badge
              variant="outline"
              className="mb-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 font-mono text-xs font-bold"
            >
              <Layers size={12} className="mr-1.5" aria-hidden="true" />
              <span>{dict.venturesPage.badge}</span>
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4 text-balance">
              {dict.venturesPage.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed text-pretty mb-6">
              {dict.venturesPage.subtitle}
            </p>
            <a
              href="https://aldeon.app"
              target="_blank"
              rel="me noreferrer"
              onClick={() => trackOutbound("https://aldeon.app", "ventures_index")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition-colors shadow-sm"
            >
              <span>{dict.ecosystem.visitAldeon}</span>
              <SquareArrowOutUpRight size={13} aria-hidden="true" />
            </a>
          </header>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6">
          {ventures.map((venture, idx) => (
            <Reveal key={venture.slug} delay={idx * 40 + 60}>
              <Card className="card-hover h-full flex flex-col border border-slate-200/90 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75 backdrop-blur-md">
                <CardHeader className="pb-3 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge
                      variant="outline"
                      className="text-xs font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                    >
                      {venture.badge[locale]}
                    </Badge>
                    <span className="text-[11px] font-mono text-emerald-500 font-bold">
                      {venture.meta[locale]}
                    </span>
                  </div>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <VentureIcon slug={venture.slug} />
                    <Link
                      to={localizedPath(`/ventures/${venture.slug}`)}
                      className="hover:text-primary transition-colors"
                    >
                      {venture.name}
                    </Link>
                  </CardTitle>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                    {venture.tagline[locale]}
                  </p>
                  <CardDescription className="text-xs sm:text-sm mt-2 text-slate-600 dark:text-slate-300 leading-relaxed">
                    {venture.description[locale]}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-1.5 mb-5 font-mono">
                    {venture.chips[locale].slice(0, 4).map((chip) => (
                      <Badge
                        key={chip}
                        variant="outline"
                        className="text-[11px] bg-slate-100/50 dark:bg-[#161e2b]/50"
                      >
                        {chip}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-[#212836]">
                    <Link
                      to={localizedPath(`/ventures/${venture.slug}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-primary text-white hover:bg-emerald-600 transition-colors"
                    >
                      <span>{dict.venturesPage.caseStudyCta}</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                    <a
                      href={venture.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => trackOutbound(venture.liveUrl, "ventures_index_card")}
                      className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 hover:text-primary transition-colors"
                    >
                      <span>{dict.venturesPage.liveProductCta}</span>
                      <SquareArrowOutUpRight size={11} aria-hidden="true" />
                    </a>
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
