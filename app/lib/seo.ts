import type { AcademyLesson, AcademyTrack } from "./academy";
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl, getYouTubeWatchUrl } from "./academy";
import type { BlogPost, ResolvedBlogPost } from "./blog";
import { localizePath, SITE_URL, toAbsoluteUrl } from "./locale-routing";
import type { SupportedLocale } from "./profile-translations";

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const ALDEON_ID = "https://aldeon.app/#organization";

export const PERSON_NAME = "Célio Vieira";
export const PERSON_ALTERNATE_NAMES = [
  "Celio Vieira",
  "celiovieira",
  "celio_vieira",
  "celio1878",
  "Célio Vieira",
] as const;

export const OFFICIAL_SAME_AS = [
  "https://x.com/celio1878",
  "https://substack.com/@celio1878",
  "https://medium.com/@celio.vieira1878",
  "https://www.linkedin.com/in/celio-vieira",
  "https://github.com/Celio1878",
  "https://github.com/BeYourStories",
  "https://www.youtube.com/@celio_vieira",
  "https://www.twitch.tv/celio1878",
  "https://www.npmjs.com/~celio1878",
  "https://aldeon.app",
] as const;

export const ALDEON_SAME_AS = [
  "https://aldeon.app",
  "https://celiovieira.com/#ecosystem",
  "https://github.com/BeYourStories",
  "https://apps.apple.com/app/bys-be-your-stories/id6812739940",
  "https://apps.apple.com/app/pack/id6797659977",
  "https://apps.apple.com/app/tatu-design/id6812737660",
  "https://apps.apple.com/us/app/postshub/id6813979346",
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

export function getPostOgImageUrl(post: Pick<BlogPost, "slug" | "source" | "coverImage">): string {
  if (post.coverImage) return toAbsoluteUrl(post.coverImage);
  if (post.source === "native") return `${SITE_URL}/og/blog/${post.slug}.png`;
  return `${SITE_URL}/og.png`;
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
      { "@type": "PropertyValue", propertyID: "youtube", value: "@celio_vieira" },
      { "@type": "PropertyValue", propertyID: "handle", value: "@celio1878" },
      { "@type": "PropertyValue", propertyID: "linkedin", value: "celio-vieira" },
    ],
    knowsAbout: [...KNOWS_ABOUT_ENTITIES],
    knowsLanguage: ["en", "pt-BR"],
    founder: { "@id": ALDEON_ID },
    owns: { "@id": ALDEON_ID },
    brand: { "@id": ALDEON_ID },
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
    founder: { "@id": PERSON_ID },
    sameAs: [...ALDEON_SAME_AS],
    description: isPt
      ? "Estúdio autônomo de produtos e IA aplicada fundado por Célio Vieira (aldeon.app), operando SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design e PostHub."
      : "Autonomous multi-product venture studio and applied AI ecosystem founded by Célio Vieira (aldeon.app), operating SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, and PostHub.",
    disambiguatingDescription: isPt
      ? "Plataforma web e ecossistema de 8 produtos digitais em aldeon.app fundada por Célio Vieira (celiovieira.com) — distinta do app AldeOn de associações (aldeon-app.com) e do assistente pessoal aldeon.ai."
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
  const apps = [
    {
      name: "SwanGo",
      url: "https://aldeon.app/swango",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      description: isPt
        ? "Plataforma de inteligência de mercado B3 e controle financeiro com Medallion warehouse em dbt-core e BigQuery."
        : "B3 market intelligence and financial control platform powered by a 20-table dbt-core + BigQuery Medallion warehouse.",
    },
    {
      name: "RagOn",
      url: "https://aldeon.app/rag-on",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web, CLI",
      description: isPt
        ? "Estúdio gratuito de RAG air-gapped zero-leak com BM25 + 3-gramas em sub-2ms."
        : "Free air-gapped zero-leak RAG studio with sub-2ms BM25 + 3-gram retrieval playground and 7-file CLI.",
    },
    {
      name: "MemOn",
      url: "https://aldeon.app/mem-on",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web, CLI",
      description: isPt
        ? "Protocolo de governança determinística de memória para agentes de IA sob teto de 20KB."
        : "Deterministic AI engineering memory governance protocol, interactive stack composer, and <20KB linter.",
    },
    {
      name: "HandSpeak",
      url: "https://aldeon.app/handspeak",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      description: isPt
        ? "Tradução de Libras em tempo real com visão 3D a 60 FPS, tutor WebGL e chamadas WebRTC."
        : "Real-time 60 FPS 3D Libras sign language translation, WebGL tutor, Gemini translation, and P2P WebRTC video.",
    },
    {
      name: "Be Your Stories (BYS)",
      url: "https://aldeon.app/bys",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web, iOS, Android",
      description: isPt
        ? "Plataforma multiplataforma de leitura offline-first, tradução de capítulos e audiolivros."
        : "Cross-platform offline-first digital reading, chapter translation, Meilisearch discovery, and AWS Polly audiobooks.",
      sameAs: [
        "https://apps.apple.com/app/bys-be-your-stories/id6812739940",
        "https://play.google.com/apps/testing/com.aldeon.bys",
      ],
    },
    {
      name: "Pack",
      url: "https://aldeon.app/pack",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web, iOS, Android",
      description: isPt
        ? "Automação de portaria de condomínios e controle de encomendas com OCR multimodal."
        : "Condominium mailroom parcel logistics powered by sub-1.2s Gemini multimodal OCR and QR/PIN handover.",
      sameAs: [
        "https://apps.apple.com/app/pack/id6797659977",
        "https://play.google.com/apps/testing/com.aldeon.pack",
      ],
    },
    {
      name: "TATU Design",
      url: "https://aldeon.app/tatu",
      applicationCategory: "DesignApplication",
      operatingSystem: "Web, iOS, Android",
      description: isPt
        ? "Estúdio de stencils de tatuagem por IA e projeção anatômica em AR a 60 FPS."
        : "AI tattoo stencil studio with multi-style generation, 60 FPS AR camera skin-lock, and 4K thermal export.",
      sameAs: [
        "https://apps.apple.com/app/tatu-design/id6812737660",
        "https://play.google.com/apps/testing/com.aldeon.tatu",
      ],
    },
    {
      name: "PostHub",
      url: "https://aldeon.app/postshub",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, iOS, Android",
      description: isPt
        ? "Pipeline autônomo de distribuição de conteúdo em 5 redes sociais com AWS Step Functions."
        : "Autonomous 5-platform social publishing pipeline orchestrated by AWS Step Functions with KMS isolation.",
      sameAs: [
        "https://apps.apple.com/us/app/postshub/id6813979346",
        "https://play.google.com/apps/testing/com.aldeon.posthub",
      ],
    },
  ];

  const tools = [
    {
      "@type": "SoftwareSourceCode",
      name: "@celio1878/express-app-builder",
      url: "https://www.npmjs.com/package/@celio1878/express-app-builder",
      codeRepository: "https://github.com/Celio1878/express-app-builder",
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
  ];

  return {
    "@type": "ItemList",
    name: isPt ? "Produtos do Ecossistema Aldeon" : "Aldeon Ecosystem Products & Tools",
    itemListElement: [
      ...apps.map((app, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "SoftwareApplication",
          name: app.name,
          url: app.url,
          applicationCategory: app.applicationCategory,
          operatingSystem: app.operatingSystem,
          description: app.description,
          author: { "@id": PERSON_ID },
          publisher: { "@id": ALDEON_ID },
          ...(app.sameAs ? { sameAs: app.sameAs } : {}),
        },
      })),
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
      buildBreadcrumbNode([
        { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
        { name: isPt ? "Sobre Célio Vieira" : "About Célio Vieira", url: pageUrl },
      ]),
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
      buildBreadcrumbNode([
        { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
        { name: isPt ? "Blog & Blueprints" : "Blog & Blueprints", url: pageUrl },
      ]),
    ],
  };
}

export function buildBlogPostGraph(
  locale: SupportedLocale,
  post: BlogPost,
  resolved: ResolvedBlogPost,
  canonicalUrl: string,
) {
  const isPt = locale === "pt-BR";
  const blogIndexUrl = toAbsoluteUrl(localizePath("/blog", locale));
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
        keywords: post.tags.join(", "),
        articleSection: post.tags[0] ?? "Software Architecture",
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
          cssSelector: ["h1", "#article-summary", "#article-content h2"],
        },
        ...(post.canonicalUrl ? { isBasedOn: post.canonicalUrl, sameAs: [post.canonicalUrl] } : {}),
      },
      buildBreadcrumbNode([
        { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
        { name: "Blog", url: blogIndexUrl },
        { name: resolved.title, url: canonicalUrl },
      ]),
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
      buildBreadcrumbNode([
        { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
        { name: "Academy", url: pageUrl },
      ]),
    ],
  };
}

export function buildAcademyLessonGraph(
  locale: SupportedLocale,
  lesson: AcademyLesson,
  track: AcademyTrack | undefined,
) {
  const isPt = locale === "pt-BR";
  const lessonUrl = toAbsoluteUrl(localizePath(`/academy/${lesson.slug}`, locale));
  const academyUrl = toAbsoluteUrl(localizePath("/academy", locale));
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
      buildBreadcrumbNode([
        { name: isPt ? "Início" : "Home", url: toAbsoluteUrl(localizePath("/", locale)) },
        { name: "Academy", url: academyUrl },
        { name: title, url: lessonUrl },
      ]),
    ],
  };
}

export function getOgLocale(locale: SupportedLocale): string {
  return locale === "pt-BR" ? "pt_BR" : "en_US";
}

export function getOgAlternateLocale(locale: SupportedLocale): string {
  return locale === "pt-BR" ? "en_US" : "pt_BR";
}
