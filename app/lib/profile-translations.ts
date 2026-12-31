export type SupportedLocale = "en" | "pt-BR";

export type Dictionary = {
  nav: {
    home: string;
    ecosystem: string;
    capabilities: string;
    ventures: string;
    topics: string;
    blog: string;
    academy: string;
    about: string;
    contact: string;
    primary: string;
    toggleLanguage: string;
    switchLanguage: string;
  };
  hero: {
    title: string;
    role: string;
    identityHandles: string;
    tagline: string;
    bio: string;
    chips: string[];
    ctaEcosystem: string;
    ctaBlog: string;
    ctaContact: string;
  };
  meta: {
    homeTitle: string;
    homeDescription: string;
    homeKeywords: string;
    blogTitle: string;
    blogDescription: string;
    academyTitle: string;
    academyDescription: string;
    venturesTitle: string;
    venturesDescription: string;
    topicsTitle: string;
    topicsDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    notFoundTitle: string;
    errorTitle: string;
  };
  ui: {
    openMenu: string;
    closeMenu: string;
    copied: string;
    skipToMain: string;
    copyCode: string;
    codeCopied: string;
    linkToSection: string;
    mainContent: string;
    emailLabel: string;
  };
  ecosystem: {
    heading: string;
    subheading: string;
    aldeonTitle: string;
    aldeonTagline: string;
    aldeonDescription: string;
    aldeonChips: string[];
    visitAldeon: string;
    openSourceHubCta: string;
    architectureDeepDive: string;
    productsHeading: string;
    platformBadge: string;
    fintechBadge: string;
    consumerBadge: string;
    logisticsBadge: string;
    creativeBadge: string;
    marketingBadge: string;
    accessibilityBadge: string;
    governanceBadge: string;
    ragBadge: string;
    voiceAiBadge: string;
    videoProductionBadge: string;
    openSourceBadge: string;
    cloudInfraBadge: string;
    speakonTitle: string;
    speakonTagline: string;
    speakonDescription: string;
    speakonMeta: string;
    speakonChips: string[];
    desktopSetupApp: string;
    credentialsGuide: string;
    githubMobileRepo: string;
    githubServicesRepo: string;
    swangoTitle: string;
    swangoTagline: string;
    swangoDescription: string;
    swangoMeta: string;
    swangoChips: string[];
    ragonTitle: string;
    ragonTagline: string;
    ragonDescription: string;
    ragonMeta: string;
    ragonChips: string[];
    ragStudioApp: string;
    memonTitle: string;
    memonTagline: string;
    memonDescription: string;
    memonMeta: string;
    memonChips: string[];
    bysTitle: string;
    bysTagline: string;
    bysDescription: string;
    bysMeta: string;
    bysChips: string[];
    webApp: string;
    iosApp: string;
    androidBetaApp: string;
    simulatorApp: string;
    academyApp: string;
    stackComposerApp: string;
    deepDive: string;
    caseStudyCta: string;
    allVenturesCta: string;
    packTitle: string;
    packTagline: string;
    packDescription: string;
    packMeta: string;
    packChips: string[];
    tatuTitle: string;
    tatuTagline: string;
    tatuDescription: string;
    tatuMeta: string;
    tatuChips: string[];
    postsTitle: string;
    postsTagline: string;
    postsDescription: string;
    postsMeta: string;
    postsChips: string[];
    handspeakTitle: string;
    handspeakTagline: string;
    handspeakDescription: string;
    handspeakMeta: string;
    handspeakChips: string[];
    videonTitle: string;
    videonTagline: string;
    videonDescription: string;
    videonMeta: string;
    videonChips: string[];
    videoGuideApp: string;
    appBuilderTitle: string;
    appBuilderTagline: string;
    appBuilderDescription: string;
    cdkFactoryTitle: string;
    cdkFactoryTagline: string;
    cdkFactoryDescription: string;
    npmPackageLabel: string;
    viewNpm: string;
    viewRepo: string;
  };
  capabilities: {
    badge: string;
    heading: string;
    subheading: string;
    items: Array<{
      title: string;
      description: string;
      tags: string[];
    }>;
  };
  latestInsights: {
    heading: string;
    subheading: string;
    viewAll: string;
    readArticle: string;
  };
  blog: {
    title: string;
    subtitle: string;
    knowledgeHub: string;
    searchPlaceholder: string;
    filterAll: string;
    filterAllSources: string;
    filterBlueprints: string;
    filterSubstack: string;
    readTime: string;
    backToBlog: string;
    share: string;
    shareOnX: string;
    shareOnLinkedIn: string;
    shareArticle: string;
    copyLink: string;
    noPostsFound: string;
    substackBanner: string;
    substackText: string;
    substackCta: string;
    substackPublication: string;
    words: string;
    tableOfContents: string;
    keySections: string;
    sourceBlueprint: string;
    sourceSubstack: string;
    blueprintBadge: string;
    substackBadge: string;
    readingProgress: string;
    originallyPublished: string;
    readOnSubstack: string;
    openOnSubstack: string;
    authorRole: string;
    authorBio: string;
    relatedTitle: string;
    viewAllCount: string;
    read: string;
    aboutLink: string;
    clearSearch: string;
    resetFilters: string;
    mediumCta: string;
    mediumLabel: string;
    bilingualBadge: string;
    englishOnlyBadge: string;
    englishOnlyNoticeTitle: string;
    englishOnlyNoticeText: string;
    tldrTitle: string;
    tldrBadge: string;
    exploreTopicsTitle: string;
    topicHubLabel: string;
  };
  venturesPage: {
    badge: string;
    title: string;
    subtitle: string;
    backToVentures: string;
    backToHome: string;
    problemHeading: string;
    architectureHeading: string;
    stackHeading: string;
    linksHeading: string;
    blueprintsHeading: string;
    topicsHeading: string;
    academyHeading: string;
    caseStudyCta: string;
    liveProductCta: string;
    authorLabel: string;
    openSourceTitle: string;
    openSourceSubtitle: string;
    openSourceHubLink: string;
    copyClone: string;
    copied: string;
    servicesRepoShort: string;
    mobileRepoShort: string;
  };
  topicsPage: {
    badge: string;
    title: string;
    subtitle: string;
    backToTopics: string;
    exploreBlog: string;
    tldrTitle: string;
    entitiesHeading: string;
    venturesHeading: string;
    academyHeading: string;
    articlesHeading: string;
    viewPillar: string;
    articlesCount: string;
  };
  academy: {
    badge: string;
    title: string;
    subtitle: string;
    youtubeChannelBadge: string;
    youtubeBannerTitle: string;
    youtubeBannerText: string;
    youtubeSubscribeCta: string;
    searchPlaceholder: string;
    clearSearch: string;
    resetFilters: string;
    allTracks: string;
    allLevels: string;
    levels: {
      foundations: string;
      intermediate: string;
      advanced: string;
    };
    statusPublished: string;
    statusUpcoming: string;
    minutesLabel: string;
    lessonsCount: string;
    watchLesson: string;
    previewSyllabus: string;
    watchOnYouTube: string;
    playVideoAria: string;
    upcomingStageTitle: string;
    upcomingStageText: string;
    upcomingNotifyCta: string;
    backToAcademy: string;
    outcomesTitle: string;
    chaptersTitle: string;
    companionBlueprintsTitle: string;
    relatedLessonsTitle: string;
    trackLabel: string;
    levelLabel: string;
    durationLabel: string;
    statusLabel: string;
    noLessonsFound: string;
    homeBadge: string;
    homeHeading: string;
    homeSubheading: string;
    homeViewAll: string;
    shareLesson: string;
    shareOnX: string;
    shareOnLinkedIn: string;
    copyLink: string;
    share: string;
  };
  about: {
    heading: string;
    roleBadge: string;
    identityHandles: string;
    missionParagraphs: string[];
    heroCtas: {
      ventures: string;
      blog: string;
      academy: string;
    };
    stats: {
      liveProducts: string;
      liveProductsSub: string;
      openSourceRepos: string;
      openSourceReposSub: string;
      technicalArticles: string;
      technicalArticlesSub: string;
      academyTracks: string;
      academyTracksSub: string;
    };
    thesisBadge: string;
    thesisTitle: string;
    thesisSubtitle: string;
    thesisPillars: Array<{
      badge: string;
      title: string;
      desc: string;
      tags: string[];
    }>;
    buildingTitle: string;
    buildingSubtitle: string;
    aldeonLead: {
      badge: string;
      title: string;
      summary: string;
      exploreVentures: string;
      visitAldeon: string;
    };
    buildingVentures: Array<{
      slug: string;
      badge: string;
      name: string;
      summary: string;
    }>;
    viewCaseStudy: string;
    principlesTitle: string;
    principles: Array<{
      title: string;
      desc: string;
    }>;
    faqBadge: string;
    faqTitle: string;
    faqSubtitle: string;
    faqItems: Array<{
      question: string;
      answer: string;
    }>;
    collaborateTitle: string;
    collaborateItems: Array<{
      title: string;
      desc: string;
    }>;
    socialsTitle: string;
    socialsText: string;
    aldeonProfileLabel: string;
  };
  contact: {
    heading: string;
    subheading: string;
    directNetwork: string;
    emailAddress: string;
    linkedIn: string;
    gitHub: string;
    youTube: string;
    xTwitter: string;
    substack: string;
    twitch: string;
    medium: string;
  };
  footer: {
    rights: string;
    aldeonProfile: string;
    openSourceHub: string;
    siteSource: string;
  };
  errors: {
    notFoundTitle: string;
    notFoundText: string;
    errorTitle: string;
    errorText: string;
    unknownError: string;
    backHome: string;
    stackTrace: string;
  };
};

export const dictionaries: Record<SupportedLocale, Dictionary> = {
  en: {
    nav: {
      home: "Home",
      ecosystem: "Aldeon Ecosystem",
      capabilities: "Capabilities",
      ventures: "Ventures",
      topics: "Topics",
      blog: "Blog",
      academy: "Academy",
      about: "About",
      contact: "Let's Talk",
      primary: "Primary navigation",
      toggleLanguage: "Toggle language",
      switchLanguage: "Switch language between English and Portuguese",
    },
    hero: {
      title: "Célio Vieira",
      role: "Founder, AI & Data Engineer",
      identityHandles: "celiovieira · celio_vieira · aldeon.app/celio-vieira · @celio1878",
      tagline: "Architecting AI Systems, Lakehouses & Distributed Cloud Engines",
      bio: "Célio Vieira is a Founder, AI & Data Engineer building the Aldeon venture ecosystem (aldeon.app) — applied AI pipelines, zero-cloud desktop/mobile AI across SpeakOn, PostHub, SwanGo, and VideOn, air-gapped RAG (RagOn), agent memory governance (MemOn), DuckDB + Spark/Iceberg lakehouses, and 10 production software products.",
      chips: ["Applied AI & RAG", "Lakehouses & Spark", "System Architecture", "FullStack Systems"],
      ctaEcosystem: "Explore Aldeon Ecosystem",
      ctaBlog: "Read Discoveries",
      ctaContact: "Get in Touch",
    },
    meta: {
      homeTitle: "Célio Vieira — Founder, AI & Data Engineer",
      homeDescription:
        "Célio Vieira — Founder, AI & Data Engineer building applied AI, lakehouses & Aldeon (aldeon.app).",
      homeKeywords:
        "Célio Vieira, Celio Vieira, celiovieira, celio_vieira, celio1878, aldeon, aldeon.app, founder, ai engineer, data engineer, lakehouse, apache iceberg, spark, rag, dbt, bigquery, aws, systems architecture",
      blogTitle: "Knowledge Hub",
      blogDescription:
        "Engineering blueprints, AI architectures, lakehouses & product systems by Célio Vieira.",
      academyTitle: "Academy",
      academyDescription:
        "Engineering video courses on YouTube (@celio_vieira) covering local AI, Medallion lakehouses, distributed cloud & Aldeon by Célio Vieira.",
      venturesTitle: "Aldeon Ventures & Case Studies",
      venturesDescription:
        "Architecture case studies for all 10 Aldeon products by Célio Vieira: SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, BYS, Pack, TATU, PostHub, and VideOn.",
      topicsTitle: "Engineering Pillar Topics",
      topicsDescription:
        "Curated technical pillars by Célio Vieira covering Applied AI & RAG, Data Lakehouses, Distributed Cloud, and Cross-Platform Engineering.",
      aboutTitle: "About Célio Vieira — AI & Data Engineer",
      aboutDescription:
        "Célio Vieira (celiovieira · @celio_vieira) is a Founder, AI & Data Engineer building applied AI systems, lakehouses & Aldeon (aldeon.app).",
      notFoundTitle: "Page Not Found",
      errorTitle: "Error",
    },
    ui: {
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      copied: "Copied!",
      skipToMain: "Skip to main content",
      copyCode: "Copy code",
      codeCopied: "Copied!",
      linkToSection: "Link to section",
      mainContent: "Main content",
      emailLabel: "Email",
    },
    ecosystem: {
      heading: "The Aldeon Ecosystem",
      subheading:
        "Aldeon (aldeon.app) is my venture engineered to build, launch, and operate autonomous digital products, consumer mobile apps, and applied AI engines.",
      aldeonTitle: "Aldeon Venture Studio",
      aldeonTagline: "Autonomous Multi-Product Venture Ecosystem & Applied AI Studio",
      aldeonDescription:
        "Serving as the central web platform, domain-sliced React Router 7 Edge SSR host (TypeScript 7 + Biome), and orchestration layer for 10 autonomous products, AI-driven automation, and multi-cloud backends.",
      aldeonChips: [
        "10 Active Products",
        "Vercel Edge SSR (gru1)",
        "TypeScript 7 • Biome",
        "DuckDB • Spark • Iceberg",
        "AWS • GCP • dbt-duckdb",
        "SpeakOn, PostHub, SwanGo & VideOn Apache-2.0",
      ],
      visitAldeon: "Visit aldeon.app",
      openSourceHubCta: "Open-Source Hub",
      architectureDeepDive: "Architecture Deep-Dive",
      productsHeading: "Active Ventures & Child Applications",
      platformBadge: "Platform",
      fintechBadge: "FinTech & Medallion Data Warehouse",
      consumerBadge: "Live Consumer App",
      logisticsBadge: "Logistics & PropTech",
      creativeBadge: "Creative AI & AR Studio",
      marketingBadge: "Local-First Publishing & AI",
      accessibilityBadge: "Accessibility & 3D Vision AI",
      governanceBadge: "AI Engineering & Dev Governance",
      ragBadge: "Air-Gapped AI RAG",
      voiceAiBadge: "Local-First Voice AI & Mandarin Studio",
      videoProductionBadge: "Zero-Cloud AI Video Studio",
      openSourceBadge: "Open-Source Tool",
      cloudInfraBadge: "Cloud Infrastructure",
      speakonTitle: "SpeakOn",
      speakonTagline:
        "100% free open-source local-first Voice AI language tutor & Mandarin Studio across Web, Desktop & Mobile.",
      speakonDescription:
        "Apache-2.0 open-source voice AI tutor pairing a zero-backend React Router 7 web studio + desktop FastAPI GPU orchestrator (faster-whisper, Ollama, Kokoro-82M, Piper, Silero VAD) with a 100% standalone on-device Expo SDK 58 mobile app (llama.rn, whisper.rn, Sherpa-ONNX neural voice packs, adaptive VAD) and offline Mandarin Studio (stroke-order canvas, DTW lookup, graded readers, FSRS).",
      speakonMeta: "Apache-2.0 OSS • Desktop + Mobile",
      speakonChips: [
        "llama.rn + whisper.rn",
        "Kokoro-82M & Piper Neural TTS",
        "Adaptive Silero VAD",
        "Mandarin Studio + FSRS",
        "Expo SDK 58 + SQLite WAL",
        "$0 / 100% Local AI",
      ],
      desktopSetupApp: "Desktop Setup",
      credentialsGuide: "Credentials Manual",
      githubMobileRepo: "Mobile Repo",
      githubServicesRepo: "Services Repo",
      swangoTitle: "SwanGo",
      swangoTagline:
        "Zero-cloud Apache-2.0 dbt-duckdb Medallion warehouse, Ollama/WebGPU AI & local ML Workbench.",
      swangoDescription:
        '100% free zero-cloud financial data engineering, interactive dashboards, local AI & ML workbench across Web, Desktop Loopback (127.0.0.1:8020), and Expo SDK 58 Mobile 1.0.0 (public Apache-2.0 swango-services & swango-mobile repos with gitleaks & zero-PII CI): embedded 20-model dbt-duckdb warehouse (49/49 tests) + read-only SQL Workbench, Ollama (100/100 Numeric & CVM Res. 20 Critic) & WebGPU copilots, scikit-learn & Browser-TS ML Lab, "Can I Buy?" CDI NPV, DARF 6015, and stateless #v1= share links.',
      swangoMeta: "Apache-2.0 Public OSS • dbt-duckdb + ML",
      swangoChips: [
        "100% Free Apache-2.0",
        "dbt-duckdb (49/49 Tests)",
        "scikit-learn + Browser ML",
        "Ollama & WebGPU (100/100 Critic)",
        "Zero-Leak Public Repos",
        "#v1= Stateless Share Links",
      ],
      ragonTitle: "RagOn (rag-on)",
      ragonTagline:
        "Free air-gapped zero-leak RAG studio, 6-stage BM25 + 3-gram X-Ray & 7-file cross-stack CLI.",
      ragonDescription:
        "100% free open developer product sharing Aldeon's air-gapped RAG architecture: live 6-stage BM25 + 3-gram X-Ray playground (<2ms retrieval, $0 LLM cost), client-side JSON corpus Zero-Leak auditor with 1-click Auto-Sanitize, 7-file cross-stack starter kit (init-rag-on.mjs), FNV-1a hashed client guardrails, and AP-RAG-01..08 anti-pattern registry.",
      ragonMeta: "Air-Gapped Studio • 7-File CLI • $0 RAG",
      ragonChips: [
        "<2ms BM25 + 3-Gram",
        "$0 Extractive RAG",
        "6-Stage X-Ray Playground",
        "Corpus Zero-Leak Auditor",
        "FNV-1a Hashed Guardrails",
        "init-rag-on.mjs",
      ],
      ragStudioApp: "RAG Studio & X-Ray",
      memonTitle: "MemOn (mem-on)",
      memonTagline:
        "Reusable AI engineering memory governance, project bootstrapper CLI & client-side <20KB linter.",
      memonDescription:
        "Open developer governance protocol (formerly OnMemory) and portable zero-dependency CLI (init-mem-on.mjs) that bootstraps new software products with locked stack boundaries and 5-field anti-pattern guardrails while auditing repositories under a strict <20KB zero-leak memory ceiling (-83.6% token overhead).",
      memonMeta: "Web Linter • Portable CLI • CI Gate",
      memonChips: [
        "<20KB Memory Ceiling",
        "-83.6% Token Savings",
        "5-Field Anti-Patterns",
        "Stack Composer & Linter",
        "Zero-Leak Security CI",
        "init-mem-on.mjs",
      ],
      bysTitle: "Be Your Stories (BYS)",
      bysTagline:
        "Cross-platform storytelling, chapter translation & audiobooks on Web, iOS, and Android.",
      bysDescription:
        "Digital reading and collaborative publishing platform featuring 4 distraction-free reader themes, zero paywalled chapters, built-in chapter translation, sub-15ms Meilisearch indexing, AWS Polly audiobook narration, instant PIX Pro checkout, and apps on App Store & Google Play.",
      bysMeta: "iOS • Android Beta • Web",
      bysChips: [
        "Expo SDK 57",
        "Offline-First",
        "Chapter Translation",
        "Meilisearch (<15ms)",
        "AWS Polly + PIX Pro",
      ],
      webApp: "Web Application",
      iosApp: "App Store (iOS)",
      androidBetaApp: "Google Play (Beta)",
      simulatorApp: "6-Stage Simulator",
      academyApp: "Academy",
      stackComposerApp: "Stack Composer & Linter",
      deepDive: "Deep-Dive",
      caseStudyCta: "Case Study",
      allVenturesCta: "All Venture Case Studies",
      packTitle: "Pack",
      packTagline:
        "Mailroom automation & sub-1.2s Gemini 3.8 Flash OCR delivery control for residential communities.",
      packDescription:
        "Condominium mailroom logistics app featuring sub-1.2s Gemini 3.8 Flash OCR parsing (99.4% accuracy, -65% dwell), Legend-State v3 local-first reactivity, dynamic QR/PIN handover, automated 48h EventBridge reminders, and live iOS App Store & Android Beta apps.",
      packMeta: "iOS • Android Beta • Web",
      packChips: [
        "Gemini 3.8 Flash (<1.2s)",
        "Legend-State v3",
        "Expo SDK 57",
        "DynamoDB + Firestore",
        "EventBridge 48h",
        "Terraform",
      ],
      tatuTitle: "TATU Design",
      tatuTagline: "AI tattoo stencil studio, 60 FPS AR skin projection & thermal export engine.",
      tatuDescription:
        "Design studio app empowering tattoo artists with Gemini 3.8 Flash multi-style AI stencil generation (line-art, blackwork, fine-line), 60 FPS AR camera skin-lock projection, and 4K thermal PNG export on Web, iOS, and Android.",
      tatuMeta: "iOS • Android Beta • Web",
      tatuChips: [
        "60 FPS AR Skin-Lock",
        "Sobel/Bayer Stencils",
        "Gemini 3.8 Flash",
        "Expo SDK 57",
        "4K Thermal Export",
      ],
      postsTitle: "PostHub",
      postsTagline:
        "100% free Apache-2.0 zero-cloud 5-network publishing studio across Desktop, Web & Mobile.",
      postsDescription:
        "Apache-2.0 open-source publishing studio (public postshub-services & posts-mobile repos) uniting a loopback FastAPI + SQLite WAL Desktop Orchestrator (OS Keyring Fernet vault, two-lane Ollama, FLUX.1-schnell covers, Local RAG & 0–100 Editorial Critic) with Standalone Web Draft Mode (/postshub/guide Credentials Manual) and hardened Expo SDK 58 Mobile (Qwen3-4B, SmolVLM2-500M & BYO OAuth HTTPS bridge) for LinkedIn, X, Substack, Facebook, and Instagram.",
      postsMeta: "Apache-2.0 Public OSS • Desktop + Mobile",
      postsChips: [
        "100% Free Apache-2.0",
        "FastAPI + Ollama + Diffusers",
        "Expo SDK 58 (Qwen3-4B + SmolVLM2)",
        "Bilingual Credentials Manual",
        "OS Keyring + Zero-Leak CI",
        "5 Social Networks",
      ],
      handspeakTitle: "HandSpeak",
      handspeakTagline:
        "Real-time 60 FPS 3D Libras translation, A–Z & 0–10 WebGL tutor & P2P video calls.",
      handspeakDescription:
        "Accessible communication platform featuring 60 FPS MediaPipe 3D hand tracking (<16ms local WASM latency), A–Z & 0–10 Three.js WebGL anatomical tutor, Practice Mode scoring, Gemini 3.8 Flash contextual translation, conversation history persistence, 5-track Bilingual Libras Academy, and encrypted PeerJS WebRTC video calls on GCP Cloud Run.",
      handspeakMeta: "Web 3D Studio • GCP Cloud Run",
      handspeakChips: [
        "60 FPS 3D Tracking",
        "A-Z & 0-10 WebGL Tutor",
        "Gemini 3.8 Flash",
        "5-Track Libras Academy",
        "PeerJS WebRTC P2P",
        "GCP Cloud Run",
      ],
      videonTitle: "VideOn",
      videonTagline:
        "100% free Apache-2.0 zero-cloud AI video editing & post-production studio (8 recipes, NLE, 1080p60/1440p60).",
      videonDescription:
        "Apache-2.0 local-first post-production studio (public videon-services repo) uniting a functional-first FastAPI + SQLite WAL orchestrator (Alembic 0001–0008, 59 paths / 66 ops + 1 WS, 7-language Kokoro-82M/Piper TTS dubbing, hybrid qwen3.5:9b CLIP Workout Set Deck, Computer Media Explorer, deterministic natural clip ordering) with a 7-bay browser NLE (dedicated 7-language Thumbnails Studio bay, 250ms WebP preview, set-primary preservation), 8 declarative Edit Recipes, 0-VRAM libvidstab, .otio/.fcpxml/.mlt exports, and 11-chapter /videon/guide.",
      videonMeta: "Apache-2.0 Public OSS • Local GPU Studio",
      videonChips: [
        "100% Free Apache-2.0",
        "8 Recipes & 8 LUTs",
        "Browser NLE + .MOV HDR",
        "1080p60 / 1440p60",
        "7-Platform Thumbnails",
        "OTIO / Resolve / Kdenlive",
      ],
      videoGuideApp: "Operator Guide",
      appBuilderTitle: "NodeJS App Builder",
      appBuilderTagline: "Microservices CLI generator & clean architecture template on npm.",
      appBuilderDescription:
        "Developer productivity tool downloaded on npm to scaffold production-ready Node.js APIs with clean architecture, strict linting, Docker orchestration, and automated CI test suites.",
      cdkFactoryTitle: "AWS CDK Factory",
      cdkFactoryTagline: "Infrastructure as Code framework for automated landing zones.",
      cdkFactoryDescription:
        "Modular AWS CDK constructs and deployment pipelines automating multi-account cloud topologies, lakehouses, and container clusters with enterprise guardrails.",
      npmPackageLabel: "npm package",
      viewNpm: "View Package",
      viewRepo: "Source Code",
    },
    capabilities: {
      badge: "Technical Pillars",
      heading: "AI & Data Engineering Pillars",
      subheading:
        "Where applied AI and data systems meet robust system architecture and full-stack execution.",
      items: [
        {
          title: "Applied AI & Private LLM Systems",
          description:
            "Architecting zero-leakage air-gapped RAG pipelines (RagOn, <2ms BM25 + 3-gram), local quantized inference (Ollama, OpenCode, Qwen 3.5, Qwen3-Coder), local voice & video AI studios (SpeakOn, VideOn with faster-whisper & FFmpeg), deterministic agent memory governance (MemOn, <20KB), and autonomous multi-step workflows.",
          tags: [
            "RagOn (<2ms RAG)",
            "MemOn (<20KB)",
            "Local LLMs (Ollama)",
            "OpenCode + Qwen 3.5",
            "Multimodal Vision/OCR",
            "FNV-1a Guardrails",
            "HuggingFace",
            "Agentic Loops",
          ],
        },
        {
          title: "Lakehouses, DuckDB & Data Engineering",
          description:
            "Designing high-throughput streaming and batch lakehouses (Apache Spark, Apache Iceberg) and embedded zero-cloud Medallion warehouses (dbt-duckdb, SQLite WAL, read-only SQL + scikit-learn ML) alongside cloud BigQuery pipelines handling billions of events with ACID transactions.",
          tags: [
            "Apache Spark",
            "Apache Iceberg",
            "dbt-duckdb (49/49 Tests)",
            "scikit-learn Local ML",
            "BigQuery Medallion",
            "Kafka",
            "Airflow",
            "AWS Glue",
          ],
        },
        {
          title: "Distributed System Architecture",
          description:
            "Building resilient event-driven architectures, domain-driven design (DDD), deterministic quantitative & stress-test engines, KMS envelope tenant isolation, automated landing zones, and cloud FinOps governance.",
          tags: [
            "System Design",
            "Event-Driven",
            "Quantitative Engines",
            "AWS Step Functions",
            "GCP Cloud Run",
            "Terraform IaC",
            "KMS Envelope Isolation",
            "FinOps",
          ],
        },
        {
          title: "Full-Stack Product Engineering",
          description:
            "End-to-end software delivery from customer validation to high-velocity MVP and scaled multi-platform systems across Web, iOS, and Android with TypeScript 7, Biome, 60 FPS WebGL/AR, AST-verified zero-hardcode i18n, and strict SSR budgets.",
          tags: [
            "React 19",
            "React Router SSR",
            "React Native (Expo 57/58)",
            "TypeScript 7 & Biome",
            "Three.js / WebGL",
            "WebRTC P2P",
            "Tailwind CSS",
          ],
        },
      ],
    },
    latestInsights: {
      heading: "Discoveries & Knowledge",
      subheading:
        "Architectural blueprints, AI experiments, and lessons from building scalable systems.",
      viewAll: "View All Articles",
      readArticle: "Read Article",
    },
    blog: {
      title: "Knowledge Hub & Discoveries",
      subtitle:
        "Practical engineering blueprints, architectural decisions, and product experiments from the field.",
      knowledgeHub: "Knowledge Hub",
      searchPlaceholder: "Search {count} articles by topic, architecture, or keywords...",
      filterAll: "All Topics",
      filterAllSources: "All Articles",
      filterBlueprints: "Engineering Blueprints",
      filterSubstack: "Substack Dispatches",
      readTime: "min read",
      backToBlog: "Back to Articles",
      share: "Share",
      shareOnX: "Share on X",
      shareOnLinkedIn: "Share on LinkedIn",
      shareArticle: "Share article",
      copyLink: "Copy Link",
      noPostsFound: "No articles found matching your criteria.",
      substackBanner: "Weekly AI & Data Engineering Dispatches",
      substackText:
        "Join my Substack publication for in-depth technical breakdowns, applied AI architectures, and venture building insights.",
      substackCta: "Read & Subscribe on Substack",
      substackPublication: "Substack Publication",
      words: "words",
      tableOfContents: "Table of Contents",
      keySections: "Key Sections",
      sourceBlueprint: "Blueprint",
      sourceSubstack: "Substack",
      blueprintBadge: "Engineering Blueprint",
      substackBadge: "Substack Dispatch",
      readingProgress: "Reading Progress",
      originallyPublished: "Originally published on Substack",
      readOnSubstack: "Read on Substack",
      openOnSubstack: "Open original on Substack",
      authorRole: "Founder & Architect",
      authorBio:
        "Engineering applied AI systems, distributed cloud platforms, and the Aldeon umbrella venture ecosystem.",
      relatedTitle: "Related Technical Dispatches",
      viewAllCount: "View all {count}",
      read: "Read",
      aboutLink: "About",
      clearSearch: "Clear",
      resetFilters: "Reset filters",
      mediumCta: "Read on Medium",
      mediumLabel: "Medium",
      bilingualBadge: "EN / PT-BR",
      englishOnlyBadge: "EN",
      englishOnlyNoticeTitle: "Canonical English Dispatch (Substack)",
      englishOnlyNoticeText:
        "This external Substack article is displayed in its original English edition. All 41 native Engineering Blueprints are fully available in English and Brazilian Portuguese.",
      tldrTitle: "Key Takeaways (TL;DR)",
      tldrBadge: "Summary",
      exploreTopicsTitle: "Explore Engineering Pillars",
      topicHubLabel: "Topic Pillar",
    },
    venturesPage: {
      badge: "Aldeon Venture Architecture",
      title: "Aldeon Venture Case Studies",
      subtitle:
        "Production architecture deep-dives, stack decisions, and operating metrics across all 10 software products built by Célio Vieira under aldeon.app.",
      backToVentures: "All Ventures",
      backToHome: "Back to Home",
      problemHeading: "Problem Solved",
      architectureHeading: "Production Architecture Highlights",
      stackHeading: "Core Capabilities & Stack",
      linksHeading: "Live Surfaces & Distribution",
      blueprintsHeading: "Engineering Blueprints",
      topicsHeading: "Related Topic Pillars",
      academyHeading: "Companion Academy Tracks",
      caseStudyCta: "Read Case Study",
      liveProductCta: "Open Live App",
      authorLabel: "Architected by Célio Vieira (Aldeon Studio)",
      openSourceTitle: "Open-Source Repositories & Clone Quickstarts",
      openSourceSubtitle:
        "Inspect, clone, and run the 7 Apache-2.0 Aldeon repositories (Services & Expo SDK 58 Mobile), npm tooling packages, and this site's MIT source code.",
      openSourceHubLink: "Explore aldeon.app/open-source",
      copyClone: "Copy git clone",
      copied: "Copied",
      servicesRepoShort: "Services",
      mobileRepoShort: "Mobile",
    },
    topicsPage: {
      badge: "Curated Knowledge Pillars",
      title: "Engineering Topic Hubs",
      subtitle:
        "Deep-linked topic clusters organizing technical blueprints, dispatches, Academy syllabi, and production Aldeon builds by domain.",
      backToTopics: "All Topics",
      exploreBlog: "Browse Full Knowledge Hub",
      tldrTitle: "Pillar Executive Summary (TL;DR)",
      entitiesHeading: "Canonical Knowledge Graph Entities",
      venturesHeading: "Production Ventures in This Pillar",
      academyHeading: "Structured Academy Tracks",
      articlesHeading: "Published Blueprints & Technical Dispatches",
      viewPillar: "Explore Pillar",
      articlesCount: "{count} articles",
    },
    academy: {
      badge: "YouTube Video Academy",
      title: "Engineering Academy & Video Labs",
      subtitle:
        "Structured YouTube video deep-dives covering local AI stacks, Medallion lakehouses, distributed cloud, and Aldeon builds.",
      youtubeChannelBadge: "YouTube Channel (@celio_vieira)",
      youtubeBannerTitle: "Hands-On Engineering Lessons & Architecture Walkthroughs",
      youtubeBannerText:
        "Video lessons are published on YouTube and paired with written Engineering Blueprints for deep architectural reference.",
      youtubeSubscribeCta: "Subscribe on YouTube",
      searchPlaceholder: "Search {count} lessons by topic, stack, or track...",
      clearSearch: "Clear",
      resetFilters: "Reset filters",
      allTracks: "All Tracks",
      allLevels: "All Levels",
      levels: {
        foundations: "Foundations",
        intermediate: "Intermediate",
        advanced: "Advanced",
      },
      statusPublished: "Published on YouTube",
      statusUpcoming: "Upcoming on YouTube",
      minutesLabel: "min",
      lessonsCount: "{count} lessons",
      watchLesson: "Watch Lesson",
      previewSyllabus: "View Syllabus",
      watchOnYouTube: "Watch on YouTube",
      playVideoAria: "Play video lesson",
      upcomingStageTitle: "Episode in Production for YouTube",
      upcomingStageText:
        "The full technical syllabus and companion Engineering Blueprint are live below. Subscribe on YouTube to catch the episode as soon as it drops.",
      upcomingNotifyCta: "Subscribe for Release",
      backToAcademy: "Back to Academy",
      outcomesTitle: "What You Will Learn",
      chaptersTitle: "Lesson Chapters & Lab Flow",
      companionBlueprintsTitle: "Companion Engineering Blueprints",
      relatedLessonsTitle: "More in This Track",
      trackLabel: "Track",
      levelLabel: "Level",
      durationLabel: "Estimated Runtime",
      statusLabel: "Release Status",
      noLessonsFound: "No Academy lessons match your current filters.",
      homeBadge: "YouTube Academy",
      homeHeading: "Video Academy & Deep-Dives",
      homeSubheading:
        "Step-by-step video walkthroughs on YouTube paired directly with production Engineering Blueprints.",
      homeViewAll: "Explore Academy",
      shareLesson: "Share lesson",
      shareOnX: "Share on X",
      shareOnLinkedIn: "Share on LinkedIn",
      copyLink: "Copy Link",
      share: "Share",
    },
    about: {
      heading: "About Célio Vieira",
      roleBadge: "Founder · AI & Data Engineer",
      identityHandles: "celiovieira · celio_vieira · aldeon.app/celio-vieira · @celio1878",
      missionParagraphs: [
        "I build at the intersection of applied artificial intelligence, petabyte-scale data engineering, and commercial venture creation. As a Founder, AI & Data Engineer, I turn deep technical systems into resilient, production-grade digital products—approaching architecture from first principles so every system holds up under real workloads while driving business momentum.",
        "Across distributed cloud and local-first AI, my work focuses on private zero-leakage infrastructure: air-gapped RAG pipelines (BM25 + 3-gram), deterministic agent memory governance (<20KB), quantized local inference (Ollama, OpenCode, faster-whisper, Kokoro-82M/Piper, llama.rn, FFmpeg NVENC), and ACID lakehouse platforms (Apache Spark, Apache Iceberg, dbt-duckdb, BigQuery Medallion) engineered for FinOps efficiency.",
        "With end-to-end product ownership across TypeScript, React 19, React Router 7/8, Expo SDK 58, Python, and Go, I run Aldeon (aldeon.app)—an autonomous venture studio operating 10 live software products spanning local-first AI studios, fintech intelligence, accessibility, publishing, and developer protocols.",
      ],
      heroCtas: {
        ventures: "Explore Ventures",
        blog: "Read Blueprints",
        academy: "Watch Academy",
      },
      stats: {
        liveProducts: "Live Products",
        liveProductsSub: "Under aldeon.app",
        openSourceRepos: "Apache-2.0 Repos",
        openSourceReposSub: "Public & reproducible",
        technicalArticles: "Technical Articles",
        technicalArticlesSub: "{native} bilingual blueprints",
        academyTracks: "Academy Tracks",
        academyTracksSub: "Structured video guides",
      },
      thesisBadge: "Architectural Thesis",
      thesisTitle: "How I Engineer Production Systems",
      thesisSubtitle:
        "Four non-negotiable engineering pillars repeated across Aldeon products, open-source repositories, and client architectures.",
      thesisPillars: [
        {
          badge: "01 · LOCAL-FIRST AI",
          title: "Local-First & Zero-Cloud AI",
          desc: "Delivering voice, video, vision, and finance AI directly on consumer 8 GB GPUs (RTX 3070 < 6.8 GB sequential VRAM), loopback PNA web consoles, and standalone Expo SDK 58 mobile apps with zero cloud fees.",
          tags: ["Ollama", "llama.rn", "faster-whisper", "FFmpeg NVENC"],
        },
        {
          badge: "02 · GOVERNANCE & RAG",
          title: "Air-Gapped RAG & Deterministic CI",
          desc: "Replacing opaque cloud wrappers with verifiable retrieval (<2 ms BM25 + 3-gram grounding), <20KB MemOn governance, functional-first <= 100 LOC AST rules (Laws 6–8), and 5-pillar $0 CI/CD across 22 repositories.",
          tags: ["RagOn", "MemOn", "AST <= 100 LOC", "Gitleaks v8.30"],
        },
        {
          badge: "03 · DATA & LAKEHOUSES",
          title: "Petabyte Lakehouses & Medallion Data",
          desc: "Architecting ACID open table formats, zero-mock Bronze-Silver-Gold pipelines, and deterministic quantitative engines that balance throughput, auditability, and strict FinOps cost discipline.",
          tags: ["Apache Spark", "Apache Iceberg", "dbt-duckdb", "BigQuery"],
        },
        {
          badge: "04 · EDGE SSR & PRODUCTS",
          title: "Domain-Sliced Edge SSR & Delivery",
          desc: "Unifying 10 isolated products inside a zero-backend React Router Edge SSR portal pinned to gru1 with strict gzip bundle budgets, functional-first modular code, AST-verified EN/PT-BR parity, and 6-step release delivery.",
          tags: ["React 19", "React Router 7/8", "TypeScript", "Expo SDK 58"],
        },
      ],
      buildingTitle: "What I'm Building Now",
      buildingSubtitle:
        "One unified Edge SSR umbrella platform plus 10 autonomous software products engineered for isolation, speed, and longevity.",
      aldeonLead: {
        badge: "UMBRELLA VENTURE STUDIO · ALDEON.APP",
        title: "Aldeon Platform",
        summary:
          "Consolidated zero-backend React Router 7 Edge SSR gateway in gru1 uniting 10 tenant-isolated products under TypeScript 7, Biome, bun:test, functional-first <= 100 LOC Laws 6–8, AST-verified bilingual i18n, and strict route bundle budgets.",
        exploreVentures: "View All Ventures",
        visitAldeon: "Visit aldeon.app",
      },
      buildingVentures: [
        {
          slug: "speakon",
          badge: "Local Voice AI",
          name: "SpeakOn",
          summary:
            "100% free Apache-2.0 voice tutor & Mandarin Studio across desktop GPU (faster-whisper, Ollama, Kokoro-82M) and standalone Expo SDK 58 mobile (llama.rn, whisper.rn, Sherpa-ONNX).",
        },
        {
          slug: "videon",
          badge: "Local Video AI",
          name: "VideOn",
          summary:
            "Apache-2.0 AI video editor v0.2 with 7-bay browser NLE, 7-language Kokoro-82M/Piper dubbing, CLIP Workout Set Deck, Computer Media Explorer, 7-language Thumbnails Studio bay, and Alembic 0008 natural ordering.",
        },
        {
          slug: "swango",
          badge: "Zero-Cloud FinTech",
          name: "SwanGo",
          summary:
            "Local-first B3/Crypto/US intelligence across dbt-duckdb (20 Medallion models, 49 tests), SQLite WAL, VRAM-aware Ollama, WebGPU ML Lab, #v1= share links, and Expo SDK 58 mobile.",
        },
        {
          slug: "posthub",
          badge: "Local Publishing",
          name: "PostHub",
          summary:
            "Zero-cloud 5-network publishing studio with OS Keyring Fernet vault, two-lane Ollama, FLUX.1-schnell covers, Voice Memory RAG, Editorial Critic, and Expo SDK 58 mobile.",
        },
        {
          slug: "ragon",
          badge: "Dev Protocol",
          name: "RagOn",
          summary:
            "100% free air-gapped zero-leak RAG studio featuring a live 6-stage BM25 + 3-gram X-Ray (<2 ms, $0), client-side corpus auditor, and 7-file cross-stack CLI (init-rag-on.mjs).",
        },
        {
          slug: "memon",
          badge: "Agent Governance",
          name: "MemOn",
          summary:
            "Reusable 3-phase AI agent memory governance protocol with interactive stack composer, <20KB client linter, 5-field anti-patterns, and portable init-mem-on.mjs CLI.",
        },
        {
          slug: "handspeak",
          badge: "3D Accessibility",
          name: "HandSpeak",
          summary:
            "60 FPS 3D Libras vision with MediaPipe WASM, A–Z & 0–10 WebGL anatomical tutor, Practice Mode scoring, Gemini 3.8 Flash translation, P2P WebRTC & Libras Academy.",
        },
        {
          slug: "be-your-stories",
          badge: "Literature & Audio",
          name: "Be Your Stories",
          summary:
            "Cross-platform reading & authoring across Web, iOS, and Android Beta with sub-15 ms Meilisearch discovery, chapter translation, AWS Polly audiobooks & instant PIX Pro checkout.",
        },
        {
          slug: "pack",
          badge: "PropTech & OCR",
          name: "Pack",
          summary:
            "Autonomous condominium mailroom platform live on iOS & Android Beta with sub-1.2s Gemini 3.8 Flash multimodal OCR, Legend-State v3 local-first sync & QR/PIN pickup.",
        },
        {
          slug: "tatu-design",
          badge: "Creative AI & AR",
          name: "TATU Design",
          summary:
            "Precision tattoo stencil studio live on iOS & Android Beta combining Sobel/Bayer decimation, Gemini 3.8 Flash refinement, 60 FPS AR skin-lock & 4K thermal exports.",
        },
      ],
      viewCaseStudy: "Architecture & Case Study",
      principlesTitle: "Operating Principles",
      principles: [
        {
          title: "AI & Data as Core Multipliers",
          desc: "Harness modern AI models and resilient lakehouses to solve real-world bottlenecks, not as speculative tech demos.",
        },
        {
          title: "Speed with Architectural Rigor",
          desc: "Iterate with startup agility while enforcing strict typing, modular domain boundaries, and automated testing.",
        },
        {
          title: "First-Principles Problem Solving",
          desc: "Strip away accidental complexity, challenge default assumptions, and architect direct, sustainable solutions.",
        },
        {
          title: "End-to-End Ownership",
          desc: "Taking complete accountability from system design and model evaluation to deployment, monitoring, and commercial scaling.",
        },
      ],
      faqBadge: "Entity Reference",
      faqTitle: "Entity Summary & Quick Answers",
      faqSubtitle:
        "Canonical identity, official handles, and architectural scope for Célio Vieira and the Aldeon venture ecosystem.",
      faqItems: [
        {
          question: "Who is Célio Vieira?",
          answer:
            "Célio Vieira (also searched as Celio Vieira, celiovieira, @celio_vieira, and @celio1878) is a Founder, AI & Data Engineer, and software systems architect at celiovieira.com. Distinct from homonymous law firms, educators, or corporate managers, he builds applied AI pipelines, air-gapped RAG engines, local LLM stacks, petabyte lakehouses, and the Aldeon ecosystem (aldeon.app).",
        },
        {
          question: "What is the Aldeon ecosystem (aldeon.app) built by Célio Vieira?",
          answer:
            "Aldeon (https://aldeon.app) is Célio Vieira's autonomous multi-product venture studio and Edge SSR platform — distinct from the unrelated AldeOn community app (aldeon-app.com) or aldeon.ai assistant. It operates 10 live software products: SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, PostHub, and VideOn, plus npm packages @celio1878/express-app-builder and @celio1878/cdk-factory.",
        },
        {
          question: "Where are Célio Vieira's official profiles and handles online?",
          answer:
            "Célio Vieira's canonical hub is https://celiovieira.com (English and Portuguese at /pt). Official verified profiles include YouTube (@celio_vieira), LinkedIn (in/celio-vieira), GitHub (@Celio1878 and @BeYourStories), X / Twitter (@celio1878), Substack (@celio1878), Medium (@celio.vieira1878), Twitch (@celio1878), npm (~celio1878), and email contact@celiovieira.com.",
        },
        {
          question: "What technical blueprints and Academy courses does Célio Vieira publish?",
          answer:
            "On celiovieira.com/blog and celiovieira.com/academy, Célio Vieira publishes 111 technical articles (including 41 bilingual English and Portuguese Engineering Blueprints) and 4 structured video tracks covering SpeakOn on-device/desktop voice AI, VideOn v0.2 local-first AI video editing (7 bays, 7-language Kokoro-82M/Piper dubbing, Workout Set Deck, Media Explorer, 7-language Thumbnails Studio bay, Alembic 0008 ordering), Aldeon Laws 6–8 functional-first <= 100 LOC AST governance across 22 repos, PostHub v2 zero-cloud publishing & Expo SDK 58 hardening, SwanGo dbt-duckdb Medallion + local ML workbench, zero-leak open-source security across 7 Apache-2.0 repos, Ollama + OpenCode local AI stacks, Antigravity (agy), RagOn, MemOn, Apache Spark & Iceberg lakehouses, and AWS/GCP architectures.",
        },
      ],
      collaborateTitle: "Collaboration Focus",
      collaborateItems: [
        {
          title: "Venture Co-Building",
          desc: "Zero-to-one product architecture across web, mobile, local-first AI, and multi-cloud foundations.",
        },
        {
          title: "AI & Data Architecture",
          desc: "Air-gapped RAG, local GPU/Ollama pipelines, lakehouse modernization, and FinOps system design.",
        },
        {
          title: "Open-Source & Publishing",
          desc: "Reproducible Apache-2.0 engineering, technical blueprints, podcasts, and architecture exchanges.",
        },
      ],
      socialsTitle: "Connect & Inquire",
      socialsText:
        "Open for venture collaborations, technical exchanges, and building ambitious software.",
      aldeonProfileLabel: "Aldeon Profile (aldeon.app)",
    },
    contact: {
      heading: "Let's Build Something Exceptional",
      subheading:
        "Interested in exchanging technical ideas, exploring venture collaborations, or building ambitious software? Connect directly.",
      directNetwork: "Direct Network",
      emailAddress: "contact@celiovieira.com",
      linkedIn: "LinkedIn (celio-vieira)",
      gitHub: "GitHub (@Celio1878)",
      youTube: "YouTube (@celio_vieira)",
      xTwitter: "X / Twitter (@celio1878)",
      substack: "Substack (@celio1878)",
      twitch: "Twitch (@celio1878)",
      medium: "Medium (@celio.vieira1878)",
    },
    footer: {
      rights: "All rights reserved.",
      aldeonProfile: "Aldeon Founder Profile",
      openSourceHub: "Open Source",
      siteSource: "Source (MIT)",
    },
    errors: {
      notFoundTitle: "Page Not Found",
      notFoundText: "The page you are looking for doesn't exist or has been moved.",
      errorTitle: "Something Went Wrong",
      errorText: "An unexpected error occurred while rendering this page.",
      unknownError: "Unknown Error",
      backHome: "Back to Home",
      stackTrace: "Stack trace (development only):",
    },
  },
  "pt-BR": {
    nav: {
      home: "Início",
      ecosystem: "Ecossistema Aldeon",
      capabilities: "Capacidades",
      ventures: "Ventures",
      topics: "Tópicos",
      blog: "Blog",
      academy: "Academy",
      about: "Sobre Mim",
      contact: "Vamos Conversar",
      primary: "Navegação principal",
      toggleLanguage: "Alternar idioma",
      switchLanguage: "Alternar idioma entre inglês e português",
    },
    hero: {
      title: "Célio Vieira",
      role: "Founder, Engenheiro de IA & Dados",
      identityHandles: "celiovieira · celio_vieira · aldeon.app/celio-vieira · @celio1878",
      tagline: "Arquitetando Sistemas de IA, Lakehouses & Plataformas em Nuvem",
      bio: "Célio Vieira é Founder e Engenheiro de IA & Dados à frente do ecossistema Aldeon (aldeon.app) — pipelines de IA aplicada, IA local zero-cloud no SpeakOn, PostHub, SwanGo e VideOn, RAG air-gapped (RagOn), governança de memória (MemOn), lakehouses DuckDB + Spark/Iceberg e 10 produtos digitais no ar.",
      chips: [
        "IA Aplicada & RAG",
        "Lakehouses & Spark",
        "Arquitetura de Sistemas",
        "Sistemas FullStack",
      ],
      ctaEcosystem: "Conhecer Ecossistema Aldeon",
      ctaBlog: "Ler Artigos & Descobertas",
      ctaContact: "Entrar em Contato",
    },
    meta: {
      homeTitle: "Célio Vieira — Founder, IA & Dados",
      homeDescription:
        "Célio Vieira — Founder, Engenheiro de IA & Dados criando sistemas de IA, lakehouses e a Aldeon.",
      homeKeywords:
        "Célio Vieira, Celio Vieira, celiovieira, celio_vieira, celio1878, aldeon, aldeon.app, founder, engenheiro de ia, engenheiro de dados, lakehouse, apache iceberg, spark, rag, dbt, bigquery, aws, arquitetura de sistemas",
      blogTitle: "Hub de Conhecimento",
      blogDescription:
        "Blueprints de engenharia, arquiteturas de IA, lakehouses e produtos digitais por Célio Vieira.",
      academyTitle: "Academy",
      academyDescription:
        "Cursos em vídeo no YouTube (@celio_vieira) sobre IA local, lakehouses Medallion, nuvem distribuída e produtos Aldeon por Célio Vieira.",
      venturesTitle: "Ventures & Estudos de Caso Aldeon",
      venturesDescription:
        "Estudos de caso dos 10 produtos Aldeon por Célio Vieira: SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, BYS, Pack, TATU, PostHub e VideOn.",
      topicsTitle: "Pilares Técnicos de Engenharia",
      topicsDescription:
        "Pilares técnicos selecionados por Célio Vieira cobrindo IA Aplicada & RAG, Data Lakehouses, Nuvem Distribuída e Produtos Multiplataforma.",
      aboutTitle: "Sobre Célio Vieira — IA & Dados",
      aboutDescription:
        "Célio Vieira (celiovieira · @celio_vieira) é Founder e Engenheiro de IA & Dados criando sistemas de IA, lakehouses e a Aldeon (aldeon.app).",
      notFoundTitle: "Página Não Encontrada",
      errorTitle: "Erro",
    },
    ui: {
      openMenu: "Abrir menu de navegação",
      closeMenu: "Fechar menu de navegação",
      copied: "Copiado!",
      skipToMain: "Pular para o conteúdo principal",
      copyCode: "Copiar código",
      codeCopied: "Copiado!",
      linkToSection: "Link para a seção",
      mainContent: "Conteúdo principal",
      emailLabel: "E-mail",
    },
    ecosystem: {
      heading: "O Ecossistema Aldeon",
      subheading:
        "A Aldeon (aldeon.app) é meu ecossistema tecnológico e estúdio de IA projetado para criar, lançar e operar produtos digitais autônomos, aplicativos e microsserviços.",
      aldeonTitle: "Aldeon Venture Studio",
      aldeonTagline: "Ecossistema Autônomo de Produtos & Estúdio de IA Aplicada",
      aldeonDescription:
        "Atuando como a plataforma web central em React Router 7 Edge SSR fatiado por domínio (TypeScript 7 + Biome) e camada de orquestração para 10 produtos autônomos, automações de IA e infraestrutura em nuvem.",
      aldeonChips: [
        "10 Produtos Ativos",
        "Vercel Edge SSR (gru1)",
        "TypeScript 7 • Biome",
        "DuckDB • Spark • Iceberg",
        "AWS • GCP • dbt-duckdb",
        "SpeakOn, PostHub, SwanGo & VideOn Apache-2.0",
      ],
      visitAldeon: "Acessar aldeon.app",
      openSourceHubCta: "Hub Open-Source",
      architectureDeepDive: "Arquitetura em Detalhes",
      productsHeading: "Projetos Ativos & Aplicativos do Ecossistema",
      platformBadge: "Plataforma",
      fintechBadge: "FinTech & Data Warehouse Medallion",
      consumerBadge: "App de Consumo no Ar",
      logisticsBadge: "Logística & PropTech",
      creativeBadge: "Estúdio de IA Criativa & AR",
      marketingBadge: "Publicação Local-First & IA",
      accessibilityBadge: "Acessibilidade & IA de Visão 3D",
      governanceBadge: "Engenharia de IA & Governança Dev",
      ragBadge: "IA RAG Air-Gapped",
      voiceAiBadge: "IA de Voz Local & Estúdio de Mandarim",
      videoProductionBadge: "Estúdio de Vídeo IA Zero-Cloud",
      openSourceBadge: "Ferramenta Open-Source",
      cloudInfraBadge: "Infraestrutura em Nuvem",
      speakonTitle: "SpeakOn",
      speakonTagline:
        "Tutor de idiomas por voz com IA local e Estúdio de Mandarim 100% gratuito e open-source na Web, Desktop e Mobile.",
      speakonDescription:
        "Tutor de voz Apache-2.0 combinando estúdio web React Router 7 zero-backend + orquestrador desktop FastAPI (faster-whisper, Ollama, Kokoro-82M, Piper, Silero VAD) com app mobile 100% autônomo em Expo SDK 58 (llama.rn, whisper.rn, vozes neurais Sherpa-ONNX, VAD adaptativo) e Estúdio de Mandarim offline (canvas de traços, busca DTW, leitores graduados e FSRS).",
      speakonMeta: "Apache-2.0 OSS • Desktop + Mobile",
      speakonChips: [
        "llama.rn + whisper.rn",
        "Kokoro-82M & Piper TTS Neural",
        "Silero VAD Adaptativo",
        "Estúdio de Mandarim + FSRS",
        "Expo SDK 58 + SQLite WAL",
        "R$ 0 / IA 100% Local",
      ],
      desktopSetupApp: "Guia Desktop",
      credentialsGuide: "Manual de Credenciais",
      githubMobileRepo: "Repo Mobile",
      githubServicesRepo: "Repo Serviços",
      swangoTitle: "SwanGo",
      swangoTagline:
        "Warehouse Medallion dbt-duckdb Apache-2.0 zero-cloud, IA Ollama/WebGPU & Bancada de ML Local.",
      swangoDescription:
        'Engenharia de dados financeiros zero-cloud 100% gratuita, dashboards interativos, IA & ML local na Web, Desktop Loopback (127.0.0.1:8020) e Mobile Expo SDK 58 1.0.0 (repositórios públicos Apache-2.0 swango-services e swango-mobile com CI gitleaks e zero-PII): warehouse dbt-duckdb de 20 modelos (49/49 testes) + SQL Workbench read-only, Ollama (Crítico CVM Res. 20 nota 100/100) & WebGPU, Lab ML em scikit-learn e TypeScript puro, "Posso Comprar?" no CDI, DARF 6015 e links #v1= sem servidor.',
      swangoMeta: "Apache-2.0 OSS Público • dbt-duckdb + ML",
      swangoChips: [
        "100% Gratuito Apache-2.0",
        "dbt-duckdb (49/49 Testes)",
        "scikit-learn + ML Browser",
        "Ollama & WebGPU (100/100 Crítico)",
        "Repos Públicos Zero-Leak",
        "Links #v1= Sem Servidor",
      ],
      ragonTitle: "RagOn (rag-on)",
      ragonTagline:
        "Estúdio gratuito de RAG air-gapped zero-leak, Raio-X BM25 + 3-gramas em 6 estágios e CLI multi-stack.",
      ragonDescription:
        "Produto aberto e 100% gratuito compartilhando a arquitetura de RAG isolada da Aldeon: playground ao vivo de 6 estágios BM25 + 3-gramas (recuperação <2ms, custo $0 de LLM), auditor client-side Zero-Leak com Auto-Sanitize em 1 clique, kit de 7 arquivos multi-stack (init-rag-on.mjs), guardrails com hash FNV-1a e registro de anti-padrões AP-RAG-01..08.",
      ragonMeta: "Estúdio Air-Gapped • CLI 7 Arquivos • RAG $0",
      ragonChips: [
        "BM25 + 3-Gramas <2ms",
        "RAG Extrativo $0",
        "Playground Raio-X 6 Estágios",
        "Auditor Zero-Leak de Corpus",
        "Guardrails Hash FNV-1a",
        "init-rag-on.mjs",
      ],
      ragStudioApp: "Estúdio RAG & Raio-X",
      memonTitle: "MemOn (mem-on)",
      memonTagline:
        "Governança reutilizável de memória para engenharia de IA, CLI bootstrapper e linter client-side <20KB.",
      memonDescription:
        "Protocolo aberto de governança (antigo OnMemory) e CLI portátil sem dependências (init-mem-on.mjs) que inicializa novos produtos com fronteiras de stack travadas e registro de anti-padrões em 5 campos, auditando repositórios sob um teto estrito de <20KB sem vazamento de segredos (-83,6% de consumo de tokens).",
      memonMeta: "Linter Web • CLI Portátil • Trava CI",
      memonChips: [
        "Teto de Memória <20KB",
        "-83,6% Economia de Tokens",
        "Anti-Padrões em 5 Campos",
        "Stack Composer & Linter",
        "CI de Segurança Zero-Leak",
        "init-mem-on.mjs",
      ],
      bysTitle: "Be Your Stories (BYS)",
      bysTagline:
        "Plataforma multiplataforma de leitura, tradução e audiolivros na Web, iOS e Android.",
      bysDescription:
        "Ecossistema digital de leitura e publicação colaborativa com 4 temas de leitura, zero capítulos bloqueados, tradução integrada de capítulos, busca Meilisearch em sub-15ms, narração via AWS Polly, checkout Pro instantâneo via PIX e apps na App Store e Google Play.",
      bysMeta: "iOS • Android Beta • Web",
      bysChips: [
        "Expo SDK 57",
        "Offline-First",
        "Tradução de Capítulos",
        "Meilisearch (<15ms)",
        "AWS Polly + PIX Pro",
      ],
      webApp: "Aplicação Web",
      iosApp: "App Store (iOS)",
      androidBetaApp: "Google Play (Beta)",
      simulatorApp: "Simulador 6 Etapas",
      academyApp: "Academia",
      stackComposerApp: "Stack Composer & Linter",
      deepDive: "Artigo Técnico",
      caseStudyCta: "Estudo de Caso",
      allVenturesCta: "Todos os Estudos de Caso",
      packTitle: "Pack",
      packTagline:
        "Automação de portaria & triagem de encomendas com OCR Gemini 3.8 Flash em sub-1.2s.",
      packDescription:
        "Solução logística para condomínios com extração OCR por IA via Gemini 3.8 Flash em sub-1.2s (99,4% de precisão, -65% de retenção), reatividade local-first com Legend-State v3, retirada via QR/PIN, lembretes via EventBridge e apps no ar na App Store (iOS) e Android Beta.",
      packMeta: "iOS • Android Beta • Web",
      packChips: [
        "Gemini 3.8 Flash (<1.2s)",
        "Legend-State v3",
        "Expo SDK 57",
        "DynamoDB + Firestore",
        "EventBridge 48h",
        "Terraform",
      ],
      tatuTitle: "TATU Design",
      tatuTagline:
        "Estúdio de decalques por IA, projeção AR na pele a 60 FPS e exportação térmica 4K.",
      tatuDescription:
        "Aplicativo profissional para tatuadores com geração de stencils multi-estilo via Gemini 3.8 Flash (line-art, blackwork, fine-line), projeção anatômica em AR a 60 FPS na câmera e exportação térmica em alta resolução na Web, iOS e Android.",
      tatuMeta: "iOS • Android Beta • Web",
      tatuChips: [
        "AR Skin-Lock 60 FPS",
        "Stencils Sobel/Bayer",
        "Gemini 3.8 Flash",
        "Expo SDK 57",
        "Exportação Térmica 4K",
      ],
      postsTitle: "PostHub",
      postsTagline:
        "Estúdio zero-cloud Apache-2.0 100% gratuito para 5 redes no Desktop, Web e Mobile.",
      postsDescription:
        "Estúdio open-source Apache-2.0 (repositórios públicos postshub-services e posts-mobile) unindo Orquestrador Desktop FastAPI + SQLite WAL via loopback (cofre OS Keyring Fernet, Ollama em duas vias, capas FLUX.1-schnell, RAG Local e Crítico Editorial 0–100) ao Modo Rascunho Web (Manual de Credenciais /postshub/guide) e Mobile Expo SDK 58 endurecido (Qwen3-4B, SmolVLM2-500M e bridge HTTPS BYO OAuth) para LinkedIn, X, Substack, Facebook e Instagram.",
      postsMeta: "Apache-2.0 OSS Público • Desktop + Mobile",
      postsChips: [
        "100% Gratuito Apache-2.0",
        "FastAPI + Ollama + Diffusers",
        "Expo SDK 58 (Qwen3-4B + SmolVLM2)",
        "Manual Bilíngue de Credenciais",
        "OS Keyring + CI Zero-Leak",
        "5 Redes Sociais",
      ],
      handspeakTitle: "HandSpeak",
      handspeakTagline:
        "Tradução de Libras 3D a 60 FPS, tutor WebGL A–Z e 0–10 e chamadas de vídeo P2P.",
      handspeakDescription:
        "Plataforma de comunicação acessível com rastreamento 3D a 60 FPS via MediaPipe (<16ms local em WASM), tutor anatômico WebGL A–Z e 0–10, Modo Prática com pontuação, tradução contextual via Gemini 3.8 Flash, histórico de conversas persistente, Academia Bilíngue de Libras e videochamadas PeerJS WebRTC criptografadas no GCP Cloud Run.",
      handspeakMeta: "Estúdio Web 3D • GCP Cloud Run",
      handspeakChips: [
        "Rastreamento 3D 60 FPS",
        "Tutor WebGL A-Z e 0-10",
        "Gemini 3.8 Flash",
        "Academia Libras 5 Trilhas",
        "PeerJS WebRTC P2P",
        "GCP Cloud Run",
      ],
      videonTitle: "VideOn",
      videonTagline:
        "Estúdio zero-cloud Apache-2.0 100% gratuito de edição e pós-produção de vídeo (8 receitas, NLE, 1080p60/1440p60).",
      videonDescription:
        "Estúdio de pós-produção local-first Apache-2.0 (repositório público videon-services) unindo orquestrador funcional FastAPI + SQLite WAL (Alembic 0001–0008, 59 rotas / 66 operações + 1 WS, dublagem TTS Kokoro-82M/Piper em 7 idiomas, Workout Set Deck híbrido qwen3.5:9b CLIP, Explorador de Mídia e ordenação natural determinística) a um Studio NLE web de 7 baías (baía dedicada Thumbnails Studio em 7 idiomas, preview WebP 250ms, preservação set-primary), 8 Receitas declarativas, acabamento 0-VRAM libvidstab, exports .otio/.fcpxml/.mlt e guia /videon/guide com 11 capítulos.",
      videonMeta: "Apache-2.0 OSS Público • Estúdio GPU Local",
      videonChips: [
        "100% Gratuito Apache-2.0",
        "8 Receitas & 8 LUTs",
        "NLE Web + .MOV HDR",
        "1080p60 / 1440p60",
        "Thumbnails 7 Plataformas",
        "OTIO / Resolve / Kdenlive",
      ],
      videoGuideApp: "Guia do Operador",
      appBuilderTitle: "NodeJS App Builder",
      appBuilderTagline: "Gerador de microsserviços CLI e arquitetura limpa publicado no npm.",
      appBuilderDescription:
        "Ferramenta de produtividade para criar APIs em Node.js com arquitetura limpa, linters rigorosos, Docker e testes automatizados de CI.",
      cdkFactoryTitle: "AWS CDK Factory",
      cdkFactoryTagline: "Framework de infraestrutura como código para landing zones na AWS.",
      cdkFactoryDescription:
        "Constructs modulares de AWS CDK e esteiras de deploy automatizando topologias multicontas, data lakes e clusters de contêineres com governança.",
      npmPackageLabel: "pacote npm",
      viewNpm: "Ver Pacote no NPM",
      viewRepo: "Código Fonte",
    },
    capabilities: {
      badge: "Pilares Técnicos",
      heading: "Pilares de Engenharia de IA & Dados",
      subheading:
        "Onde a IA aplicada e sistemas de dados em escala se apoiam em arquitetura robusta e entrega fullstack.",
      items: [
        {
          title: "IA Aplicada & Modelos LLM Privados",
          description:
            "Arquitetura de pipelines RAG air-gapped zero-leak (RagOn, BM25 + 3-gramas em <2ms), inferência local quantizada (Ollama, OpenCode, Qwen 3.5, Qwen3-Coder), estúdios locais de voz e vídeo (SpeakOn, VideOn com faster-whisper e FFmpeg), governança determinística de memória (MemOn, <20KB) e agentes autônomos.",
          tags: [
            "RagOn (<2ms RAG)",
            "MemOn (<20KB)",
            "LLMs Locais (Ollama)",
            "OpenCode + Qwen 3.5",
            "Visão Multimodal / OCR",
            "Guardrails FNV-1a",
            "HuggingFace",
            "Agentes",
          ],
        },
        {
          title: "Lakehouses, DuckDB & Engenharia de Dados",
          description:
            "Desenvolvimento de lakehouses streaming e batch (Apache Spark, Apache Iceberg) e warehouses Medallion zero-cloud embarcados (dbt-duckdb, SQLite WAL, SQL read-only + ML scikit-learn) além de pipelines BigQuery em escala com transações ACID.",
          tags: [
            "Apache Spark",
            "Apache Iceberg",
            "dbt-duckdb (49/49 Testes)",
            "scikit-learn ML Local",
            "BigQuery Medallion",
            "Kafka",
            "Airflow",
            "AWS Glue",
          ],
        },
        {
          title: "Arquitetura de Sistemas Distribuídos",
          description:
            "Design de sistemas orientados a eventos, Domain-Driven Design (DDD), motores quantitativos e de estresse determinísticos, isolamento de tenants com KMS, landing zones automatizadas e governança FinOps.",
          tags: [
            "System Design",
            "Event-Driven",
            "Motores Quantitativos",
            "AWS Step Functions",
            "GCP Cloud Run",
            "Terraform IaC",
            "Isolamento KMS",
            "FinOps",
          ],
        },
        {
          title: "Engenharia Full-Stack de Produtos",
          description:
            "Entrega de software de ponta a ponta na Web, iOS e Android com TypeScript 7, Biome, 60 FPS WebGL/AR, i18n verificado via AST sem textos fixos, orçamentos estritos de SSR e Edge SSR.",
          tags: [
            "React 19",
            "React Router SSR",
            "React Native (Expo 57/58)",
            "TypeScript 7 & Biome",
            "Three.js / WebGL",
            "WebRTC P2P",
            "Tailwind CSS",
          ],
        },
      ],
    },
    latestInsights: {
      heading: "Descobertas & Conhecimento",
      subheading:
        "Blueprints práticos de engenharia, retrospectivas de arquitetura e aprendizados de sistemas reais.",
      viewAll: "Ver Todos os Artigos",
      readArticle: "Ler Artigo",
    },
    blog: {
      title: "Hub de Conhecimento & Descobertas",
      subtitle: "Arquitetura de sistemas, engenharia de dados, IA aplicada e lições práticas.",
      knowledgeHub: "Hub de Conhecimento",
      searchPlaceholder: "Pesquisar {count} artigos por tópico, arquitetura ou palavras-chave...",
      filterAll: "Todos os Tópicos",
      filterAllSources: "Todos os Artigos",
      filterBlueprints: "Blueprints de Engenharia",
      filterSubstack: "Dispatches do Substack",
      readTime: "min de leitura",
      backToBlog: "Voltar para Artigos",
      share: "Compartilhar",
      shareOnX: "Compartilhar no X",
      shareOnLinkedIn: "Compartilhar no LinkedIn",
      shareArticle: "Compartilhar artigo",
      copyLink: "Copiar Link",
      noPostsFound: "Nenhum artigo encontrado com esses critérios.",
      substackBanner: "Publicação Semanal sobre IA & Engenharia de Dados",
      substackText:
        "Acompanhe meu Substack para análises técnicas aprofundadas, arquiteturas de IA aplicada e lições de construção de ventures.",
      substackCta: "Ler e Assinar no Substack",
      substackPublication: "Publicação no Substack",
      words: "palavras",
      tableOfContents: "Índice do Artigo",
      keySections: "Principais Seções",
      sourceBlueprint: "Blueprint",
      sourceSubstack: "Substack",
      blueprintBadge: "Blueprint de Engenharia",
      substackBadge: "Dispatch do Substack",
      readingProgress: "Progresso de Leitura",
      originallyPublished: "Publicado originalmente no Substack",
      readOnSubstack: "Ler no Substack",
      openOnSubstack: "Abrir original no Substack",
      authorRole: "Founder & Arquiteto",
      authorBio:
        "Engenharia de sistemas de IA aplicada, plataformas de nuvem distribuídas e o ecossistema de ventures Aldeon.",
      relatedTitle: "Dispatches Técnicos Relacionados",
      viewAllCount: "Ver todos ({count})",
      read: "Ler",
      aboutLink: "Sobre",
      clearSearch: "Limpar",
      resetFilters: "Limpar filtros",
      mediumCta: "Ler no Medium",
      mediumLabel: "Medium",
      bilingualBadge: "PT-BR / EN",
      englishOnlyBadge: "EN",
      englishOnlyNoticeTitle: "Artigo originalmente publicado em inglês no Substack",
      englishOnlyNoticeText:
        "Este dispatch externo do Substack é exibido em sua edição canônica em inglês. Todos os 41 Blueprints de Engenharia nativos estão disponíveis integralmente em português e inglês.",
      tldrTitle: "Pontos-Chave (TL;DR)",
      tldrBadge: "Resumo",
      exploreTopicsTitle: "Explorar Pilares de Engenharia",
      topicHubLabel: "Pilar Técnico",
    },
    venturesPage: {
      badge: "Arquitetura de Ventures Aldeon",
      title: "Estudos de Caso dos Ventures Aldeon",
      subtitle:
        "Detalhamento arquitetural de produção, escolhas de stack e métricas operacionais dos 10 produtos de software criados por Célio Vieira em aldeon.app.",
      backToVentures: "Todos os Ventures",
      backToHome: "Voltar ao Início",
      problemHeading: "Problema Resolvido",
      architectureHeading: "Destaques de Arquitetura em Produção",
      stackHeading: "Capacidades & Stack Técnico",
      linksHeading: "Aplicações no Ar & Distribuição",
      blueprintsHeading: "Blueprints de Engenharia",
      topicsHeading: "Pilares de Tópico Relacionados",
      academyHeading: "Trilhas da Academy Relacionadas",
      caseStudyCta: "Ver Estudo de Caso",
      liveProductCta: "Acessar App ao Vivo",
      authorLabel: "Arquitetado por Célio Vieira (Aldeon Studio)",
      openSourceTitle: "Repositórios Open-Source & Comandos Git Clone",
      openSourceSubtitle:
        "Inspecione, clone e execute localmente os 7 repositórios Apache-2.0 da Aldeon (Serviços & Mobile Expo SDK 58), pacotes npm e o código MIT deste site.",
      openSourceHubLink: "Explorar aldeon.app/open-source",
      copyClone: "Copiar git clone",
      copied: "Copiado",
      servicesRepoShort: "Serviços",
      mobileRepoShort: "Mobile",
    },
    topicsPage: {
      badge: "Pilares Curados de Conhecimento",
      title: "Hubs de Tópicos em Engenharia",
      subtitle:
        "Clusters temáticos organizando blueprints técnicos, dispatches, trilhas da Academy e produtos da Aldeon em produção por domínio.",
      backToTopics: "Todos os Tópicos",
      exploreBlog: "Abrir Hub de Conhecimento",
      tldrTitle: "Resumo Executivo do Pilar (TL;DR)",
      entitiesHeading: "Entidades Canônicas do Grafo de Conhecimento",
      venturesHeading: "Ventures em Produção Neste Pilar",
      academyHeading: "Trilhas Estruturadas da Academy",
      articlesHeading: "Blueprints & Dispatches Técnicos Publicados",
      viewPillar: "Explorar Pilar",
      articlesCount: "{count} artigos",
    },
    academy: {
      badge: "Academy em Vídeo no YouTube",
      title: "Academy de Engenharia & Laboratórios",
      subtitle:
        "Aulas em vídeo no YouTube cobrindo stacks de IA local, lakehouses Medallion, nuvem distribuída e produtos da Aldeon.",
      youtubeChannelBadge: "Canal no YouTube (@celio_vieira)",
      youtubeBannerTitle: "Aulas Práticas de Engenharia & Arquitetura em Vídeo",
      youtubeBannerText:
        "As vídeo-aulas são publicadas no YouTube e acompanhadas por Blueprints Técnicos escritos para consulta detalhada.",
      youtubeSubscribeCta: "Inscrever-se no YouTube",
      searchPlaceholder: "Pesquisar {count} aulas por tópico, stack ou trilha...",
      clearSearch: "Limpar",
      resetFilters: "Limpar filtros",
      allTracks: "Todas as Trilhas",
      allLevels: "Todos os Níveis",
      levels: {
        foundations: "Fundamentos",
        intermediate: "Intermediário",
        advanced: "Avançado",
      },
      statusPublished: "Publicado no YouTube",
      statusUpcoming: "Em Produção no YouTube",
      minutesLabel: "min",
      lessonsCount: "{count} aulas",
      watchLesson: "Assistir Aula",
      previewSyllabus: "Ver Ementa",
      watchOnYouTube: "Assistir no YouTube",
      playVideoAria: "Reproduzir vídeo-aula",
      upcomingStageTitle: "Episódio em Produção para o YouTube",
      upcomingStageText:
        "A ementa técnica completa e o Blueprint de Engenharia complementar já estão disponíveis abaixo. Inscreva-se no YouTube para acompanhar o lançamento.",
      upcomingNotifyCta: "Inscrever-se no Canal",
      backToAcademy: "Voltar para Academy",
      outcomesTitle: "O Que Você Vai Aprender",
      chaptersTitle: "Capítulos da Aula & Roteiro Prático",
      companionBlueprintsTitle: "Blueprints de Engenharia Complementares",
      relatedLessonsTitle: "Mais Nesta Trilha",
      trackLabel: "Trilha",
      levelLabel: "Nível",
      durationLabel: "Duração Estimada",
      statusLabel: "Status de Publicação",
      noLessonsFound: "Nenhuma aula encontrada com os filtros selecionados.",
      homeBadge: "YouTube Academy",
      homeHeading: "Academy em Vídeo & Deep-Dives",
      homeSubheading:
        "Passo a passo em vídeo no YouTube integrado diretamente aos Blueprints de Engenharia.",
      homeViewAll: "Explorar Academy",
      shareLesson: "Compartilhar aula",
      shareOnX: "Compartilhar no X",
      shareOnLinkedIn: "Compartilhar no LinkedIn",
      copyLink: "Copiar Link",
      share: "Compartilhar",
    },
    about: {
      heading: "Sobre Célio Vieira",
      roleBadge: "Fundador · Engenheiro de IA & Dados",
      identityHandles: "celiovieira · celio_vieira · aldeon.app/celio-vieira · @celio1878",
      missionParagraphs: [
        "Atuo na convergência entre inteligência artificial aplicada, engenharia de dados em escala e criação de novos produtos. Como Fundador e Engenheiro de IA & Dados, transformo sistemas técnicos complexos em software resiliente de produção — projetando arquiteturas a partir de primeiros princípios para sustentar cargas reais e gerar valor concreto.",
        "Entre nuvem distribuída e IA local-first, meu foco está em infraestrutura privada zero-leak: pipelines RAG air-gapped (BM25 + 3-gramas), governança determinística de memória para agentes (<20KB), inferência local quantizada (Ollama, OpenCode, faster-whisper, Kokoro-82M/Piper, llama.rn, FFmpeg NVENC) e plataformas lakehouse ACID (Apache Spark, Apache Iceberg, dbt-duckdb, BigQuery Medallion) orientadas a FinOps.",
        "Com responsabilidade de ponta a ponta em TypeScript, React 19, React Router 7/8, Expo SDK 58, Python e Go, lidero a Aldeon (aldeon.app) — um estúdio de ventures autônomo operando 10 produtos ativos entre estúdios de IA local-first, inteligência financeira, acessibilidade, publicação e protocolos de engenharia.",
      ],
      heroCtas: {
        ventures: "Explorar Ventures",
        blog: "Ler Blueprints",
        academy: "Ver Academy",
      },
      stats: {
        liveProducts: "Produtos Ativos",
        liveProductsSub: "Sob aldeon.app",
        openSourceRepos: "Repos Apache-2.0",
        openSourceReposSub: "Públicos e replicáveis",
        technicalArticles: "Artigos Técnicos",
        technicalArticlesSub: "{native} blueprints bilíngues",
        academyTracks: "Trilhas na Academy",
        academyTracksSub: "Guias em vídeo",
      },
      thesisBadge: "Tese Arquitetural",
      thesisTitle: "Como Projeto Sistemas em Produção",
      thesisSubtitle:
        "Quatro pilares inegociáveis aplicados de forma consistente nos produtos Aldeon, repositórios open-source e arquiteturas de clientes.",
      thesisPillars: [
        {
          badge: "01 · IA LOCAL-FIRST",
          title: "IA Local-First & Zero-Cloud",
          desc: "Executando voz, vídeo, visão e finanças diretamente em GPUs de 8 GB (RTX 3070 < 6,8 GB VRAM sequencial), consoles web loopback PNA e apps mobile Expo SDK 58 autônomos sem custo de nuvem.",
          tags: ["Ollama", "llama.rn", "faster-whisper", "FFmpeg NVENC"],
        },
        {
          badge: "02 · GOVERNANÇA & RAG",
          title: "RAG Air-Gapped & CI Determinístico",
          desc: "Substituindo wrappers opacos por recuperação verificável (BM25 + 3-gramas em <2 ms), governança MemOn <20KB, regras AST funcionais <= 100 LOC (Leis 6–8) e CI de 5 pilares a $0 em 22 repositórios.",
          tags: ["RagOn", "MemOn", "AST <= 100 LOC", "Gitleaks v8.30"],
        },
        {
          badge: "03 · DADOS & LAKEHOUSES",
          title: "Lakehouses ACID & Medallion",
          desc: "Desenhando tabelas abertas transacionais, pipelines Bronze-Silver-Gold sem dados fictícios e motores quantitativos auditáveis com rigorosa disciplina FinOps.",
          tags: ["Apache Spark", "Apache Iceberg", "dbt-duckdb", "BigQuery"],
        },
        {
          badge: "04 · EDGE SSR & PRODUTOS",
          title: "Edge SSR Fatiado & Entrega Completa",
          desc: "Unificando 10 produtos isolados em um portal React Router Edge SSR zero-backend em gru1 com orçamentos estritos de bundle gzip, código modular funcional, paridade EN/PT-BR via AST e entrega em 6 passos.",
          tags: ["React 19", "React Router 7/8", "TypeScript", "Expo SDK 58"],
        },
      ],
      buildingTitle: "O Que Estou Construindo Agora",
      buildingSubtitle:
        "Uma plataforma Edge SSR unificada mais 10 produtos autônomos projetados para isolamento, velocidade e longevidade.",
      aldeonLead: {
        badge: "ESTÚDIO DE VENTURES · ALDEON.APP",
        title: "Plataforma Aldeon",
        summary:
          "Gateway consolidado zero-backend em React Router 7 Edge SSR (gru1) unindo 10 produtos isolados com TypeScript 7, Biome, bun:test, Leis 6–8 funcionais <= 100 LOC, i18n bilíngue verificado por AST e orçamento estrito de bundle.",
        exploreVentures: "Ver Todas as Ventures",
        visitAldeon: "Acessar aldeon.app",
      },
      buildingVentures: [
        {
          slug: "speakon",
          badge: "IA de Voz Local",
          name: "SpeakOn",
          summary:
            "Tutor de voz e Estúdio de Mandarim Apache-2.0 100% gratuito no desktop GPU (faster-whisper, Ollama, Kokoro-82M) e mobile autônomo Expo SDK 58 (llama.rn, whisper.rn, Sherpa-ONNX).",
        },
        {
          slug: "videon",
          badge: "IA de Vídeo Local",
          name: "VideOn",
          summary:
            "Editor de vídeo IA Apache-2.0 v0.2 com Studio NLE de 7 baías, dublagem Kokoro-82M/Piper em 7 idiomas, Workout Set Deck CLIP, Explorador de Mídia, baía Thumbnails Studio e ordenação natural Alembic 0008.",
        },
        {
          slug: "swango",
          badge: "FinTech Zero-Cloud",
          name: "SwanGo",
          summary:
            "Inteligência local-first B3/Cripto/EUA com dbt-duckdb (20 modelos Medallion, 49 testes), SQLite WAL, Ollama ciente de VRAM, Lab ML WebGPU, links #v1= e app Expo SDK 58.",
        },
        {
          slug: "posthub",
          badge: "Publicação Local",
          name: "PostHub",
          summary:
            "Estúdio zero-cloud para 5 redes com cofre OS Keyring Fernet, Ollama em duas vias, capas FLUX.1-schnell, Voice Memory RAG, Crítico Editorial e app Expo SDK 58.",
        },
        {
          slug: "ragon",
          badge: "Protocolo Dev",
          name: "RagOn",
          summary:
            "Estúdio RAG air-gapped zero-leak 100% gratuito com Raio-X BM25 + 3-gramas em 6 estágios (<2 ms, $0), auditor client-side e CLI multi-stack em 7 arquivos (init-rag-on.mjs).",
        },
        {
          slug: "memon",
          badge: "Governança Agentes",
          name: "MemOn",
          summary:
            "Protocolo reutilizável de memória em 3 fases para agentes de IA com Stack Composer, linter <20KB no navegador, anti-padrões em 5 campos e CLI init-mem-on.mjs.",
        },
        {
          slug: "handspeak",
          badge: "Acessibilidade 3D",
          name: "HandSpeak",
          summary:
            "Visão 3D de Libras a 60 FPS com MediaPipe WASM, tutor anatômico WebGL A–Z e 0–10, Modo Prática, tradução Gemini 3.8 Flash, WebRTC P2P e Academia de Libras.",
        },
        {
          slug: "be-your-stories",
          badge: "Literatura & Áudio",
          name: "Be Your Stories",
          summary:
            "Leitura e escrita multiplataforma na Web, iOS e Android Beta com busca Meilisearch em sub-15 ms, tradução de capítulos, audiolivros AWS Polly e PIX Pro instantâneo.",
        },
        {
          slug: "pack",
          badge: "PropTech & OCR",
          name: "Pack",
          summary:
            "Automação autônoma de portaria condominial no ar em iOS e Android Beta com OCR multimodal Gemini 3.8 Flash (<1,2 s), sincronização Legend-State v3 e retirada por QR/PIN.",
        },
        {
          slug: "tatu-design",
          badge: "IA Criativa & RA",
          name: "TATU Design",
          summary:
            "Estúdio de decalques de tatuagem no ar em iOS e Android Beta unindo decimação Sobel/Bayer, refinamento Gemini 3.8 Flash, RA skin-lock a 60 FPS e exportação térmica 4K.",
        },
      ],
      viewCaseStudy: "Arquitetura & Estudo de Caso",
      principlesTitle: "Princípios de Atuação",
      principles: [
        {
          title: "IA & Dados como Multiplicadores",
          desc: "Empregar IA moderna e lakehouses resilientes para resolver gargalos reais, e não como meras demonstrações conceituais.",
        },
        {
          title: "Velocidade com Rigor Arquitetural",
          desc: "Iterar rápido com agilidade de startup sem abrir mão de tipagem estrita, modularidade e testes automatizados.",
        },
        {
          title: "Pensamento de Primeiros Princípios",
          desc: "Eliminar complexidade acidental, questionar suposições e desenhar soluções diretas e sustentáveis.",
        },
        {
          title: "Responsabilidade de Ponta a Ponta",
          desc: "Desde a concepção do produto e desenho técnico até o deploy, observabilidade, escala e evolução contínua.",
        },
      ],
      faqBadge: "Referência da Entidade",
      faqTitle: "Resumo da Entidade & Respostas Rápidas",
      faqSubtitle:
        "Identidade canônica, perfis oficiais e escopo técnico de Célio Vieira e do ecossistema Aldeon.",
      faqItems: [
        {
          question: "Quem é Célio Vieira?",
          answer:
            "Célio Vieira (também buscado como Celio Vieira, celiovieira, @celio_vieira e @celio1878) é Founder, Engenheiro de IA & Dados e arquiteto de sistemas em celiovieira.com. Distinto de escritórios de advocacia, educadores ou homônimos corporativos, projeta pipelines de IA aplicada, RAG air-gapped, LLMs locais, lakehouses e o ecossistema Aldeon (aldeon.app).",
        },
        {
          question: "O que é o ecossistema Aldeon (aldeon.app) criado por Célio Vieira?",
          answer:
            "A Aldeon (https://aldeon.app) é o estúdio de ventures e plataforma Edge SSR fundada por Célio Vieira — distinta do app AldeOn de associações (aldeon-app.com) e do assistente aldeon.ai. Opera 10 produtos no ar: SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, PostHub e VideOn, além dos pacotes npm @celio1878/express-app-builder e @celio1878/cdk-factory.",
        },
        {
          question: "Quais são os canais e perfis oficiais de Célio Vieira?",
          answer:
            "O hub canônico de Célio Vieira é https://celiovieira.com (em inglês e em português em /pt). Os perfis oficiais verificados incluem YouTube (@celio_vieira), LinkedIn (in/celio-vieira), GitHub (@Celio1878 e @BeYourStories), X / Twitter (@celio1878), Substack (@celio1878), Medium (@celio.vieira1878), Twitch (@celio1878), npm (~celio1878) e o e-mail contact@celiovieira.com.",
        },
        {
          question: "Quais blueprints técnicos e cursos da Academy Célio Vieira publica?",
          answer:
            "Em celiovieira.com/pt/blog e celiovieira.com/pt/academy, Célio Vieira reúne 111 artigos técnicos (incluindo 41 Blueprints de Engenharia bilíngues em português e inglês) e 4 trilhas de vídeo no YouTube cobrindo IA de voz on-device/desktop (SpeakOn), edição e pós-produção local de vídeo no VideOn v0.2 (7 baías, dublagem Kokoro-82M/Piper em 7 idiomas, Workout Set Deck, Explorador de Mídia, baía Thumbnails Studio em 7 idiomas, ordenação Alembic 0008), governança AST funcional <= 100 LOC das Leis 6–8 em 22 repos, publicação zero-cloud PostHub v2 & endurecimento Expo SDK 58, SwanGo com dbt-duckdb Medallion + bancada de ML local, segurança open-source zero-leak em 7 repositórios Apache-2.0, stacks Ollama + OpenCode, Antigravity (agy), RagOn, MemOn, lakehouses Apache Spark & Iceberg e nuvem AWS/GCP.",
        },
      ],
      collaborateTitle: "Frentes de Colaboração",
      collaborateItems: [
        {
          title: "Co-Criação de Ventures",
          desc: "Arquitetura de produtos do zero à escala em web, mobile, IA local-first e nuvem isolada.",
        },
        {
          title: "Arquitetura de IA & Dados",
          desc: "RAG air-gapped, pipelines locais GPU/Ollama, modernização de lakehouses e FinOps.",
        },
        {
          title: "Open-Source & Conteúdo",
          desc: "Engenharia Apache-2.0 reprodutível, blueprints técnicos, trocas e colaborações.",
        },
      ],
      socialsTitle: "Conexão & Contato",
      socialsText:
        "Aberto para colaborações em ventures, trocas técnicas e desenvolvimento de software inovador.",
      aldeonProfileLabel: "Perfil Aldeon (aldeon.app)",
    },
    contact: {
      heading: "Vamos Construir Algo Excepcional",
      subheading:
        "Interessado em trocar ideias técnicas, explorar parcerias de ventures ou construir software ambicioso? Conecte-se diretamente.",
      directNetwork: "Rede Direta",
      emailAddress: "contact@celiovieira.com",
      linkedIn: "LinkedIn (celio-vieira)",
      gitHub: "GitHub (@Celio1878)",
      youTube: "YouTube (@celio_vieira)",
      xTwitter: "X / Twitter (@celio1878)",
      substack: "Substack (@celio1878)",
      twitch: "Twitch (@celio1878)",
      medium: "Medium (@celio.vieira1878)",
    },
    footer: {
      rights: "Todos os direitos reservados.",
      aldeonProfile: "Perfil Fundador na Aldeon",
      openSourceHub: "Código Aberto",
      siteSource: "Código (MIT)",
    },
    errors: {
      notFoundTitle: "Página Não Encontrada",
      notFoundText: "A página que você procura não existe ou foi movida.",
      errorTitle: "Algo Deu Errado",
      errorText: "Ocorreu um erro inesperado ao renderizar esta página.",
      unknownError: "Erro Desconhecido",
      backHome: "Voltar ao Início",
      stackTrace: "Stack trace (apenas desenvolvimento):",
    },
  },
};
