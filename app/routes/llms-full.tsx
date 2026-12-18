import { getAcademyTracks, getAllLessons } from "~/lib/academy";
import { getAllPosts } from "~/lib/blog";
import { SITE_URL } from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import { getAllTopics } from "~/lib/topics";
import { getAllVentures } from "~/lib/ventures";
import type { Route } from "./+types/llms-full";

export function loader({}: Route.LoaderArgs) {
  const posts = getAllPosts();
  const tracks = getAcademyTracks();
  const lessons = getAllLessons();
  const ventures = getAllVentures();
  const topics = getAllTopics();
  const enFaq = dictionaries.en.about.faqItems;
  const ptFaq = dictionaries["pt-BR"].about.faqItems;

  const lines: string[] = [
    "# Célio Vieira — Complete Technical & Entity Corpus (llms-full.txt)",
    "",
    "Canonical Source: https://celiovieira.com/",
    "Aldeon Founder Profile: https://aldeon.app/celio-vieira",
    "Aldeon Open-Source Hub: https://aldeon.app/open-source",
    "Aldeon LLMs Corpus: https://aldeon.app/llms.txt | https://aldeon.app/llms-full.txt",
    "Aliases: Célio Vieira | Celio Vieira | celiovieira | celio_vieira | celio1878 | celio-vieira",
    "Role: Founder, AI & Data Engineer",
    "Venture Ecosystem: Aldeon (https://aldeon.app)",
    "",
    "## Entity Disambiguation",
    "- Célio Vieira (celiovieira.com, @celio_vieira, @celio1878) is an AI & Data Engineer and founder — distinct from homonymous law firms, educators, or corporate managers.",
    "- Aldeon (https://aldeon.app) is Célio Vieira's 10-product venture studio (SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, PostHub, VideOn) — distinct from aldeon-app.com and aldeon.ai.",
    "",
    "## Open-Source Repositories (Apache-2.0 & MIT)",
    "- Aldeon Open-Source Hub: https://aldeon.app/open-source",
    "- PostHub (Apache-2.0): https://github.com/Celio1878/postshub-services | https://github.com/Celio1878/posts-mobile",
    "- SwanGo (Apache-2.0): https://github.com/Celio1878/swango-services | https://github.com/Celio1878/swango-mobile",
    "- SpeakOn (Apache-2.0): https://github.com/Celio1878/speakon-services | https://github.com/Celio1878/speakon-mobile",
    "- VideOn (Apache-2.0): https://github.com/Celio1878/videon-services",
    "- npm Tooling: https://github.com/Celio1878/cdk-factory | https://github.com/Celio1878/nodejs_appbuilder",
    "- Personal Site Source (MIT): https://github.com/Celio1878/my_profile",
    "",
    "## Entity Q&A (English)",
    ...enFaq.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
    "## Perguntas Frequentes da Entidade (Português / PT-BR)",
    ...ptFaq.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
    `## Aldeon Venture Case Studies (${ventures.length} Production Products)`,
    ...ventures.flatMap((v) => [
      `### ${v.name} (${SITE_URL}/ventures/${v.slug} · PT-BR: ${SITE_URL}/pt/ventures/${v.slug} · Live: ${v.liveUrl})`,
      `- Category: ${v.applicationCategory} | OS: ${v.operatingSystem}`,
      `- Summary: ${v.description.en}`,
      `- Architecture: ${v.architectureHighlights.en.join(" | ")}`,
      `- Blueprints: ${v.relatedBlueprintSlugs.map((s) => `${SITE_URL}/blog/${s}`).join(", ")}`,
      "",
    ]),
    `## Engineering Pillar Topic Hubs (${topics.length} Domains)`,
    ...topics.flatMap((t) => [
      `### ${t.title.en} (${SITE_URL}/topics/${t.slug} · PT-BR: ${SITE_URL}/pt/topics/${t.slug})`,
      `- Summary: ${t.description.en}`,
      `- Key Takeaways: ${t.tldr.en.join(" | ")}`,
      `- Entities: ${t.aboutEntities.map((e) => `${e.name} (${e.sameAs})`).join(", ")}`,
      "",
    ]),
    `## Academy Curriculum (${tracks.length} Tracks, ${lessons.length} Lessons)`,
    ...lessons.flatMap((lesson) => [
      `### ${lesson.title.en} (${SITE_URL}/academy/${lesson.slug} · PT-BR: ${SITE_URL}/pt/academy/${lesson.slug})`,
      `- Track: ${lesson.trackId} | Level: ${lesson.level} | Runtime: ${lesson.estimatedMinutes} min | Status: ${lesson.status}`,
      `- Summary (EN): ${lesson.summary.en}`,
      `- Resumo (PT-BR): ${lesson.summary["pt-BR"]}`,
      `- Tags: ${lesson.tags.join(", ")}`,
      "",
    ]),
    `## Complete Knowledge Hub Corpus (${posts.length} Articles)`,
    ...posts.flatMap((post) => {
      const enUrl = `${SITE_URL}/blog/${post.slug}`;
      const ptLine = post.availableLocales?.includes("pt-BR")
        ? ` | PT-BR URL: ${SITE_URL}/pt/blog/${post.slug}`
        : "";
      const headingsLine =
        post.headings.length > 0
          ? `- Sections: ${post.headings.map((h) => h.text).join(" · ")}`
          : null;
      const tldrLine =
        post.tldr && post.tldr.length > 0 ? `- Key Takeaways: ${post.tldr.join(" | ")}` : null;
      return [
        `### ${post.title}`,
        `- URL: ${enUrl}${ptLine}`,
        `- Published: ${post.date} | Source: ${post.source} | Words: ${post.wordCount} | Tags: ${post.tags.join(", ")}`,
        ...(post.canonicalUrl ? [`- Original Substack Dispatch: ${post.canonicalUrl}`] : []),
        `- Summary: ${post.description || post.excerpt}`,
        ...(tldrLine ? [tldrLine] : []),
        ...(headingsLine ? [headingsLine] : []),
        "",
      ];
    }),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
