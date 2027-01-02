import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Compass,
  Copy,
  Film,
  Layers,
  Mic,
  PackageCheck,
  Paintbrush,
  Search,
  Share2,
  Sparkles,
  SquareArrowOutUpRight,
  Terminal,
} from "lucide-react";
import { useState, type FC } from "react";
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
import { copyText } from "~/lib/clipboard";
import { getLocaleFromPathname, localizePath, toAbsoluteUrl } from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import {
  buildRouteMeta,
  buildVenturesIndexGraph,
  getVenturesIndexBreadcrumbs,
  safeJsonLd,
} from "~/lib/seo";
import { getAllVentures, type VentureSpec } from "~/lib/ventures";
import type { Route } from "./+types/ventures-index";

export function meta({ location }: Route.MetaArgs) {
  const locale = getLocaleFromPathname(location.pathname);
  const d = dictionaries[locale];
  const canonicalUrl = toAbsoluteUrl(localizePath("/ventures", locale));

  return buildRouteMeta({
    title: d.meta.venturesTitle,
    description: d.meta.venturesDescription,
    keywords: d.meta.homeKeywords,
    author: "Célio Vieira",
    canonicalUrl,
    enPath: "/ventures",
    ptPath: "/pt/ventures",
    locale,
  });
}

const VentureIcon: FC<{ slug: VentureSpec["slug"] }> = ({ slug }) => {
  switch (slug) {
    case "speakon":
      return <Mic size={18} className="text-teal-500" aria-hidden="true" />;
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
    case "videon":
      return <Film size={18} className="text-rose-500" aria-hidden="true" />;
    default:
      return <Share2 size={18} className="text-emerald-500" aria-hidden="true" />;
  }
};

interface OpenSourceRepoItem {
  id: string;
  name: string;
  license: string;
  url: string;
  cloneCmd: string;
  summary: { en: string; "pt-BR": string };
}

const PUBLIC_REPOS: OpenSourceRepoItem[] = [
  {
    id: "speakon-services",
    name: "speakon-services",
    license: "Apache-2.0",
    url: "https://github.com/Celio1878/speakon-services",
    cloneCmd: "git clone https://github.com/Celio1878/speakon-services.git",
    summary: {
      en: "FastAPI + SQLite WAL (Alembic 0001–0006, 60 paths): 14-voice Kokoro-82M, Piper anti-poisoning, adaptive Story mode, /api/storage (150 MB LRU), Mandarin Studio.",
      "pt-BR":
        "FastAPI + SQLite WAL (Alembic 0001–0006, 60 rotas): Kokoro-82M (14 vozes), guarda Piper, modo História, /api/storage (LRU 150 MB) e Mandarim.",
    },
  },
  {
    id: "speakon-mobile",
    name: "speakon-mobile",
    license: "Apache-2.0",
    url: "https://github.com/Celio1878/speakon-mobile",
    cloneCmd: "git clone https://github.com/Celio1878/speakon-mobile.git",
    summary: {
      en: "Standalone Expo SDK 58 mobile voice tutor (llama.rn, whisper.rn, Sherpa-ONNX 8 neural voices, FSRS).",
      "pt-BR":
        "Tutor de voz mobile autônomo em Expo SDK 58 (llama.rn, whisper.rn, 8 vozes neurais Sherpa-ONNX, FSRS).",
    },
  },
  {
    id: "postshub-services",
    name: "postshub-services",
    license: "Apache-2.0",
    url: "https://github.com/Celio1878/postshub-services",
    cloneCmd: "git clone https://github.com/Celio1878/postshub-services.git",
    summary: {
      en: "Zero-cloud FastAPI + OS Keyring Fernet publishing studio (LinkedIn, X, Substack, Facebook, Instagram, Ollama, FLUX).",
      "pt-BR":
        "Estúdio zero-cloud FastAPI + OS Keyring Fernet para 5 redes (LinkedIn, X, Substack, Facebook, Instagram, Ollama, FLUX).",
    },
  },
  {
    id: "posts-mobile",
    name: "posts-mobile",
    license: "Apache-2.0",
    url: "https://github.com/Celio1878/posts-mobile",
    cloneCmd: "git clone https://github.com/Celio1878/posts-mobile.git",
    summary: {
      en: "Expo SDK 58 mobile publishing studio (llama.rn, SmolVLM2, Skia Cover Studio, BYO OAuth HTTPS bridge).",
      "pt-BR":
        "Estúdio mobile Expo SDK 58 (llama.rn, SmolVLM2, Skia Cover Studio, bridge HTTPS BYO OAuth).",
    },
  },
  {
    id: "swango-services",
    name: "swango-services",
    license: "Apache-2.0",
    url: "https://github.com/Celio1878/swango-services",
    cloneCmd: "git clone https://github.com/Celio1878/swango-services.git",
    summary: {
      en: "Zero-cloud FastAPI + dbt-duckdb (49 build nodes, 53 paths), Tax Reform apuracao-cbs v2 sync, R$ 20k DARF rebalancing, AES-256-GCM .swango.enc vault, RAG X-Ray & ML.",
      "pt-BR":
        "FastAPI zero-cloud + dbt-duckdb (49 nós, 53 rotas), sync apuracao-cbs v2 da Reforma Tributária, rebalanceamento DARF 20k, cofre AES-256-GCM e ML.",
    },
  },
  {
    id: "swango-mobile",
    name: "swango-mobile",
    license: "Apache-2.0",
    url: "https://github.com/Celio1878/swango-mobile",
    cloneCmd: "git clone https://github.com/Celio1878/swango-mobile.git",
    summary: {
      en: "Expo SDK 58 finance cockpit (GPU Skia charts, SQLite WAL, fflate XLSX/PDF parsers, 4 GGUF tiers, SmolVLM2).",
      "pt-BR":
        "Cockpit financeiro Expo SDK 58 (gráficos GPU Skia, SQLite WAL, parsers XLSX/PDF fflate, 4 tiers GGUF, SmolVLM2).",
    },
  },
  {
    id: "videon-services",
    name: "videon-services",
    license: "Apache-2.0",
    url: "https://github.com/Celio1878/videon-services",
    cloneCmd: "git clone https://github.com/Celio1878/videon-services.git",
    summary: {
      en: "FastAPI + SQLite WAL (Alembic 0001–0008, 60 paths, 105 pytest): 7-bay NLE, 7-lang dubbing, Workout Set Deck, Media Explorer, Thumbnails Studio & Cut Out Middle EDL.",
      "pt-BR":
        "FastAPI + SQLite WAL (Alembic 0001–0008, 60 rotas, 105 pytest): NLE 7 abas, dublagem 7 idiomas, Workout Set Deck, Explorer, Thumbnails e Cut Out Middle EDL.",
    },
  },
  {
    id: "cdk-factory",
    name: "cdk-factory",
    license: "MIT",
    url: "https://github.com/Celio1878/cdk-factory",
    cloneCmd: "git clone https://github.com/Celio1878/cdk-factory.git",
    summary: {
      en: "Published npm AWS CDK construct library for standardized serverless stacks and multi-environment deployment.",
      "pt-BR":
        "Biblioteca npm de constructs AWS CDK para stacks serverless padronizados e deploy multi-ambiente.",
    },
  },
  {
    id: "nodejs_appbuilder",
    name: "nodejs_appbuilder",
    license: "Open Source",
    url: "https://github.com/Celio1878/nodejs_appbuilder",
    cloneCmd: "git clone https://github.com/Celio1878/nodejs_appbuilder.git",
    summary: {
      en: "TypeScript Express REST API generator backing @celio1878/express-app-builder on npm.",
      "pt-BR":
        "Gerador de APIs REST Express em TypeScript que origina o pacote @celio1878/express-app-builder no npm.",
    },
  },
  {
    id: "my_profile",
    name: "my_profile",
    license: "MIT",
    url: "https://github.com/Celio1878/my_profile",
    cloneCmd: "git clone https://github.com/Celio1878/my_profile.git",
    summary: {
      en: "Source repository for celiovieira.com — React Router 8 SSR, bilingual EN/PT-BR SEO/GEO engine & Knowledge Hub.",
      "pt-BR":
        "Repositório-fonte do celiovieira.com — React Router 8 SSR, motor SEO/GEO bilíngue EN/PT-BR e Hub de Conhecimento.",
    },
  },
];

export default function VenturesIndexRoute() {
  const { dict, locale } = useI18n();
  const localizedPath = useLocalizedPath();
  const ventures = getAllVentures();
  const [copiedRepoId, setCopiedRepoId] = useState<string | null>(null);

  const handleCopyClone = async (id: string, cloneCmd: string) => {
    const ok = await copyText(cloneCmd);
    if (ok) {
      setCopiedRepoId(id);
      window.setTimeout(() => {
        setCopiedRepoId((prev) => (prev === id ? null : prev));
      }, 2000);
    }
  };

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
          {ventures.map((venture, idx) => {
            const githubRepos = venture.sameAs.filter((u) => u.startsWith("https://github.com/"));
            return (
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
                      <div className="flex flex-wrap items-center gap-3">
                        {githubRepos.map((repoUrl) => {
                          const isMobile = repoUrl.includes("mobile");
                          return (
                            <a
                              key={repoUrl}
                              href={repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => trackOutbound(repoUrl, "ventures_index_repo")}
                              className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                            >
                              <span>
                                {isMobile
                                  ? dict.venturesPage.mobileRepoShort
                                  : dict.venturesPage.servicesRepoShort}
                              </span>
                              <SquareArrowOutUpRight size={10} aria-hidden="true" />
                            </a>
                          );
                        })}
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
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>

        {/* Open-Source Repositories & Clone Quickstarts */}
        <section
          id="open-source"
          className="mt-16 pt-12 border-t border-slate-200/80 dark:border-[#212836]"
        >
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                  <Code2 size={14} aria-hidden="true" />
                  <span>Apache-2.0 · MIT</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {dict.venturesPage.openSourceTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
                  {dict.venturesPage.openSourceSubtitle}
                </p>
              </div>
              <a
                href="https://aldeon.app/open-source"
                target="_blank"
                rel="noreferrer"
                onClick={() => trackOutbound("https://aldeon.app/open-source", "ventures_index_os")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:border-emerald-500 shrink-0 transition-colors"
              >
                <span>{dict.venturesPage.openSourceHubLink}</span>
                <SquareArrowOutUpRight size={12} aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PUBLIC_REPOS.map((repo) => {
              const isCopied = copiedRepoId === repo.id;
              return (
                <Card
                  key={repo.id}
                  className="border border-slate-200/90 dark:border-[#212836] bg-white/75 dark:bg-[#0f141c]/75 flex flex-col justify-between"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackOutbound(repo.url, "ventures_open_source_grid")}
                        className="font-mono text-sm font-bold text-slate-900 dark:text-white hover:text-primary inline-flex items-center gap-1.5"
                      >
                        <span>{repo.name}</span>
                        <SquareArrowOutUpRight size={11} aria-hidden="true" />
                      </a>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {repo.license}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                      {repo.summary[locale]}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyClone(repo.id, repo.cloneCmd)}
                      className="w-full inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-[#212836] bg-slate-50/80 dark:bg-[#090d14] text-[11px] font-mono text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition-colors cursor-pointer"
                    >
                      <span className="truncate">{repo.cloneCmd}</span>
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                        {isCopied ? (
                          <>
                            <Check size={12} aria-hidden="true" />
                            <span>{dict.venturesPage.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} aria-hidden="true" />
                            <span>{dict.venturesPage.copyClone}</span>
                          </>
                        )}
                      </span>
                    </button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
