import { Nav } from "~/components/nav";
import { AcademyPreview } from "~/components/sections/academy-preview";
import { Capabilities } from "~/components/sections/capabilities";
import { ContactSection } from "~/components/sections/contact-section";
import { Footer } from "~/components/sections/footer";
import { Hero } from "~/components/sections/hero";
import { LatestInsights } from "~/components/sections/latest-insights";
import { Ventures } from "~/components/sections/ventures";
import { useI18n } from "~/i18n";
import { useLocalizedMeta } from "~/hooks/use-localized-meta";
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
  buildHomeGraph,
  getOgAlternateLocale,
  getOgLocale,
  ROBOTS_INDEX,
  safeJsonLd,
} from "~/lib/seo";
import type { Route } from "./+types/home";

export function meta({ location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const d = dictionaries[locale];
  const pageUrl = toAbsoluteUrl(localizePath("/", locale));

  return [
    { title: d.meta.homeTitle },
    { name: "description", content: d.meta.homeDescription },
    { name: "keywords", content: d.meta.homeKeywords },
    { name: "author", content: "Célio Vieira" },
    { name: "robots", content: ROBOTS_INDEX },
    { property: "og:title", content: d.meta.homeTitle },
    { property: "og:description", content: d.meta.homeDescription },
    { property: "og:url", content: pageUrl },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: getOgLocale(locale) },
    { property: "og:locale:alternate", content: getOgAlternateLocale(locale) },
    { property: "og:image", content: `${SITE_URL}/og.png` },
    { property: "og:site_name", content: "Célio Vieira" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@celio1878" },
    { name: "twitter:creator", content: "@celio1878" },
    { name: "twitter:title", content: d.meta.homeTitle },
    { name: "twitter:description", content: d.meta.homeDescription },
    { name: "twitter:image", content: `${SITE_URL}/og.png` },
    ...buildHreflangLinks({ enPath: "/", ptPath: "/pt", activeLocale: locale }),
  ];
}

export default function Home() {
  const { dict, locale } = useI18n();
  const latestModified = getAllPosts()[0]?.date;
  useLocalizedMeta(dict.meta.homeTitle, dict.meta.homeDescription);

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(buildHomeGraph(locale, latestModified)),
        }}
      />
      <Nav />
      <main id="main" role="main" aria-label={dict.ui.mainContent} className="flex-1">
        <Hero />
        <Ventures />
        <Capabilities />
        <LatestInsights />
        <AcademyPreview />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
