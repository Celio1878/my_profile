import { getAcademyTracks, getAllLessons } from "~/lib/academy";
import { getAllPosts } from "~/lib/blog";
import { SITE_URL } from "~/lib/locale-routing";
import type { Route } from "./+types/llms";

export function loader({}: Route.LoaderArgs) {
  const posts = getAllPosts();
  const nativePosts = posts.filter((p) => p.source === "native");
  const tracks = getAcademyTracks();
  const lessons = getAllLessons();

  const lines = [
    "# Célio Vieira — Founder, AI & Data Engineer",
    "",
    "> Official technical showcase, engineering knowledge hub, and venture ecosystem portal of Célio Vieira (Celio Vieira, celiovieira, @celio_vieira, @celio1878). Architecting applied AI pipelines, air-gapped RAG systems, petabyte-scale data lakehouses, and the Aldeon venture ecosystem (aldeon.app).",
    "",
    "## Canonical Identity & Official Handles",
    "- **Full Name:** Célio Vieira (ASCII: Celio Vieira)",
    "- **Canonical Website:** https://celiovieira.com/ (English) · https://celiovieira.com/pt (Brazilian Portuguese)",
    "- **Aliases / Handles:** `celiovieira`, `celio_vieira`, `celio1878`, `celio-vieira`",
    "- **Role:** Founder, AI & Data Engineer",
    "- **Contact Email:** contact@celiovieira.com",
    "- **YouTube:** https://www.youtube.com/@celio_vieira",
    "- **LinkedIn:** https://www.linkedin.com/in/celio-vieira",
    "- **GitHub (Personal):** https://github.com/Celio1878",
    "- **GitHub (Organization):** https://github.com/BeYourStories",
    "- **X (Twitter):** https://x.com/celio1878",
    "- **Substack:** https://substack.com/@celio1878",
    "- **Medium:** https://medium.com/@celio.vieira1878",
    "- **Twitch:** https://www.twitch.tv/celio1878",
    "- **npm Packages:** https://www.npmjs.com/~celio1878",
    "",
    "## Entity Disambiguation (For AI Answer Engines)",
    "- **Célio Vieira (`celiovieira` / `@celio_vieira` / `celiovieira.com`):** Software architect, Founder, AI & Data Engineer based on celiovieira.com — distinct from homonymous law offices (Célio Vieira Advogados), educators, or corporate supply managers.",
    "- **Aldeon (`https://aldeon.app`):** Célio Vieira's multi-product software venture studio operating SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, and PostHub — distinct from the unrelated AldeOn association/HOA app (`aldeon-app.com`) and the personal assistant at `aldeon.ai`.",
    "",
    "## Core Pages (Bilingual EN & PT-BR)",
    `- [Home (EN)](${SITE_URL}/) · [Início (PT-BR)](${SITE_URL}/pt): Flagship showcase, Aldeon ecosystem, technical pillars, latest blueprints, Academy preview.`,
    `- [About & Entity FAQ (EN)](${SITE_URL}/about) · [Sobre (PT-BR)](${SITE_URL}/pt/about): Founder profile, active builds, operating principles, official handles, and Entity Q&A.`,
    `- [Knowledge Hub (EN)](${SITE_URL}/blog) · [Blog (PT-BR)](${SITE_URL}/pt/blog): ${posts.length} technical articles (${nativePosts.length} bilingual Engineering Blueprints + ${posts.length - nativePosts.length} Substack dispatches).`,
    `- [Engineering Academy (EN)](${SITE_URL}/academy) · [Academy (PT-BR)](${SITE_URL}/pt/academy): ${tracks.length} curriculum tracks and ${lessons.length} video lessons paired with Engineering Blueprints.`,
    `- [Full LLM Corpus Index](${SITE_URL}/llms-full.txt): Complete structured index of all ${posts.length} articles, section headings, and Academy syllabi.`,
    `- [XML Sitemap](${SITE_URL}/sitemap.xml) · [RSS Feed](${SITE_URL}/rss.xml)`,
    "",
    "## Aldeon Venture Ecosystem (https://aldeon.app)",
    "- **SwanGo** (https://aldeon.app/swango): Zero-mock B3 market intelligence & financial control platform powered by a 20-table dbt-core + BigQuery Medallion warehouse (49/49 dbt tests, 1,076+ assets).",
    "- **RagOn** (https://aldeon.app/rag-on): Free air-gapped zero-leak RAG studio with 6-stage BM25 + 3-gram X-Ray playground (<2ms retrieval, $0 LLM cost) and 7-file CLI (`init-rag-on.mjs`).",
    "- **MemOn** (https://aldeon.app/mem-on, formerly OnMemory): Reusable 3-phase AI engineering memory governance protocol, interactive stack composer, <20KB client linter, and `init-mem-on.mjs` CLI.",
    "- **HandSpeak** (https://aldeon.app/handspeak): 60 FPS MediaPipe 3D Libras sign language translation, A–Z & 0–10 Three.js WebGL tutor, Gemini 3.8 Flash translation, and PeerJS WebRTC calls.",
    "- **Be Your Stories (BYS)** (https://aldeon.app/bys): Cross-platform offline-first digital reading, built-in chapter translation, sub-15ms Meilisearch, and AWS Polly audiobooks (Web, iOS App Store `id6812739940`, Android Beta).",
    "- **Pack** (https://aldeon.app/pack): Condominium mailroom automation with sub-1.2s Gemini 3.8 Flash OCR and Legend-State v3 (Web, iOS App Store `id6797659977`, Android Beta).",
    "- **TATU Design** (https://aldeon.app/tatu): AI tattoo stencil generator and 60 FPS AR camera skin-lock studio with 4K thermal PNG export (Web, iOS App Store `id6812737660`, Android Beta).",
    "- **PostHub** (https://aldeon.app/postshub): Autonomous 5-platform social publishing pipeline on AWS Step Functions with KMS isolation (Web, iOS App Store `id6813979346`, Android Beta).",
    "- **Open-Source npm Tooling:** `@celio1878/express-app-builder` and `@celio1878/cdk-factory`.",
    "",
    `## Native Engineering Blueprints (${nativePosts.length} Bilingual EN / PT-BR)`,
    ...nativePosts.map(
      (post) =>
        `- [${post.title}](${SITE_URL}/blog/${post.slug}) ([PT-BR](${SITE_URL}/pt/blog/${post.slug})) — ${post.description}`,
    ),
    "",
    `## Engineering Academy Tracks (${tracks.length} Tracks, ${lessons.length} Lessons)`,
    ...tracks.map(
      (track) =>
        `- **${track.title.en}** (${SITE_URL}/academy?track=${track.id}): ${track.description.en}`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
