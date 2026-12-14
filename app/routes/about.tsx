import {
  CheckCircle2,
  Compass,
  HelpCircle,
  Mail,
  Rocket,
  SquareArrowOutUpRight,
  Target,
} from "lucide-react";
import type { FC } from "react";
import {
  GitHubIcon,
  LinkedInIcon,
  MediumIcon,
  SubstackIcon,
  TwitchIcon,
  XIcon,
  YouTubeIcon,
  type BrandIconProps,
} from "~/components/brand-icons";
import { Breadcrumbs } from "~/components/breadcrumbs";
import { Nav } from "~/components/nav";
import { Reveal } from "~/components/reveal";
import { Footer } from "~/components/sections/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { useLocalizedMeta } from "~/hooks/use-localized-meta";
import { useI18n } from "~/i18n";
import { trackOutbound } from "~/lib/analytics";
import { getAllPosts } from "~/lib/blog";
import { getLocaleFromPathname, localizePath, toAbsoluteUrl } from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import { buildAboutGraph, buildRouteMeta, getAboutBreadcrumbs, safeJsonLd } from "~/lib/seo";
import type { Route } from "./+types/about";

export function meta({ location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const d = dictionaries[locale];
  const canonicalUrl = toAbsoluteUrl(localizePath("/about", locale));

  return buildRouteMeta({
    title: d.meta.aboutTitle,
    description: d.meta.aboutDescription,
    keywords: d.meta.homeKeywords,
    author: "Célio Vieira",
    type: "profile",
    canonicalUrl,
    enPath: "/about",
    ptPath: "/pt/about",
    locale,
    extra: [
      { property: "profile:first_name", content: "Célio" },
      { property: "profile:last_name", content: "Vieira" },
      { property: "profile:username", content: "celiovieira" },
    ],
  });
}

const AldeonCompassIcon: FC<BrandIconProps> = ({ size = 16, className }) => (
  <Compass size={size} className={className} aria-hidden="true" />
);

interface SocialChannel {
  key: string;
  href: string;
  label: string;
  icon: FC<BrandIconProps>;
  iconClass: string;
  hoverClass: string;
  trackTarget: string;
}

export default function AboutRoute() {
  const { dict, locale } = useI18n();
  const latestModified = getAllPosts()[0]?.date;
  useLocalizedMeta(dict.meta.aboutTitle, dict.meta.aboutDescription);

  const socials: SocialChannel[] = [
    {
      key: "x",
      href: "https://x.com/celio1878",
      label: dict.contact.xTwitter,
      icon: XIcon,
      iconClass: "text-gray-500 group-hover:text-primary",
      hoverClass: "hover:border-primary hover:text-primary",
      trackTarget: "x_profile",
    },
    {
      key: "substack",
      href: "https://substack.com/@celio1878",
      label: dict.contact.substack,
      icon: SubstackIcon,
      iconClass: "text-amber-500",
      hoverClass: "hover:border-amber-500 hover:text-amber-500",
      trackTarget: "substack_profile",
    },
    {
      key: "linkedin",
      href: "https://www.linkedin.com/in/celio-vieira",
      label: dict.contact.linkedIn,
      icon: LinkedInIcon,
      iconClass: "text-sky-500",
      hoverClass: "hover:border-sky-500 hover:text-sky-500",
      trackTarget: "linkedin_profile",
    },
    {
      key: "github",
      href: "https://github.com/Celio1878",
      label: dict.contact.gitHub,
      icon: GitHubIcon,
      iconClass: "text-slate-800 dark:text-slate-200 group-hover:text-primary",
      hoverClass: "hover:border-primary hover:text-primary",
      trackTarget: "github_profile",
    },
    {
      key: "youtube",
      href: "https://www.youtube.com/@celio_vieira",
      label: dict.contact.youTube,
      icon: YouTubeIcon,
      iconClass: "text-red-500",
      hoverClass: "hover:border-red-500 hover:text-red-500",
      trackTarget: "youtube_channel",
    },
    {
      key: "twitch",
      href: "https://www.twitch.tv/celio1878",
      label: dict.contact.twitch,
      icon: TwitchIcon,
      iconClass: "text-purple-500",
      hoverClass: "hover:border-purple-500 hover:text-purple-500",
      trackTarget: "twitch_profile",
    },
    {
      key: "medium",
      href: "https://medium.com/@celio.vieira1878",
      label: dict.contact.medium,
      icon: MediumIcon,
      iconClass: "text-slate-800 dark:text-slate-200 group-hover:text-primary",
      hoverClass: "hover:border-primary hover:text-primary",
      trackTarget: "medium_profile",
    },
    {
      key: "aldeon",
      href: "https://aldeon.app/celio-vieira",
      label: dict.about.aldeonProfileLabel,
      icon: AldeonCompassIcon,
      iconClass: "text-emerald-500",
      hoverClass: "hover:border-emerald-500 hover:text-emerald-500",
      trackTarget: "aldeon_founder_profile",
    },
  ];

  const socialCardClass =
    "flex items-center justify-between p-3.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-slate-900/80 transition-all text-sm font-semibold shadow-sm group";

  return (
    <div className="min-h-screen flex flex-col pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(buildAboutGraph(locale, dict.about.faqItems, latestModified)),
        }}
      />
      <Nav />

      <main className="flex-1 container mx-auto px-4 sm:px-6 max-w-5xl py-12" id="main">
        <Breadcrumbs items={getAboutBreadcrumbs(locale)} className="mb-8" />

        {/* Header Hero */}
        <Reveal>
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-16 pb-12 border-b border-gray-200/80 dark:border-gray-800/80">
            <div className="relative group shrink-0 md:pt-2">
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border-2 border-primary/40 shadow-xl transition-all duration-300 group-hover:scale-[1.02] group-hover:border-primary">
                <img
                  src="/me.jpeg"
                  alt="Célio Vieira"
                  width={176}
                  height={176}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="text-center md:text-left flex-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-3 text-balance">
                {dict.about.heading}
              </h1>

              <div className="space-y-4 max-w-3xl text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                {dict.about.missionParagraphs.map((paragraph, idx) => (
                  <p key={idx} className="text-pretty">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Section 1: What I'm Building Now */}
        <section className="mb-16">
          <Reveal delay={80}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Rocket size={18} aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {dict.about.buildingTitle}
              </h2>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dict.about.buildingList.map((item, idx) => (
              <Reveal key={idx} delay={idx * 80 + 100}>
                <Card className="h-full border border-gray-200/80 dark:border-gray-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md hover:border-primary/40 transition-colors shadow-sm">
                  <CardHeader className="pb-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-2 font-mono text-xs font-bold">
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                      {item}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Section 2: Operating Principles */}
        <section className="mb-16">
          <Reveal delay={120}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Target size={18} aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {dict.about.principlesTitle}
              </h2>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2">
            {dict.about.principles.map((principle, idx) => (
              <Reveal key={idx} delay={idx * 70 + 140}>
                <Card className="h-full border border-gray-200/80 dark:border-gray-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md hover:border-primary/40 transition-colors shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900 dark:text-white">
                      <CheckCircle2
                        size={16}
                        className="text-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span>{principle.title}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {principle.desc}
                    </CardDescription>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Section 3: Entity Summary & Quick Answers (GEO / FAQPage) */}
        <section className="mb-16" aria-labelledby="entity-faq-heading">
          <Reveal delay={140}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                  <HelpCircle size={18} aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {dict.about.faqBadge}
                  </p>
                  <h2
                    id="entity-faq-heading"
                    className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
                  >
                    {dict.about.faqTitle}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 text-pretty">
                    {dict.about.faqSubtitle}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <dl className="grid gap-4 sm:grid-cols-2">
            {dict.about.faqItems.map((item, idx) => (
              <Reveal key={idx} delay={idx * 60 + 160}>
                <Card className="h-full border border-gray-200/80 dark:border-gray-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md hover:border-primary/40 transition-colors shadow-sm">
                  <CardHeader className="pb-2">
                    <dt className="text-base font-bold text-gray-900 dark:text-white leading-snug text-balance">
                      {item.question}
                    </dt>
                  </CardHeader>
                  <CardContent>
                    <dd className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed text-pretty">
                      {item.answer}
                    </dd>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </dl>
        </section>

        {/* Section 4: Connect & Social Channels */}
        <section>
          <Reveal delay={160}>
            <div className="p-8 sm:p-10 rounded-2xl border border-gray-200/80 dark:border-gray-800/80 bg-linear-to-br from-white/90 via-slate-50/80 to-primary/5 dark:from-slate-900/90 dark:via-slate-950/80 dark:to-primary/10 backdrop-blur-md shadow-lg">
              <div className="max-w-2xl mb-8">
                <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-2">
                  {dict.about.socialsTitle}
                </h2>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  {dict.about.socialsText}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <a
                  href={`mailto:${dict.contact.emailAddress}`}
                  className={`${socialCardClass} hover:border-primary hover:text-primary`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Mail size={18} className="text-primary shrink-0" aria-hidden="true" />
                    <span className="truncate">{dict.contact.emailAddress}</span>
                  </div>
                </a>

                {socials.map((channel) => {
                  const Icon = channel.icon;
                  return (
                    <a
                      key={channel.key}
                      href={channel.href}
                      target="_blank"
                      rel="me noreferrer"
                      onClick={() => trackOutbound(channel.trackTarget, "about_socials")}
                      className={`${socialCardClass} ${channel.hoverClass}`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon size={16} className={`${channel.iconClass} shrink-0`} />
                        <span className="truncate">{channel.label}</span>
                      </div>
                      <SquareArrowOutUpRight
                        size={14}
                        className="shrink-0 text-gray-400 group-hover:text-current"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>

              <div className="mt-6 pt-5 border-t border-gray-200/80 dark:border-gray-800/80 flex flex-wrap items-center gap-4 text-xs font-mono text-muted-foreground">
                <a
                  href="https://aldeon.app/open-source"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackOutbound("https://aldeon.app/open-source", "about_open_source")
                  }
                  className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
                >
                  <span>{dict.ecosystem.openSourceHubCta}</span>
                  <SquareArrowOutUpRight size={12} aria-hidden="true" />
                </a>
                <a
                  href="https://github.com/Celio1878/my_profile"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackOutbound("https://github.com/Celio1878/my_profile", "about_site_source")
                  }
                  className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                >
                  <span>{dict.footer.siteSource}</span>
                  <SquareArrowOutUpRight size={12} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
