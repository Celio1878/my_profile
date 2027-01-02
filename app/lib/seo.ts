import type { MetaDescriptor } from "react-router";
import type { AcademyLesson, AcademyTrack } from "./academy";
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl, getYouTubeWatchUrl } from "./academy";
import { isPostIndexable, type BlogPost, type ResolvedBlogPost } from "./blog";
import { buildHreflangLinks, localizePath, SITE_URL, toAbsoluteUrl } from "./locale-routing";
import type { SupportedLocale } from "./profile-translations";
import { getAllTopics, type TopicHub } from "./topics";
import { getAllVentures, type VentureSpec } from "./ventures";

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const ALDEON_ID = "https://aldeon.app/#organization";

export const PERSON_NAME = "Célio Vieira";
export const PERSON_ALTERNATE_NAMES = [
  "Celio Vieira",
  "celiovieira",
  "celio_vieira",
  "celio1878",
  "Celio1878",
  "celio-vieira",
  "Célio Vieira",
] as const;

export const OFFICIAL_SAME_AS = [
  "https://aldeon.app/celio-vieira",
  "https://aldeon.app",
  "https://x.com/celio1878",
  "https://substack.com/@celio1878",
  "https://celio1878.substack.com",
  "https://medium.com/@celio.vieira1878",
  "https://www.linkedin.com/in/celio-vieira",
  "https://github.com/Celio1878",
  "https://github.com/BeYourStories",
  "https://www.youtube.com/@celio_vieira",
  "https://www.twitch.tv/celio1878",
  "https://www.npmjs.com/~celio1878",
] as const;

export const ALDEON_SAME_AS = [
  "https://aldeon.app",
  "https://aldeon.app/apps",
  "https://aldeon.app/open-source",
  "https://aldeon.app/celio-vieira",
  "https://celiovieira.com/#ecosystem",
  "https://github.com/BeYourStories",
  "https://apps.apple.com/app/bys-be-your-stories/id6812739940",
  "https://apps.apple.com/app/pack/id6797659977",
  "https://apps.apple.com/app/tatu-design/id6812737660",
  "https://apps.apple.com/us/app/postshub/id6813979346",
  "https://github.com/Celio1878/speakon-mobile",
  "https://github.com/Celio1878/speakon-services",
  "https://github.com/Celio1878/postshub-services",
  "https://github.com/Celio1878/posts-mobile",
  "https://github.com/Celio1878/swango-services",
  "https://github.com/Celio1878/swango-mobile",
  "https://github.com/Celio1878/videon-services",
] as const;

export const ROBOTS_INDEX =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
export const ROBOTS_NOINDEX_FOLLOW = "noindex, follow";
export const ROBOTS_NOINDEX = "noindex, nofollow";

const KNOWS_ABOUT_ENTITIES = [
  {
    "@type": "Thing",
    name: "Artificial Intelligence",
    sameAs: "https://www.wikidata.org/wiki/Q11660",
  },
  {
    "@type": "Thing",
    name: "Retrieval-Augmented Generation",
    sameAs: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation",
  },
  {
    "@type": "Thing",
    name: "Data Engineering",
    sameAs: "https://www.wikidata.org/wiki/Q106200319",
  },
  {
    "@type": "Thing",
    name: "Apache Spark",
    sameAs: "https://www.wikidata.org/wiki/Q20042694",
  },
  {
    "@type": "Thing",
    name: "Apache Iceberg",
    sameAs: "https://en.wikipedia.org/wiki/Apache_Iceberg",
  },
  {
    "@type": "Thing",
    name: "BigQuery",
    sameAs: "https://www.wikidata.org/wiki/Q4904885",
  },
  {
    "@type": "Thing",
    name: "Amazon Web Services",
    sameAs: "https://www.wikidata.org/wiki/Q456157",
  },
  {
    "@type": "Thing",
    name: "Distributed Computing",
    sameAs: "https://www.wikidata.org/wiki/Q180634",
  },
  "dbt-core",
  "Ollama",
  "Local LLMs",
  "Agentic Workflows",
  "Medallion Architecture",
] as const;

/**
 * Clamps SERP metadata strings on word boundaries so Google/Bing snippets
 * never cut handles or value propositions mid-word.
 */
export function clampMetaText(text: string, maxLength = 158): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const slice = normalized.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace >= Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,.;:–—-]+$/, "").trim()}…`;
}

const TAG_ENTITY_RULES: Array<{ match: string; name: string; sameAs: string }> = [
  {
    match: "rag",
    name: "Retrieval-Augmented Generation",
    sameAs: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation",
  },
  {
    match: "iceberg",
    name: "Apache Iceberg",
    sameAs: "https://en.wikipedia.org/wiki/Apache_Iceberg",
  },
  { match: "spark", name: "Apache Spark", sameAs: "https://www.wikidata.org/wiki/Q20042694" },
  { match: "bigquery", name: "BigQuery", sameAs: "https://www.wikidata.org/wiki/Q4904885" },
  { match: "aws", name: "Amazon Web Services", sameAs: "https://www.wikidata.org/wiki/Q456157" },
  {
    match: "serverless",
    name: "Serverless Computing",
    sameAs: "https://www.wikidata.org/wiki/Q28922664",
  },
  { match: "cloud", name: "Cloud Computing", sameAs: "https://www.wikidata.org/wiki/Q483639" },
  {
    match: "data engineering",
    name: "Data Engineering",
    sameAs: "https://www.wikidata.org/wiki/Q106200319",
  },
  {
    match: "architecture",
    name: "Software Architecture",
    sameAs: "https://www.wikidata.org/wiki/Q846636",
  },
  { match: "agent", name: "Intelligent Agent", sameAs: "https://www.wikidata.org/wiki/Q542416" },
  {
    match: "llm",
    name: "Large Language Model",
    sameAs: "https://www.wikidata.org/wiki/Q115305900",
  },
  {
    match: "local ai",
    name: "Large Language Model",
    sameAs: "https://www.wikidata.org/wiki/Q115305900",
  },
  { match: "ai", name: "Artificial Intelligence", sameAs: "https://www.wikidata.org/wiki/Q11660" },
  {
    match: "security",
    name: "Computer Security",
    sameAs: "https://www.wikidata.org/wiki/Q3510521",
  },
  { match: "typescript", name: "TypeScript", sameAs: "https://www.wikidata.org/wiki/Q978185" },
  {
    match: "react native",
    name: "React Native",
    sameAs: "https://www.wikidata.org/wiki/Q22908141",
  },
  { match: "react", name: "React", sameAs: "https://www.wikidata.org/wiki/Q19399674" },
  {
    match: "mobile",
    name: "Mobile App Development",
    sameAs: "https://www.wikidata.org/wiki/Q638608",
  },
  {
    match: "augmented reality",
    name: "Augmented Reality",
    sameAs: "https://www.wikidata.org/wiki/Q254183",
  },
  { match: "vision", name: "Computer Vision", sameAs: "https://www.wikidata.org/wiki/Q844240" },
  {
    match: "accessibility",
    name: "Web Accessibility",
    sameAs: "https://www.wikidata.org/wiki/Q1054203",
  },
  {
    match: "quantum",
    name: "Quantum Computing",
    sameAs: "https://www.wikidata.org/wiki/Q17995793",
  },
];

export function resolveArticleEntities(tags: string[]) {
  const seen = new Set<string>();
  const entities: Array<{ "@type": "Thing"; name: string; sameAs: string }> = [];
  const lowerTags = tags.map((t) => t.toLowerCase());

  for (const rule of TAG_ENTITY_RULES) {
    if (entities.length >= 6) break;
    if (seen.has(rule.sameAs)) continue;
    const matched = lowerTags.some((tag) =>
      rule.match === "ai" ? tag === "ai" || /\bai\b/.test(tag) : tag.includes(rule.match),
    );
    if (matched) {
      seen.add(rule.sameAs);
      entities.push({ "@type": "Thing", name: rule.name, sameAs: rule.sameAs });
    }
  }
  return entities;
}

export function getPostOgImageUrl(
  post: Pick<BlogPost, "slug" | "source" | "wordCount" | "coverImage" | "indexable">,
): string {
  if (post.coverImage) return toAbsoluteUrl(post.coverImage);
  if (isPostIndexable(post)) return `${SITE_URL}/og/blog/${post.slug}.png`;
  return `${SITE_URL}/og.png`;
}

export function getVentureOgImageUrl(slug: string): string {
  return `${SITE_URL}/og/ventures/${slug}.png`;
}

export function getTopicOgImageUrl(slug: string): string {
  return `${SITE_URL}/og/topics/${slug}.png`;
}

/**
 * Escapes HTML-significant characters in JSON-LD so serialized scripts cannot
 * break out of `<script type="application/ld+json">` tags.
 */
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function getAboutBreadcrumbs(locale: SupportedLocale): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    {
      name: isPt ? "Sobre Célio Vieira" : "About Célio Vieira",
      url: toAbsoluteUrl(localizePath("/about", locale)),
    },
  ];
}

export function getBlogIndexBreadcrumbs(locale: SupportedLocale): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    {
      name: isPt ? "Blog & Blueprints" : "Blog & Blueprints",
      url: toAbsoluteUrl(localizePath("/blog", locale)),
    },
  ];
}

export function getBlogPostBreadcrumbs(
  locale: SupportedLocale,
  headline: string,
  canonicalUrl: string,
): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    { name: "Blog", url: toAbsoluteUrl(localizePath("/blog", locale)) },
    { name: headline, url: canonicalUrl },
  ];
}

export function getAcademyIndexBreadcrumbs(locale: SupportedLocale): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    { name: "Academy", url: toAbsoluteUrl(localizePath("/academy", locale)) },
  ];
}

export function getAcademyLessonBreadcrumbs(
  locale: SupportedLocale,
  title: string,
  lessonUrl: string,
): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    { name: "Academy", url: toAbsoluteUrl(localizePath("/academy", locale)) },
    { name: title, url: lessonUrl },
  ];
}

export function getVenturesIndexBreadcrumbs(locale: SupportedLocale): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    { name: "Ventures", url: toAbsoluteUrl(localizePath("/ventures", locale)) },
  ];
}

export function getVentureDetailBreadcrumbs(
  locale: SupportedLocale,
  venture: VentureSpec,
): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    { name: "Ventures", url: toAbsoluteUrl(localizePath("/ventures", locale)) },
    { name: venture.name, url: toAbsoluteUrl(localizePath(`/ventures/${venture.slug}`, locale)) },
  ];
}

export function getTopicsIndexBreadcrumbs(locale: SupportedLocale): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    { name: isPt ? "Tópicos" : "Topics", url: toAbsoluteUrl(localizePath("/topics", locale)) },
  ];
}

export function getTopicDetailBreadcrumbs(
  locale: SupportedLocale,
  topic: TopicHub,
): BreadcrumbItem[] {
  const isPt = locale === "pt-BR";
  return [
    { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
    { name: isPt ? "Tópicos" : "Topics", url: toAbsoluteUrl(localizePath("/topics", locale)) },
    {
      name: topic.title[locale],
      url: toAbsoluteUrl(localizePath(`/topics/${topic.slug}`, locale)),
    },
  ];
}

export function buildBreadcrumbNode(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildWebSiteReferenceNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: PERSON_NAME,
    alternateName: [...PERSON_ALTERNATE_NAMES],
    url: `${SITE_URL}/`,
  };
}

export function buildPersonNode(locale: SupportedLocale) {
  const isPt = locale === "pt-BR";
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON_NAME,
    givenName: "Célio",
    familyName: "Vieira",
    alternateName: [...PERSON_ALTERNATE_NAMES],
    url: `${SITE_URL}/`,
    mainEntityOfPage: `${SITE_URL}${localizePath("/about", locale)}`,
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}/me.jpeg`,
      width: 200,
      height: 200,
    },
    email: "mailto:contact@celiovieira.com",
    jobTitle: isPt ? "Founder, Engenheiro de IA & Dados" : "Founder, AI & Data Engineer",
    description: isPt
      ? "Célio Vieira (celiovieira, @celio_vieira, @celio1878) é Founder e Engenheiro de IA & Dados criando sistemas de IA aplicada, arquiteturas lakehouse em escala e o ecossistema Aldeon (aldeon.app)."
      : "Célio Vieira (celiovieira, @celio_vieira, @celio1878) is a Founder and AI & Data Engineer architecting applied AI systems, petabyte lakehouses, and the Aldeon venture ecosystem (aldeon.app).",
    disambiguatingDescription: isPt
      ? "Engenheiro de software, arquiteto de dados e fundador do ecossistema Aldeon (aldeon.app), acessível em celiovieira.com, @celio_vieira (YouTube) e @celio1878 (GitHub/X/Substack) — distinto de escritórios de advocacia, gestores corporativos ou homônimos."
      : "Software architect, AI & Data Engineer, and founder of the Aldeon software ecosystem (aldeon.app), reachable at celiovieira.com, @celio_vieira (YouTube), and @celio1878 (GitHub/X/Substack) — distinct from homonymous law firms, educators, or corporate managers.",
    identifier: [
      { "@type": "PropertyValue", propertyID: "domain", value: "celiovieira.com" },
      { "@type": "PropertyValue", propertyID: "alias", value: "celiovieira" },
      { "@type": "PropertyValue", propertyID: "alias", value: "celio_vieira" },
      { "@type": "PropertyValue", propertyID: "youtube", value: "@celio_vieira" },
      { "@type": "PropertyValue", propertyID: "handle", value: "@celio1878" },
      { "@type": "PropertyValue", propertyID: "linkedin", value: "celio-vieira" },
    ],
    knowsAbout: [...KNOWS_ABOUT_ENTITIES],
    knowsLanguage: ["en", "pt-BR"],
    worksFor: { "@id": ALDEON_ID },
    affiliation: { "@id": ALDEON_ID },
    owns: { "@id": ALDEON_ID },
    subjectOf: {
      "@type": "WebPage",
      url: "https://aldeon.app/celio-vieira",
      name: isPt
        ? "Célio Vieira — Perfil Fundador na Aldeon"
        : "Célio Vieira — Founder Profile on Aldeon",
    },
    sameAs: [...OFFICIAL_SAME_AS],
  };
}

export function buildPersonReferenceNode() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON_NAME,
    alternateName: [...PERSON_ALTERNATE_NAMES],
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/me.jpeg`,
    sameAs: [...OFFICIAL_SAME_AS],
  };
}

export function buildAldeonNode(locale: SupportedLocale) {
  const isPt = locale === "pt-BR";
  return {
    "@type": "Organization",
    "@id": ALDEON_ID,
    name: "Aldeon",
    alternateName: ["aldeon.app", "Aldeon app", "Aldeon Venture Studio", "Aldeon Ecosystem"],
    url: "https://aldeon.app",
    logo: "https://aldeon.app/og-aldeon.jpg",
    founder: { "@id": PERSON_ID },
    sameAs: [...ALDEON_SAME_AS],
    description: isPt
      ? "Estúdio autônomo de produtos e IA aplicada fundado por Célio Vieira (aldeon.app), operando SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, PostHub e VideOn."
      : "Autonomous multi-product venture studio and applied AI ecosystem founded by Célio Vieira (aldeon.app), operating SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, PostHub, and VideOn.",
    disambiguatingDescription: isPt
      ? "Plataforma web e ecossistema de 10 produtos digitais em aldeon.app fundada por Célio Vieira (celiovieira.com) — distinta do app AldeOn de associações (aldeon-app.com) e do assistente pessoal aldeon.ai."
      : "Multi-product web/mobile software studio at https://aldeon.app founded by Célio Vieira (celiovieira.com) — distinct from the AldeOn club/HOA app (aldeon-app.com) and the personal assistant app at aldeon.ai.",
  };
}

export function buildWebSiteNode(locale: SupportedLocale) {
  const isPt = locale === "pt-BR";
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: PERSON_NAME,
    alternateName: [...PERSON_ALTERNATE_NAMES],
    url: `${SITE_URL}/`,
    inLanguage: ["en", "pt-BR"],
    description: isPt
      ? "Portal oficial de Célio Vieira (celiovieira, @celio_vieira, @celio1878) — Founder, Engenheiro de IA & Dados e criador da Aldeon (aldeon.app)."
      : "Official hub of Célio Vieira (celiovieira, @celio_vieira, @celio1878) — Founder, AI & Data Engineer and creator of Aldeon (aldeon.app).",
    publisher: { "@id": PERSON_ID },
    author: { "@id": PERSON_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}${localizePath("/blog", locale)}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildVenturesItemListNode(locale: SupportedLocale) {
  const isPt = locale === "pt-BR";
  const apps = getAllVentures();

  const tools = [
    {
      "@type": "SoftwareSourceCode",
      name: "@celio1878/express-app-builder",
      url: "https://www.npmjs.com/package/@celio1878/express-app-builder",
      codeRepository: "https://github.com/Celio1878/nodejs_appbuilder",
      programmingLanguage: "TypeScript",
      author: { "@id": PERSON_ID },
    },
    {
      "@type": "SoftwareSourceCode",
      name: "@celio1878/cdk-factory",
      url: "https://www.npmjs.com/package/@celio1878/cdk-factory",
      codeRepository: "https://github.com/Celio1878/cdk-factory",
      programmingLanguage: "TypeScript",
      author: { "@id": PERSON_ID },
    },
    {
      "@type": "SoftwareSourceCode",
      name: "celiovieira.com (my_profile)",
      url: SITE_URL,
      codeRepository: "https://github.com/Celio1878/my_profile",
      license: "https://opensource.org/licenses/MIT",
      programmingLanguage: "TypeScript",
      author: { "@id": PERSON_ID },
    },
  ];

  return {
    "@type": "ItemList",
    name: isPt ? "Produtos do Ecossistema Aldeon" : "Aldeon Ecosystem Products & Tools",
    itemListElement: [
      ...apps.map((app, idx) => {
        const repos = app.sameAs.filter((u) => u.startsWith("https://github.com/"));
        return {
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "SoftwareApplication",
            name: app.name,
            url: app.liveUrl,
            mainEntityOfPage: toAbsoluteUrl(localizePath(`/ventures/${app.slug}`, locale)),
            applicationCategory: app.applicationCategory,
            operatingSystem: app.operatingSystem,
            description: app.tagline[locale],
            author: { "@id": PERSON_ID },
            publisher: { "@id": ALDEON_ID },
            ...(repos.length > 0 ? { codeRepository: repos } : {}),
            ...(app.sameAs.length > 0 ? { sameAs: app.sameAs } : {}),
          },
        };
      }),
      ...tools.map((tool, idx) => ({
        "@type": "ListItem",
        position: apps.length + idx + 1,
        item: tool,
      })),
    ],
  };
}

export function buildHomeGraph(locale: SupportedLocale, latestModified?: string) {
  const isPt = locale === "pt-BR";
  const pageUrl = toAbsoluteUrl(localizePath("/", locale));
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteNode(locale),
      buildPersonNode(locale),
      buildAldeonNode(locale),
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profilepage`,
        url: pageUrl,
        name: isPt
          ? "Célio Vieira (celiovieira) — Founder, Engenheiro de IA & Dados"
          : "Célio Vieira (celiovieira) — Founder, AI & Data Engineer",
        description: isPt
          ? "Portal oficial de Célio Vieira (celiovieira · @celio_vieira), criador do ecossistema Aldeon (aldeon.app)."
          : "Official hub of Célio Vieira (celiovieira · @celio_vieira), founder of the Aldeon ecosystem (aldeon.app).",
        ...(latestModified ? { dateModified: latestModified } : {}),
        inLanguage: locale,
        mainEntity: { "@id": PERSON_ID },
        about: { "@id": ALDEON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["header h1", "#hero-summary"],
        },
      },
      buildVenturesItemListNode(locale),
    ],
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function buildAboutGraph(
  locale: SupportedLocale,
  faqItems: FaqItem[],
  latestModified?: string,
) {
  const isPt = locale === "pt-BR";
  const pageUrl = toAbsoluteUrl(localizePath("/about", locale));
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonNode(locale),
      buildAldeonNode(locale),
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profilepage`,
        url: pageUrl,
        name: isPt
          ? "Sobre Célio Vieira (celiovieira) — IA & Dados"
          : "About Célio Vieira (celiovieira) — AI & Data Engineer",
        description: isPt
          ? "Perfil fundador e referência oficial de Célio Vieira (celiovieira · @celio_vieira · aldeon.app)."
          : "Founder profile and canonical entity reference for Célio Vieira (celiovieira · @celio_vieira · aldeon.app).",
        ...(latestModified ? { dateModified: latestModified } : {}),
        inLanguage: locale,
        mainEntity: { "@id": PERSON_ID },
        about: { "@id": ALDEON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "#entity-faq-heading", "dt", "dd"],
        },
      },
      buildBreadcrumbNode(getAboutBreadcrumbs(locale)),
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        inLanguage: locale,
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function buildBlogIndexGraph(locale: SupportedLocale, posts: BlogPost[]) {
  const isPt = locale === "pt-BR";
  const pageUrl = toAbsoluteUrl(localizePath("/blog", locale));
  const listed = posts.slice(0, 20).map((post, idx) => {
    const usePt = isPt && post.availableLocales?.includes("pt-BR");
    const postUrl = toAbsoluteUrl(
      usePt ? localizePath(`/blog/${post.slug}`, "pt-BR") : `/blog/${post.slug}`,
    );
    const localized = usePt ? post.translations?.["pt-BR"] : undefined;
    return {
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": post.source === "native" ? "TechArticle" : "BlogPosting",
        headline: localized?.title ?? post.title,
        url: postUrl,
        datePublished: post.date,
        author: { "@id": PERSON_ID },
      },
    };
  });

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonReferenceNode(),
      {
        "@type": ["CollectionPage", "Blog"],
        "@id": `${pageUrl}#blog`,
        url: pageUrl,
        inLanguage: locale,
        name: isPt
          ? "Hub de Conhecimento — Célio Vieira (celiovieira)"
          : "Knowledge Hub — Célio Vieira (celiovieira)",
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      {
        "@type": "ItemList",
        itemListElement: listed,
      },
      buildBreadcrumbNode(getBlogIndexBreadcrumbs(locale)),
    ],
  };
}

export function buildBlogPostGraph(
  locale: SupportedLocale,
  post: BlogPost,
  resolved: ResolvedBlogPost,
  canonicalUrl: string,
) {
  const entities = resolveArticleEntities(post.tags);
  const about = entities.slice(0, 3);
  const mentions = entities.slice(3, 6);
  const speakableSelectors = ["#article-headline", "#article-summary"];
  if ((resolved.tldr?.length ?? 0) > 0) speakableSelectors.push("#tldr");
  if (resolved.headings.length > 0) speakableSelectors.push("#article-content h2");

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonReferenceNode(),
      {
        "@type": post.source === "native" ? ["TechArticle", "BlogPosting"] : "BlogPosting",
        "@id": `${canonicalUrl}#article`,
        headline: resolved.title,
        description: clampMetaText(resolved.description, 158),
        datePublished: post.date,
        dateModified: post.date,
        inLanguage: resolved.resolvedLocale,
        wordCount: resolved.wordCount,
        timeRequired: `PT${resolved.readTimeMinutes}M`,
        keywords: post.tags.join(", "),
        articleSection: post.tags[0] ?? "Software Architecture",
        ...(about.length > 0 ? { about } : {}),
        ...(mentions.length > 0 ? { mentions } : {}),
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        image: getPostOgImageUrl(post),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: speakableSelectors,
        },
        ...(post.canonicalUrl ? { isBasedOn: post.canonicalUrl, sameAs: [post.canonicalUrl] } : {}),
      },
      buildBreadcrumbNode(getBlogPostBreadcrumbs(locale, resolved.title, canonicalUrl)),
    ],
  };
}

export function buildAcademyIndexGraph(
  locale: SupportedLocale,
  tracks: AcademyTrack[],
  lessons: AcademyLesson[],
) {
  const isPt = locale === "pt-BR";
  const pageUrl = toAbsoluteUrl(localizePath("/academy", locale));

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonReferenceNode(),
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#academy`,
        url: pageUrl,
        inLanguage: locale,
        name: isPt
          ? "Academy — Célio Vieira (celiovieira)"
          : "Academy — Célio Vieira (celiovieira)",
        author: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      {
        "@type": "ItemList",
        name: isPt ? "Trilhas da Academy" : "Academy Curriculum Tracks",
        itemListElement: tracks.map((track, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Course",
            name: track.title[locale],
            description: track.description[locale],
            provider: { "@id": PERSON_ID },
            url: `${pageUrl}?track=${track.id}`,
            hasCourseInstance: lessons
              .filter((lesson) => lesson.trackId === track.id)
              .map((lesson) => ({
                "@type": "LearningResource",
                name: lesson.title[locale],
                url: toAbsoluteUrl(localizePath(`/academy/${lesson.slug}`, locale)),
              })),
          },
        })),
      },
      buildBreadcrumbNode(getAcademyIndexBreadcrumbs(locale)),
    ],
  };
}

export function buildAcademyLessonGraph(
  locale: SupportedLocale,
  lesson: AcademyLesson,
  track: AcademyTrack | undefined,
) {
  const lessonUrl = toAbsoluteUrl(localizePath(`/academy/${lesson.slug}`, locale));
  const title = lesson.title[locale];
  const summary = lesson.summary[locale];
  const isPublished = lesson.status === "published" && Boolean(lesson.youtubeId);

  const primaryResource =
    isPublished && lesson.youtubeId
      ? {
          "@type": "VideoObject",
          "@id": `${lessonUrl}#video`,
          name: title,
          description: summary,
          inLanguage: locale,
          thumbnailUrl: getYouTubeThumbnailUrl(lesson.youtubeId),
          embedUrl: getYouTubeEmbedUrl(lesson.youtubeId),
          contentUrl: getYouTubeWatchUrl(lesson.youtubeId),
          uploadDate: lesson.publishedAt,
          duration: `PT${lesson.estimatedMinutes}M`,
          author: { "@id": PERSON_ID },
          publisher: { "@id": PERSON_ID },
          isPartOf: { "@id": WEBSITE_ID },
        }
      : {
          "@type": "LearningResource",
          "@id": `${lessonUrl}#resource`,
          name: title,
          description: summary,
          inLanguage: locale,
          educationalLevel: lesson.level,
          timeRequired: `PT${lesson.estimatedMinutes}M`,
          url: lessonUrl,
          author: { "@id": PERSON_ID },
          isPartOf: { "@id": WEBSITE_ID },
          ...(track ? { hasPart: { "@type": "Course", name: track.title[locale] } } : {}),
        };

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonReferenceNode(),
      primaryResource,
      buildBreadcrumbNode(getAcademyLessonBreadcrumbs(locale, title, lessonUrl)),
    ],
  };
}

export function buildVenturesIndexGraph(locale: SupportedLocale) {
  const isPt = locale === "pt-BR";
  const pageUrl = toAbsoluteUrl(localizePath("/ventures", locale));

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonReferenceNode(),
      buildAldeonNode(locale),
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#ventures`,
        url: pageUrl,
        inLanguage: locale,
        name: isPt
          ? "Estudos de Caso Aldeon — Célio Vieira"
          : "Aldeon Venture Case Studies — Célio Vieira",
        description: isPt
          ? "Arquitetura de produção dos 10 produtos Aldeon desenvolvidos por Célio Vieira."
          : "Production architecture case studies across all 10 Aldeon products engineered by Célio Vieira.",
        author: { "@id": PERSON_ID },
        about: { "@id": ALDEON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      buildVenturesItemListNode(locale),
      buildBreadcrumbNode(getVenturesIndexBreadcrumbs(locale)),
    ],
  };
}

export function buildVentureDetailGraph(locale: SupportedLocale, venture: VentureSpec) {
  const pageUrl = toAbsoluteUrl(localizePath(`/ventures/${venture.slug}`, locale));
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonReferenceNode(),
      buildAldeonNode(locale),
      {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#software`,
        name: venture.name,
        description: venture.description[locale],
        applicationCategory: venture.applicationCategory,
        operatingSystem: venture.operatingSystem,
        url: venture.liveUrl,
        mainEntityOfPage: pageUrl,
        image: getVentureOgImageUrl(venture.slug),
        inLanguage: locale,
        featureList: venture.architectureHighlights[locale],
        keywords: venture.chips[locale].join(", "),
        author: { "@id": PERSON_ID },
        creator: { "@id": PERSON_ID },
        publisher: { "@id": ALDEON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        sameAs: venture.sameAs,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#venture-headline", "#venture-summary", "#tldr"],
        },
      },
      buildBreadcrumbNode(getVentureDetailBreadcrumbs(locale, venture)),
    ],
  };
}

export function buildTopicsIndexGraph(locale: SupportedLocale) {
  const isPt = locale === "pt-BR";
  const pageUrl = toAbsoluteUrl(localizePath("/topics", locale));
  const topics = getAllTopics();

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonReferenceNode(),
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#topics`,
        url: pageUrl,
        inLanguage: locale,
        name: isPt
          ? "Hubs de Tópicos em Engenharia — Célio Vieira"
          : "Engineering Pillar Topic Hubs — Célio Vieira",
        author: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      {
        "@type": "ItemList",
        name: isPt ? "Pilares de Engenharia" : "Engineering Pillars",
        itemListElement: topics.map((topic, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "CollectionPage",
            name: topic.title[locale],
            description: topic.subtitle[locale],
            url: toAbsoluteUrl(localizePath(`/topics/${topic.slug}`, locale)),
            about: topic.aboutEntities.map((entity) => ({
              "@type": "Thing",
              name: entity.name,
              sameAs: entity.sameAs,
            })),
          },
        })),
      },
      buildBreadcrumbNode(getTopicsIndexBreadcrumbs(locale)),
    ],
  };
}

export function buildTopicHubGraph(locale: SupportedLocale, topic: TopicHub, posts: BlogPost[]) {
  const isPt = locale === "pt-BR";
  const pageUrl = toAbsoluteUrl(localizePath(`/topics/${topic.slug}`, locale));

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteReferenceNode(),
      buildPersonReferenceNode(),
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#topic`,
        url: pageUrl,
        inLanguage: locale,
        name: topic.title[locale],
        description: clampMetaText(topic.description[locale], 158),
        image: getTopicOgImageUrl(topic.slug),
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        about: topic.aboutEntities.map((entity) => ({
          "@type": "Thing",
          name: entity.name,
          sameAs: entity.sameAs,
        })),
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#topic-headline", "#topic-summary", "#tldr"],
        },
      },
      {
        "@type": "ItemList",
        name: `${topic.title[locale]} — Articles`,
        itemListElement: posts.slice(0, 20).map((post, idx) => {
          const usePt = isPt && post.availableLocales?.includes("pt-BR");
          const postUrl = toAbsoluteUrl(
            usePt ? localizePath(`/blog/${post.slug}`, "pt-BR") : `/blog/${post.slug}`,
          );
          const localized = usePt ? post.translations?.["pt-BR"] : undefined;
          return {
            "@type": "ListItem",
            position: idx + 1,
            item: {
              "@type": post.source === "native" ? "TechArticle" : "BlogPosting",
              headline: localized?.title ?? post.title,
              url: postUrl,
              datePublished: post.date,
              author: { "@id": PERSON_ID },
            },
          };
        }),
      },
      buildBreadcrumbNode(getTopicDetailBreadcrumbs(locale, topic)),
    ],
  };
}

export function getOgLocale(locale: SupportedLocale): string {
  return locale === "pt-BR" ? "pt_BR" : "en_US";
}

export function getOgAlternateLocale(locale: SupportedLocale): string {
  return locale === "pt-BR" ? "en_US" : "pt_BR";
}

export interface RouteMetaOptions {
  title: string;
  ogTitle?: string;
  description: string;
  keywords?: string;
  author?: string;
  robots?: string;
  type?: "website" | "article" | "profile";
  canonicalUrl: string;
  enPath: string;
  ptPath?: string;
  locale: SupportedLocale;
  alternateLocale?: SupportedLocale;
  includePtAlternate?: boolean;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  extra?: MetaDescriptor[];
}

export function buildRouteMeta({
  title,
  ogTitle,
  description,
  keywords,
  author,
  robots = ROBOTS_INDEX,
  type = "website",
  canonicalUrl,
  enPath,
  ptPath,
  locale,
  alternateLocale,
  includePtAlternate = true,
  image = `${SITE_URL}/og.png`,
  imageWidth = 1200,
  imageHeight = 630,
  imageAlt,
  extra = [],
}: RouteMetaOptions): MetaDescriptor[] {
  const effectiveOgTitle = ogTitle ?? title;
  const effectiveOgLocale = alternateLocale ?? locale;
  const effectiveImageAlt = imageAlt ?? effectiveOgTitle;

  const entries: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    ...(keywords ? [{ name: "keywords", content: keywords }] : []),
    ...(author ? [{ name: "author", content: author }] : []),
    { name: "robots", content: robots },
    { property: "og:title", content: effectiveOgTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    ...extra,
    { property: "og:url", content: canonicalUrl },
    { property: "og:locale", content: getOgLocale(effectiveOgLocale) },
    ...(includePtAlternate
      ? [{ property: "og:locale:alternate", content: getOgAlternateLocale(effectiveOgLocale) }]
      : []),
    { property: "og:image", content: image },
    { property: "og:image:width", content: String(imageWidth) },
    { property: "og:image:height", content: String(imageHeight) },
    { property: "og:image:alt", content: effectiveImageAlt },
    { property: "og:site_name", content: PERSON_NAME },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@celio1878" },
    { name: "twitter:creator", content: "@celio1878" },
    { name: "twitter:title", content: effectiveOgTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: effectiveImageAlt },
    ...buildHreflangLinks({ enPath, ptPath, activeLocale: locale, includePtAlternate }),
  ];

  return entries;
}
