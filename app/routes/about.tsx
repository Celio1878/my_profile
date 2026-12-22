import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  HelpCircle,
  Layers,
  Mail,
  Rocket,
  ShieldCheck,
  SquareArrowOutUpRight,
  Target,
  Terminal,
  Video,
} from "lucide-react";
import type { FC } from "react";
import { Link } from "react-router";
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
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { useLocalizedMeta } from "~/hooks/use-localized-meta";
import { useI18n, useLocalizedPath } from "~/i18n";
import { getAcademyTracks } from "~/lib/academy";
import { trackOutbound } from "~/lib/analytics";
import { getAllPosts } from "~/lib/blog";
import { getLocaleFromPathname, localizePath, toAbsoluteUrl } from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import { buildAboutGraph, buildRouteMeta, getAboutBreadcrumbs, safeJsonLd } from "~/lib/seo";
import { getAllVentures } from "~/lib/ventures";
import { formatNumber } from "~/utils/dates";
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

const THESIS_ICONS = [Cpu, ShieldCheck, Database, Layers] as const;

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
  const localizedPath = useLocalizedPath();
  const posts = getAllPosts();
  const latestModified = posts[0]?.date;
  const nativeCount = posts.filter((p) => p.source === "native").length;
  const venturesCount = getAllVentures().length;
  const tracksCount = getAcademyTracks().length;
  useLocalizedMeta(dict.meta.aboutTitle, dict.meta.aboutDescription);

  const stats = [
    {
      value: formatNumber(venturesCount, locale),
      label: dict.about.stats.liveProducts,
      sub: dict.about.stats.liveProductsSub,
    },
    {
      value: formatNumber(7, locale),
      label: dict.about.stats.openSourceRepos,
      sub: dict.about.stats.openSourceReposSub,
    },
    {
      value: formatNumber(posts.length, locale),
      label: dict.about.stats.technicalArticles,
      sub: dict.about.stats.technicalArticlesSub.replace(
        "{native}",
        formatNumber(nativeCount, locale),
      ),
    },
    {
      value: formatNumber(tracksCount, locale),
      label: dict.about.stats.academyTracks,
      sub: dict.about.stats.academyTracksSub,
    },
  ];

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

        {/* Founder Manifesto Hero */}
        <Reveal>
          <div className="mb-16 pb-12 border-b border-gray-200/80 dark:border-gray-800/80">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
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
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                  <Badge
                    variant="outline"
                    className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 font-mono text-[11px] font-semibold"
                  >
                    {dict.about.roleBadge}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                    <Terminal size={12} className="text-amber-500" aria-hidden="true" />
                    <span>{dict.about.identityHandles}</span>
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-4 text-balance">
                  {dict.about.heading}
                </h1>

                <div className="space-y-4 max-w-3xl text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                  {dict.about.missionParagraphs.map((paragraph, idx) => (
                    <p key={idx} className="text-pretty">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <Link
                    to={localizedPath("/ventures")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-primary text-white hover:bg-emerald-600 transition-colors shadow-sm shadow-emerald-500/20"
                  >
                    <Layers size={14} aria-hidden="true" />
                    <span>{dict.about.heroCtas.ventures}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                  <Link
                    to={localizedPath("/blog")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-semibold border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-slate-900/80 text-gray-800 dark:text-gray-200 hover:border-primary hover:text-primary transition-colors"
                  >
                    <BookOpen size={14} aria-hidden="true" />
                    <span>{dict.about.heroCtas.blog}</span>
                  </Link>
                  <Link
                    to={localizedPath("/academy")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-semibold border border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-slate-900/80 text-gray-800 dark:text-gray-200 hover:border-primary hover:text-primary transition-colors"
                  >
                    <Video size={14} aria-hidden="true" />
                    <span>{dict.about.heroCtas.academy}</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Dynamic Impact Snapshot Strip */}
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 rounded-xl border border-gray-200/80 dark:border-gray-800/80 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md"
                >
                  <p className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {stat.value}
                  </p>
                  <p className="text-xs font-bold text-gray-900 dark:text-white mt-0.5">
                    {stat.label}
                  </p>
                  <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Section 1: Core Architecture & Local-First Thesis */}
        <section className="mb-16" aria-labelledby="thesis-heading">
          <Reveal delay={60}>
            <div className="flex items-start gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                <Cpu size={18} aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {dict.about.thesisBadge}
                </p>
                <h2
                  id="thesis-heading"
                  className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
                >
                  {dict.about.thesisTitle}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 text-pretty">
                  {dict.about.thesisSubtitle}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {dict.about.thesisPillars.map((pillar, idx) => {
              const Icon = THESIS_ICONS[idx % THESIS_ICONS.length];
              return (
                <Reveal key={pillar.badge} delay={idx * 60 + 80}>
                  <Card className="h-full flex flex-col border border-gray-200/80 dark:border-gray-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md hover:border-primary/40 transition-colors shadow-sm">
                    <CardHeader className="pb-2 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-[11px] font-bold text-amber-600 dark:text-amber-400">
                          {pillar.badge}
                        </span>
                        <Icon size={16} className="text-primary shrink-0" aria-hidden="true" />
                      </div>
                      <CardTitle className="text-base font-bold text-gray-900 dark:text-white">
                        {pillar.title}
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed pt-1">
                        {pillar.desc}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex flex-wrap gap-1.5 font-mono">
                        {pillar.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="text-[11px] bg-slate-50/80 dark:bg-slate-950/60 border-gray-200/80 dark:border-gray-800 text-gray-700 dark:text-gray-300"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Section 2: What I'm Building Now (1 Umbrella Lead + 10 Individual Products in 5x2 Grid) */}
        <section className="mb-16" aria-labelledby="building-heading">
          <Reveal delay={80}>
            <div className="flex items-start gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                <Rocket size={18} aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="building-heading"
                  className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
                >
                  {dict.about.buildingTitle}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 text-pretty">
                  {dict.about.buildingSubtitle}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Umbrella Lead Card */}
          <Reveal delay={100} className="mb-4">
            <Card className="border border-emerald-500/35 bg-linear-to-br from-white/90 via-slate-50/80 to-emerald-500/5 dark:from-[#0d1520]/85 dark:via-[#0a0f18]/75 dark:to-emerald-950/15 backdrop-blur-md shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <Badge
                    variant="outline"
                    className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[11px] font-mono font-semibold"
                  >
                    {dict.about.aldeonLead.badge}
                  </Badge>
                </div>
                <CardTitle className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <Compass size={20} className="text-emerald-500" aria-hidden="true" />
                  <span>{dict.about.aldeonLead.title}</span>
                </CardTitle>
                <CardDescription className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed pt-1">
                  {dict.about.aldeonLead.summary}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 flex flex-wrap items-center gap-3">
                <Link
                  to={localizedPath("/ventures")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-primary text-white hover:bg-emerald-600 transition-colors"
                >
                  <span>{dict.about.aldeonLead.exploreVentures}</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
                <a
                  href="https://aldeon.app"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackOutbound("https://aldeon.app", "about_aldeon_lead")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-emerald-500 transition-colors"
                >
                  <span>{dict.about.aldeonLead.visitAldeon}</span>
                  <SquareArrowOutUpRight size={11} aria-hidden="true" />
                </a>
              </CardContent>
            </Card>
          </Reveal>

          {/* 10 Individual Products in Balanced 5x2 Grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {dict.about.buildingVentures.map((item, idx) => (
              <Reveal key={item.slug} delay={idx * 40 + 120}>
                <Card className="h-full flex flex-col border border-gray-200/80 dark:border-gray-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md hover:border-primary/40 transition-colors shadow-sm">
                  <CardHeader className="pb-2 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-mono text-xs font-bold">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[11px] font-mono bg-slate-50/80 dark:bg-slate-950/60 border-gray-200/80 dark:border-gray-800 text-gray-600 dark:text-gray-300"
                      >
                        {item.badge}
                      </Badge>
                    </div>
                    <CardTitle className="text-base font-bold text-gray-900 dark:text-white">
                      <Link
                        to={localizedPath(`/ventures/${item.slug}`)}
                        className="hover:text-primary transition-colors"
                      >
                        {item.name}
                      </Link>
                    </CardTitle>
                    <CardDescription className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed pt-1">
                      {item.summary}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Link
                      to={localizedPath(`/ventures/${item.slug}`)}
                      className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      <span>{dict.about.viewCaseStudy}</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Section 3: Operating Principles */}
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

        {/* Section 4: Entity Summary & Quick Answers (GEO / FAQPage) */}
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

        {/* Section 5: Connect & Collaborate Hub */}
        <section>
          <Reveal delay={160}>
            <div className="p-8 sm:p-10 rounded-2xl border border-gray-200/80 dark:border-gray-800/80 bg-linear-to-br from-white/90 via-slate-50/80 to-primary/5 dark:from-slate-900/90 dark:via-slate-950/80 dark:to-primary/10 backdrop-blur-md shadow-lg">
              <div className="max-w-2xl mb-6">
                <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-2">
                  {dict.about.socialsTitle}
                </h2>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
                  {dict.about.socialsText}
                </p>
              </div>

              <div className="mb-8">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3">
                  {dict.about.collaborateTitle}
                </p>
                <div className="grid gap-3 md:grid-cols-3">
                  {dict.about.collaborateItems.map((focus) => (
                    <div
                      key={focus.title}
                      className="p-4 rounded-xl border border-gray-200/80 dark:border-gray-800/80 bg-white/75 dark:bg-slate-900/75"
                    >
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                        {focus.title}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mt-1">
                        {focus.desc}
                      </p>
                    </div>
                  ))}
                </div>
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
