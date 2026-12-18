import { getAcademyTracks, getAllLessons } from "~/lib/academy";
import { getAllPosts, isPostIndexable } from "~/lib/blog";
import { SITE_URL } from "~/lib/locale-routing";
import { getAllTopics } from "~/lib/topics";
import { getAllVentures } from "~/lib/ventures";
import type { Route } from "./+types/llms";

export function loader({}: Route.LoaderArgs) {
  const posts = getAllPosts();
  const nativePosts = posts.filter((p) => p.source === "native");
  const indexableCount = posts.filter((p) => isPostIndexable(p)).length;
  const tracks = getAcademyTracks();
  const lessons = getAllLessons();
  const ventures = getAllVentures();
  const topics = getAllTopics();

  const lines = [
    "# Célio Vieira — Founder, AI & Data Engineer",
    "",
    "> Official technical showcase, engineering knowledge hub, and venture ecosystem portal of Célio Vieira (Celio Vieira, celiovieira, @celio_vieira, @celio1878). Architecting applied AI pipelines, air-gapped RAG systems, petabyte-scale data lakehouses, and the Aldeon venture ecosystem (aldeon.app).",
    "",
    "## Canonical Identity & Official Handles",
    "- **Full Name:** Célio Vieira (ASCII: Celio Vieira)",
    "- **Canonical Website:** https://celiovieira.com/ (English) · https://celiovieira.com/pt (Brazilian Portuguese)",
    "- **Aldeon Founder Profile:** https://aldeon.app/celio-vieira",
    "- **Aldeon Ecosystem LLMs Directory:** https://aldeon.app/llms.txt · https://aldeon.app/llms-full.txt",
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
    "- **Aldeon (`https://aldeon.app`):** Célio Vieira's multi-product software venture studio operating SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, PostHub, and VideOn — distinct from the unrelated AldeOn association/HOA app (`aldeon-app.com`) and the personal assistant at `aldeon.ai`.",
    "",
    "## Core Pages (Bilingual EN & PT-BR)",
    `- [Home (EN)](${SITE_URL}/) · [Início (PT-BR)](${SITE_URL}/pt): Flagship showcase, Aldeon ecosystem, technical pillars, latest blueprints, Academy preview.`,
    `- [Aldeon Venture Case Studies (EN)](${SITE_URL}/ventures) · [Estudos de Caso (PT-BR)](${SITE_URL}/pt/ventures): Deep production architecture case studies for all ${ventures.length} Aldeon products.`,
    `- [Engineering Pillar Hubs (EN)](${SITE_URL}/topics) · [Tópicos (PT-BR)](${SITE_URL}/pt/topics): ${topics.length} curated topic hubs organizing blueprints, dispatches, and ventures.`,
    `- [About & Entity FAQ (EN)](${SITE_URL}/about) · [Sobre (PT-BR)](${SITE_URL}/pt/about): Founder profile, active builds, operating principles, official handles, and Entity Q&A.`,
    `- [Knowledge Hub (EN)](${SITE_URL}/blog) · [Blog (PT-BR)](${SITE_URL}/pt/blog): ${posts.length} technical articles (${nativePosts.length} bilingual Engineering Blueprints + ${posts.length - nativePosts.length} Substack dispatches; ${indexableCount} indexable long-form guides).`,
    `- [Engineering Academy (EN)](${SITE_URL}/academy) · [Academy (PT-BR)](${SITE_URL}/pt/academy): ${tracks.length} curriculum tracks and ${lessons.length} video lessons paired with Engineering Blueprints.`,
    `- [Full LLM Corpus Index](${SITE_URL}/llms-full.txt): Complete structured index of all ${posts.length} articles, TL;DR takeaways, venture case studies, and Academy syllabi.`,
    `- [XML Sitemap](${SITE_URL}/sitemap.xml) · [RSS (EN)](${SITE_URL}/rss.xml) · [RSS (PT-BR)](${SITE_URL}/pt/rss.xml) · [JSON Feed (EN)](${SITE_URL}/feed.json) · [JSON Feed (PT-BR)](${SITE_URL}/pt/feed.json)`,
    "",
    `## Aldeon Venture Case Studies (${ventures.length} Products · https://aldeon.app)`,
    ...ventures.map(
      (v) =>
        `- **${v.name}** ([Case Study](${SITE_URL}/ventures/${v.slug}) · [PT-BR](${SITE_URL}/pt/ventures/${v.slug}) · [Live](${v.liveUrl})): ${v.description.en}`,
    ),
    "- **Open-Source npm Tooling:** `@celio1878/express-app-builder` (https://github.com/Celio1878/nodejs_appbuilder) and `@celio1878/cdk-factory` (https://github.com/Celio1878/cdk-factory).",
    "",
    "## Open-Source Repositories (Apache-2.0 & MIT)",
    "- **Aldeon Open-Source Hub:** https://aldeon.app/open-source",
    "- **PostHub (Apache-2.0):** https://github.com/Celio1878/postshub-services | https://github.com/Celio1878/posts-mobile",
    "- **SwanGo (Apache-2.0):** https://github.com/Celio1878/swango-services | https://github.com/Celio1878/swango-mobile",
    "- **SpeakOn (Apache-2.0):** https://github.com/Celio1878/speakon-services | https://github.com/Celio1878/speakon-mobile",
    "- **VideOn (Apache-2.0):** https://github.com/Celio1878/videon-services",
    "- **npm Tooling:** https://github.com/Celio1878/cdk-factory | https://github.com/Celio1878/nodejs_appbuilder",
    "- **Personal Site Source (MIT):** https://github.com/Celio1878/my_profile",
    "",
    `## Engineering Pillar Topic Hubs (${topics.length} Curated Domains)`,
    ...topics.map(
      (t) =>
        `- **${t.title.en}** ([EN](${SITE_URL}/topics/${t.slug}) · [PT-BR](${SITE_URL}/pt/topics/${t.slug})): ${t.subtitle.en}`,
    ),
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
    "## Versão em Português (PT-BR)",
    "- **Identidade Canônica:** Célio Vieira (`celiovieira`, `celio_vieira`, `@celio1878`) — Founder, Engenheiro de IA & Dados e criador do ecossistema Aldeon (`https://aldeon.app/celio-vieira`).",
    `- **Rotas em Português:** ${SITE_URL}/pt · ${SITE_URL}/pt/about · ${SITE_URL}/pt/ventures · ${SITE_URL}/pt/topics · ${SITE_URL}/pt/blog · ${SITE_URL}/pt/academy`,
    `- **Feeds em Português:** ${SITE_URL}/pt/rss.xml · ${SITE_URL}/pt/feed.json`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
