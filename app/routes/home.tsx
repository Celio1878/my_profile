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
import { getLocaleFromPathname, localizePath, toAbsoluteUrl } from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import { buildHomeGraph, buildRouteMeta, safeJsonLd } from "~/lib/seo";
import type { Route } from "./+types/home";

export function meta({ location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const d = dictionaries[locale];
  const canonicalUrl = toAbsoluteUrl(localizePath("/", locale));

  return buildRouteMeta({
    title: d.meta.homeTitle,
    description: d.meta.homeDescription,
    keywords: d.meta.homeKeywords,
    author: "Célio Vieira",
    canonicalUrl,
    enPath: "/",
    ptPath: "/pt",
    locale,
  });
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
