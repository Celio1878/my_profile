import { getAcademyTracks, getAllLessons } from "~/lib/academy";
import { getAllPosts } from "~/lib/blog";
import { SITE_URL } from "~/lib/locale-routing";
import { dictionaries } from "~/lib/profile-translations";
import type { Route } from "./+types/llms-full";

export function loader({}: Route.LoaderArgs) {
  const posts = getAllPosts();
  const tracks = getAcademyTracks();
  const lessons = getAllLessons();
  const enFaq = dictionaries.en.about.faqItems;
  const ptFaq = dictionaries["pt-BR"].about.faqItems;

  const lines: string[] = [
    "# Célio Vieira — Complete Technical & Entity Corpus (llms-full.txt)",
    "",
    "Canonical Source: https://celiovieira.com/",
    "Aliases: Célio Vieira | Celio Vieira | celiovieira | celio_vieira | celio1878 | celio-vieira",
    "Role: Founder, AI & Data Engineer",
    "Venture Ecosystem: Aldeon (https://aldeon.app)",
    "",
    "## Entity Disambiguation",
    "- Célio Vieira (celiovieira.com, @celio_vieira, @celio1878) is an AI & Data Engineer and founder — distinct from homonymous law firms, educators, or corporate managers.",
    "- Aldeon (https://aldeon.app) is Célio Vieira's 8-product venture studio (SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, PostHub) — distinct from aldeon-app.com and aldeon.ai.",
    "",
    "## Entity Q&A (English)",
    ...enFaq.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
    "## Perguntas Frequentes da Entidade (Português / PT-BR)",
    ...ptFaq.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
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
      return [
        `### ${post.title}`,
        `- URL: ${enUrl}${ptLine}`,
        `- Published: ${post.date} | Source: ${post.source} | Words: ${post.wordCount} | Tags: ${post.tags.join(", ")}`,
        ...(post.canonicalUrl ? [`- Original Substack Dispatch: ${post.canonicalUrl}`] : []),
        `- Summary: ${post.description || post.excerpt}`,
        ...(headingsLine ? [headingsLine] : []),
        "",
      ];
    }),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
