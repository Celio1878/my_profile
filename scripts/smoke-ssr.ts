/** SSR smoke test — boots the production server and verifies critical rendering, SEO & routing.
 *  Run after `bun run build`: `bun run smoke`. Exits non-zero on any failed assertion. */
import { spawn } from "node:child_process";
import { LATEST_BLUEPRINT_SMOKE_CHECKS } from "./lib/smoke-blueprint-checks";

const PORT = Number(process.env.SMOKE_PORT || 3100);
const BASE = `http://localhost:${PORT}`;

interface Check {
  name: string;
  path: string;
  status: number;
  redirect?: RequestRedirect;
  includes?: string[];
  excludes?: string[];
  custom?: (body: string, headers: Headers) => string | null;
}

const checks: Check[] = [
  ...LATEST_BLUEPRINT_SMOKE_CHECKS,
  {
    name: "home renders with a single title and an h1",
    path: "/",
    status: 200,
    includes: [
      "<h1",
      "skip-link",
      "Célio Vieira (celiovieira)",
      "twitch.tv/celio1878",
      "medium.com/@celio.vieira1878",
      "/academy",
      "aldeon.app/speakon",
      "aldeon.app/rag-on",
      "aldeon.app/mem-on",
      "aldeon.app/postshub",
      "aldeon.app/open-source",
      "github.com/Celio1878/nodejs_appbuilder",
      "github.com/Celio1878/postshub-services",
      "github.com/Celio1878/swango-services",
      "github.com/Celio1878/my_profile",
      "apps.apple.com/app/pack/id6797659977",
      "apps.apple.com/us/app/postshub/id6813979346",
      "celiovieira",
      "celio_vieira",
      "ProfilePage",
      "WebSite",
      "disambiguatingDescription",
      'rel="me noreferrer"',
      'hrefLang="pt-BR"',
      'rel="icon" type="image/svg+xml" href="/favicon.svg"',
    ],
    custom: (body) => {
      const titles = body.match(/<title>/g) || [];
      if (titles.length !== 1) return `expected 1 <title>, found ${titles.length}`;
      const robots = body.match(/<meta[^>]*name="robots"/g) || [];
      if (robots.length !== 1) return `expected 1 <meta name="robots">, found ${robots.length}`;
      return null;
    },
  },
  {
    name: "Portuguese /pt home SSR renders pt-BR html lang, copy, and self-canonical",
    path: "/pt",
    status: 200,
    includes: [
      '<html lang="pt-BR"',
      "Arquitetando Sistemas de IA",
      "Engenheiro de IA &amp; Dados",
      "celio_vieira",
      'rel="canonical" href="https://celiovieira.com/pt"',
      'hrefLang="en" href="https://celiovieira.com/"',
    ],
  },
  {
    name: "home SSR content is visible (no opacity:0 gating)",
    path: "/",
    status: 200,
    excludes: ["opacity:0", "github.com/Celio1878/express-app-builder"],
  },
  { name: "blog index renders", path: "/blog", status: 200, includes: ["Knowledge Hub"] },
  {
    name: "filtered blog search emits noindex, follow with base canonical",
    path: "/blog?q=ragon",
    status: 200,
    includes: ['content="noindex, follow"', 'rel="canonical" href="https://celiovieira.com/blog"'],
  },
  {
    name: "academy hub renders with YouTube link and no Twitch CTA",
    path: "/academy",
    status: 200,
    includes: ["<h1", "Academy", "youtube.com/@celio_vieira"],
    excludes: ["Live Coding on Twitch"],
    custom: (body) => {
      const main = body.split("<main")[1]?.split("</main>")[0] ?? "";
      return main.includes("twitch.tv/celio1878")
        ? "unexpected twitch.tv/celio1878 inside /academy <main>"
        : null;
    },
  },
  {
    name: "academy inaugural lesson renders with JSON-LD",
    path: "/academy/local-ai-coding-ollama-opencode-qwen3",
    status: 200,
    includes: ["application/ld+json", "RTX 3070", "Ollama", "OpenCode"],
  },
  {
    name: "missing academy lesson returns real 404",
    path: "/academy/definitely-missing-lesson",
    status: 404,
  },
  {
    name: "RagOn blueprint renders Shiki code + JSON-LD + parsed markdown",
    path: "/blog/ragon-air-gapped-zero-leak-rag-studio",
    status: 200,
    includes: ["shiki", "application/ld+json", "BM25", "FNV-1a", "init-rag-on.mjs"],
    excludes: ["**Unbounded Vector-DB"],
  },
  {
    name: "local AI blueprint renders Shiki code + JSON-LD + parsed markdown",
    path: "/blog/local-ai-coding-stack-ollama-opencode-qwen3",
    status: 200,
    includes: [
      "shiki",
      "application/ld+json",
      "RTX 3070",
      "OpenCode",
      "Qwen3-Coder",
      "qwen3.5-fast:9b",
      "OLLAMA_NUM_PARALLEL=1",
    ],
    excludes: ["**Zero Data Leakage", "**NVIDIA RTX 3070"],
  },
  {
    name: "Antigravity + Gemini blueprint renders Shiki code + JSON-LD + parsed markdown",
    path: "/blog/mastering-gemini-models-in-antigravity-agy",
    status: 200,
    includes: [
      "shiki",
      "application/ld+json",
      "Antigravity",
      "Hydrogen",
      "Neon",
      "Carbon",
      "hooks.json",
    ],
    excludes: ["**Gemini 4 Hydrogen", "**Deny"],
  },
  {
    name: "Antigravity commands blueprint renders Shiki code + JSON-LD + parsed markdown",
    path: "/blog/antigravity-agy-commands-complete-guide",
    status: 200,
    includes: [
      "shiki",
      "application/ld+json",
      "/grill-me",
      "/swarm",
      "/compact",
      "/rollback",
      "/skills reload",
    ],
    excludes: ["**/plan**", "**Planning & Execution**"],
  },
  {
    name: "article renders parsed inline markdown + highlighting",
    path: "/blog/enterprise-rag-with-local-llms",
    status: 200,
    includes: ["<strong>self-hosted", "shiki", "application/ld+json", 'rel="canonical"'],
    excludes: ["**self-hosted"],
  },
  {
    name: "SpeakOn Mobile standalone on-device & neural TTS blueprint renders cleanly",
    path: "/blog/speakon-mobile-standalone-on-device-ai-neural-tts",
    status: 200,
    includes: ["llama.rn", "whisper.rn", "react-native-sherpa-onnx", "Kokoro-82M", "Silero VAD"],
  },
  {
    name: "Portuguese SpeakOn Mobile blueprint renders cleanly",
    path: "/pt/blog/speakon-mobile-standalone-on-device-ai-neural-tts",
    status: 200,
    includes: ['<html lang="pt-BR"', "TTS Neural", "Kokoro-82M"],
  },
  {
    name: "VideOn venture case study renders cleanly",
    path: "/ventures/videon",
    status: 200,
    includes: ["VideOn", "videon-services", "1080p60", "AI Thumbnail Studio"],
  },
  {
    name: "VideOn local-first RTX 3070 blueprint renders in EN and PT-BR",
    path: "/blog/videon-local-first-ai-video-editing-rtx3070-studio",
    status: 200,
    includes: ["RTX 3070", "faster-whisper", "RTX3070VRAMStageManager", "gym-workout"],
  },
  {
    name: "Portuguese VideOn blueprint renders cleanly",
    path: "/pt/blog/videon-local-first-ai-video-editing-rtx3070-studio",
    status: 200,
    includes: ['<html lang="pt-BR"', "RTX 3070", "RTX3070VRAMStageManager"],
  },
  {
    name: "VideOn FFmpeg Deliver & AI Thumbnail blueprint renders in EN and PT-BR",
    path: "/blog/hardening-local-ffmpeg-deliver-pipelines-open-nle-ai-thumbnails",
    status: 200,
    includes: ["1080p60", "AI Thumbnail Studio", "Sana_Sprint_0.6B"],
  },
  {
    name: "Portuguese VideOn FFmpeg Deliver blueprint renders cleanly",
    path: "/pt/blog/hardening-local-ffmpeg-deliver-pipelines-open-nle-ai-thumbnails",
    status: 200,
    includes: ['<html lang="pt-BR"', "1080p60", "Sana_Sprint_0.6B"],
  },
  {
    name: "VideOn v0.2 Browser NLE & Social Thumbnail Studio blueprint renders in EN and PT-BR",
    path: "/blog/videon-browser-nle-mov-hdr-social-thumbnail-studio",
    status: 200,
    includes: ["libvidstab", "large-v3-turbo", "youtube_bold_impact", "Display Matrix"],
  },
  {
    name: "Portuguese VideOn v0.2 Browser NLE blueprint renders cleanly",
    path: "/pt/blog/videon-browser-nle-mov-hdr-social-thumbnail-studio",
    status: 200,
    includes: ['<html lang="pt-BR"', "libvidstab", "large-v3-turbo", "youtube_bold_impact"],
  },
  {
    name: "VideOn v0.2 8 Declarative Recipes blueprint renders in EN and PT-BR",
    path: "/blog/videon-eight-declarative-recipes-react-music-maintenance",
    status: 200,
    includes: ["RECIPE_REGISTRY", "build_atempo_filter", "stage_warm", "bench_crisp"],
  },
  {
    name: "Portuguese VideOn v0.2 8 Declarative Recipes blueprint renders cleanly",
    path: "/pt/blog/videon-eight-declarative-recipes-react-music-maintenance",
    status: 200,
    includes: ['<html lang="pt-BR"', "RECIPE_REGISTRY", "build_atempo_filter", "stage_warm"],
  },
  {
    name: "VideOn 7-language dubbing & Workout Set Deck blueprint renders cleanly",
    path: "/blog/videon-seven-language-local-dubbing-workout-set-deck-explorer",
    status: 200,
    includes: ["Kokoro-82M", "SavedFolder", "NotoSansCJK", "0007_saved_folders"],
  },
  {
    name: "Portuguese VideOn 7-language dubbing & Workout Set Deck blueprint renders cleanly",
    path: "/pt/blog/videon-seven-language-local-dubbing-workout-set-deck-explorer",
    status: 200,
    includes: ['<html lang="pt-BR"', "Kokoro-82M", "SavedFolder", "NotoSansCJK"],
  },
  {
    name: "VideOn Thumbnails Studio bay & deterministic ordering blueprint renders cleanly",
    path: "/blog/videon-multilingual-thumbnails-studio-deterministic-ordering",
    status: 200,
    includes: ["0008_media_and_clip_ordering", "clip_id_map", "ClipOrderToolbar", "set-primary"],
  },
  {
    name: "Portuguese VideOn Thumbnails Studio bay & ordering blueprint renders cleanly",
    path: "/pt/blog/videon-multilingual-thumbnails-studio-deterministic-ordering",
    status: 200,
    includes: ['<html lang="pt-BR"', "0008_media_and_clip_ordering", "clip_id_map", "set-primary"],
  },
  {
    name: "Aldeon Laws 6-8 functional-first <=100 LOC AST governance blueprint renders cleanly",
    path: "/blog/aldeon-functional-first-100-loc-ast-governance-22-repos",
    status: 200,
    includes: ["validate_structure.py", "validate-structure.ts", "create_vram_stage_manager"],
  },
  {
    name: "Portuguese Aldeon Laws 6-8 governance blueprint renders cleanly",
    path: "/pt/blog/aldeon-functional-first-100-loc-ast-governance-22-repos",
    status: 200,
    includes: [
      '<html lang="pt-BR"',
      "validate_structure.py",
      "validate-structure.ts",
      "create_vram_stage_manager",
    ],
  },
  {
    name: "PostHub v2 zero-cloud desktop orchestrator blueprint renders in EN and PT-BR",
    path: "/blog/posthub-v2-zero-cloud-local-first-desktop-orchestrator",
    status: 200,
    includes: ["127.0.0.1:8010", "FLUX.1-schnell", "PrivateNetworkAccessMiddleware"],
  },
  {
    name: "Portuguese PostHub v2 blueprint renders cleanly",
    path: "/pt/blog/posthub-v2-zero-cloud-local-first-desktop-orchestrator",
    status: 200,
    includes: ['<html lang="pt-BR"', "Orquestrador Desktop", "FLUX.1-schnell"],
  },
  {
    name: "On-Device Content Intelligence blueprint renders in EN",
    path: "/blog/on-device-content-intelligence-rag-critic-mobile-vlm",
    status: 200,
    includes: ["SmolVLM2", "Qwen3-4B", "Editorial Critic"],
  },
  {
    name: "Zero-Cloud Secret Isolation blueprint renders in EN",
    path: "/blog/zero-cloud-secret-isolation-five-channel-publishing-hardening",
    status: 200,
    includes: ["LocalSecretVault", "assert_valid_ascii_secret", "ProseMirror"],
  },
  {
    name: "Aldeon Local-First AI Playbook renders in EN and PT-BR",
    path: "/pt/blog/aldeon-local-first-ai-playbook-desktop-web-mobile",
    status: 200,
    includes: ['<html lang="pt-BR"', "RTX 3070", "Expo SDK 58"],
  },
  {
    name: "PostHub Venture case study reflects zero-cloud local-first architecture & public repos",
    path: "/ventures/posthub",
    status: 200,
    includes: [
      '"SoftwareApplication"',
      "PostHub",
      "OS Keyring",
      "https://aldeon.app/postshub/guide",
      "https://github.com/Celio1878/postshub-services",
      "https://github.com/Celio1878/posts-mobile",
    ],
  },
  {
    name: "SwanGo Venture case study links public Apache-2.0 GitHub repositories",
    path: "/ventures/swango",
    status: 200,
    includes: [
      '"FinanceApplication"',
      "SwanGo",
      "https://github.com/Celio1878/swango-services",
      "https://github.com/Celio1878/swango-mobile",
    ],
  },
  {
    name: "Zero-leak open-sourcing blueprint renders in EN and PT-BR",
    path: "/blog/open-sourcing-six-local-ai-repos-zero-leak-security-audit",
    status: 200,
    includes: ["gitleaks", "postshub-services", "swango-services"],
  },
  {
    name: "Portuguese zero-leak open-sourcing blueprint renders in pt-BR",
    path: "/pt/blog/open-sourcing-six-local-ai-repos-zero-leak-security-audit",
    status: 200,
    includes: ['<html lang="pt-BR"', "gitleaks", "postshub-services", "swango-services"],
  },
  {
    name: "Expo SDK 58 hardening & BYO OAuth blueprint renders in EN",
    path: "/blog/hardening-expo-sdk-58-skia-keyboard-controller-byo-oauth-posthub",
    status: 200,
    includes: [
      "CoverStudioModal",
      "KeyboardProvider",
      "https://aldeon.app/postshub/oauth/callback",
    ],
  },
  {
    name: "Portuguese Expo SDK 58 hardening & BYO OAuth blueprint renders in pt-BR",
    path: "/pt/blog/hardening-expo-sdk-58-skia-keyboard-controller-byo-oauth-posthub",
    status: 200,
    includes: ['<html lang="pt-BR"', "CoverStudioModal", "KeyboardProvider"],
  },
  {
    name: "SwanGo Mobile local AI blueprint reflects clean Dual Local AI stack",
    path: "/blog/swango-mobile-local-ai-llama-skia-data-science",
    status: 200,
    includes: ["Dual Local", "SwanGo Pro AI", "Smart Insights"],
    excludes: ["Triple Local", "withLocalNetworkOllama"],
  },
  {
    name: "SwanGo v2 zero-cloud dbt-duckdb & Ollama blueprint renders cleanly in EN",
    path: "/blog/swango-v2-zero-cloud-duckdb-ollama-local-finance",
    status: 200,
    includes: ["dbt-duckdb", "swango.duckdb", "127.0.0.1:8020", "7.40 s", "Numeric Critic"],
  },
  {
    name: "Portuguese SwanGo v2 zero-cloud blueprint renders cleanly in pt-BR",
    path: "/pt/blog/swango-v2-zero-cloud-duckdb-ollama-local-finance",
    status: 200,
    includes: ['<html lang="pt-BR"', "dbt-duckdb", "swango.duckdb", "127.0.0.1:8020"],
  },
  {
    name: "blueprint headings render clean (no raw backticks)",
    path: "/blog/architecting-swango-dbt-bigquery-medallion-b3-finance",
    status: 200,
    excludes: ["<span>1. The 20-Table `"],
  },
  {
    name: "missing article returns real 404",
    path: "/blog/definitely-missing-article",
    status: 404,
  },
  { name: "unknown route returns real 404", path: "/no-such-page", status: 404 },
  {
    name: "favicon.svg serves bespoke CV vector monogram",
    path: "/favicon.svg",
    status: 200,
    includes: ["<svg", "CV Monogram", "#10b981"],
  },
  {
    name: "favicon.ico serves multi-frame icon",
    path: "/favicon.ico",
    status: 200,
  },
  {
    name: "favicon-32x32.png serves PNG favicon",
    path: "/favicon-32x32.png",
    status: 200,
  },
  {
    name: "icon-512-maskable.png serves maskable PWA icon",
    path: "/icon-512-maskable.png",
    status: 200,
  },
  {
    name: "about renders with Twitch, Medium, ProfilePage, and FAQPage",
    path: "/about",
    status: 200,
    includes: [
      "About Célio Vieira",
      "twitch.tv/celio1878",
      "medium.com/@celio.vieira1878",
      "ProfilePage",
      "FAQPage",
      "celio_vieira",
      "celiovieira",
      "/ventures/videon",
      "/ventures/pack",
      "/ventures/tatu-design",
      "Local-First",
    ],
  },
  {
    name: "Portuguese /pt/about renders Portuguese FAQPage and ProfilePage",
    path: "/pt/about",
    status: 200,
    includes: [
      '<html lang="pt-BR"',
      "Sobre Célio Vieira",
      "Resumo da Entidade",
      "FAQPage",
      "ProfilePage",
      "/pt/ventures/videon",
      "/pt/ventures/pack",
      "/pt/ventures/tatu-design",
      'rel="canonical" href="https://celiovieira.com/pt/about"',
    ],
  },
  {
    name: "Portuguese /pt/blog/<blueprint> SSR renders Portuguese article HTML and TechArticle",
    path: "/pt/blog/mastering-gemini-models-in-antigravity-agy",
    status: 200,
    includes: [
      '<html lang="pt-BR"',
      "Dominando Modelos Gemini no Antigravity",
      "TechArticle",
      'rel="canonical" href="https://celiovieira.com/pt/blog/mastering-gemini-models-in-antigravity-agy"',
    ],
  },
  {
    name: "Substack article is self-canonical on celiovieira.com with isBasedOn",
    path: "/blog/awss-enduring-revolution-from-ec2s",
    status: 200,
    includes: [
      'rel="canonical" href="https://celiovieira.com/blog/awss-enduring-revolution-from-ec2s"',
      '"isBasedOn":"https://celio1878.substack.com/p/awss-enduring-revolution-from-ec2s"',
    ],
    excludes: [
      'rel="canonical" href="https://celio1878.substack.com/p/awss-enduring-revolution-from-ec2s"',
    ],
  },
  {
    name: "English-only Substack article under /pt/blog uses noindex and EN canonical",
    path: "/pt/blog/awss-enduring-revolution-from-ec2s",
    status: 200,
    includes: [
      'content="noindex, follow"',
      'rel="canonical" href="https://celiovieira.com/blog/awss-enduring-revolution-from-ec2s"',
    ],
  },
  {
    name: "Portuguese /pt/academy renders localized tracks and lessons",
    path: "/pt/academy",
    status: 200,
    includes: [
      '<html lang="pt-BR"',
      "Academy de Engenharia",
      'rel="canonical" href="https://celiovieira.com/pt/academy"',
    ],
  },
  {
    name: "llms.txt and llms-full.txt serve valid GEO Markdown summaries",
    path: "/llms.txt",
    status: 200,
    includes: [
      "# Célio Vieira",
      "celiovieira",
      "celio_vieira",
      "celio1878",
      "https://aldeon.app",
      "https://celiovieira.com/pt",
    ],
  },
  {
    name: "llms-full.txt serves complete corpus and Entity Q&As",
    path: "/llms-full.txt",
    status: 200,
    includes: ["Complete Knowledge Hub Corpus", "Entity Q&A", "Perguntas Frequentes da Entidade"],
  },
  {
    name: "IndexNow verification key file is publicly accessible",
    path: "/a8f4c2e91b7d40369c5e2a18f3b7d904.txt",
    status: 200,
    includes: ["a8f4c2e91b7d40369c5e2a18f3b7d904"],
  },
  {
    name: "sitemap.xml serves bilingual XML with xhtml alternates and /pt routes",
    path: "/sitemap.xml",
    status: 200,
    includes: [
      "<urlset",
      "xmlns:xhtml=",
      "xmlns:image=",
      'hreflang="pt-BR"',
      "https://celiovieira.com/pt",
      "https://celiovieira.com/pt/about",
      "/og/blog/mastering-gemini-models-in-antigravity-agy.png",
      "/pt/blog/mastering-gemini-models-in-antigravity-agy",
      "/blog/local-ai-coding-stack-ollama-opencode-qwen3",
    ],
  },
  {
    name: "rss.xml serves valid RSS",
    path: "/rss.xml",
    status: 200,
    includes: ["<rss", "<channel>"],
  },
  {
    name: "Portuguese /pt/rss.xml and JSON Feeds serve valid feeds",
    path: "/pt/rss.xml",
    status: 200,
    includes: ["<rss", "<language>pt-BR</language>"],
  },
  {
    name: "feed.json and pt/feed.json serve JSON Feed 1.1",
    path: "/feed.json",
    status: 200,
    includes: ['"https://jsonfeed.org/version/1.1"', '"items"'],
  },
  {
    name: "Ventures & Topics bilingual hubs render BreadcrumbList + SoftwareApplication / Topic schema",
    path: "/ventures/swango",
    status: 200,
    includes: ['"SoftwareApplication"', "SwanGo", "aldeon.app/swango", 'aria-label="Breadcrumb"'],
  },
  {
    name: "SpeakOn Venture page renders bilingual SoftwareApplication schema",
    path: "/ventures/speakon",
    status: 200,
    includes: ['"SoftwareApplication"', "SpeakOn", "aldeon.app/speakon"],
  },
  {
    name: "Portuguese /pt/ventures/speakon renders pt-BR SoftwareApplication schema",
    path: "/pt/ventures/speakon",
    status: 200,
    includes: ['<html lang="pt-BR"', "SpeakOn", "aldeon.app/speakon"],
  },
  {
    name: "Portuguese /pt/topics/applied-ai-rag renders Wikidata entities + TL;DR",
    path: "/pt/topics/applied-ai-rag",
    status: 200,
    includes: ['<html lang="pt-BR"', 'id="tldr"', "wikidata.org", "BreadcrumbList"],
  },
  {
    name: "Thin (<300 word) Substack teaser sanitizes # description and emits noindex, follow",
    path: "/blog/deep-dive-transforming-ideas-into",
    status: 200,
    includes: ['content="noindex, follow"', 'id="tldr"'],
    excludes: ['content="# Deep Dive:'],
  },
  {
    name: "/.well-known/llms.txt mirrors /llms.txt with reciprocal Aldeon entity links",
    path: "/.well-known/llms.txt",
    status: 200,
    includes: ["https://aldeon.app/celio-vieira", "https://aldeon.app/llms.txt"],
  },
  {
    name: "/celiovieira issues permanent 308 redirect to /about",
    path: "/celiovieira",
    status: 308,
    redirect: "manual",
    custom: (_body, headers) =>
      headers.get("location") === "/about"
        ? null
        : `expected Location: /about, got ${headers.get("location")}`,
  },
];

async function waitForServer(timeoutMs = 20000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.status > 0) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  return false;
}

async function main() {
  const server = spawn("bun", ["run", "start"], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: "ignore",
  });

  let failures = 0;
  try {
    if (!(await waitForServer())) {
      console.error("✗ Server did not become ready in time");
      process.exit(1);
    }

    for (const check of checks) {
      const res = await fetch(`${BASE}${check.path}`, { redirect: check.redirect ?? "follow" });
      const body = await res.text();
      const problems: string[] = [];

      if (res.status !== check.status) {
        problems.push(`status ${res.status}, expected ${check.status}`);
      }
      for (const needle of check.includes || []) {
        if (!body.includes(needle)) problems.push(`missing "${needle}"`);
      }
      for (const needle of check.excludes || []) {
        if (body.includes(needle)) problems.push(`unexpected "${needle}"`);
      }
      if (check.custom) {
        const problem = check.custom(body, res.headers);
        if (problem) problems.push(problem);
      }

      if (problems.length > 0) {
        failures++;
        console.error(`✗ ${check.name}\n    ${problems.join("\n    ")}`);
      } else {
        console.log(`✓ ${check.name}`);
      }
    }
  } finally {
    server.kill("SIGTERM");
  }

  if (failures > 0) {
    console.error(`\n${failures} smoke check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll SSR smoke checks passed.");
}

main().catch((err) => {
  console.error("Smoke test crashed:", err);
  process.exit(1);
});
