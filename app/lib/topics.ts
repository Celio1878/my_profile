/**
 * Curated engineering topic pillar hubs (/topics & /topics/:slug).
 *
 * Groups raw article tags into high-signal topical authority hubs mapped to
 * Wikidata/Wikipedia entities, Aldeon ventures, and Academy tracks — avoiding
 * thin single-tag archive duplication while strengthening GEO & topical SEO.
 *
 * Pure data module (zero Vite-only imports) so both routes and build/audit
 * scripts can share one source of truth.
 */
import type { AcademyTrackId } from "./academy";
import type { SupportedLocale } from "./profile-translations";

export interface TopicEntity {
  name: string;
  sameAs: string;
}

export interface TopicHub {
  slug: string;
  title: Record<SupportedLocale, string>;
  subtitle: Record<SupportedLocale, string>;
  description: Record<SupportedLocale, string>;
  tldr: Record<SupportedLocale, string[]>;
  keywords: string[];
  tagMatchers: string[];
  aboutEntities: TopicEntity[];
  relatedVentureSlugs: string[];
  relatedTrackIds: AcademyTrackId[];
}

export const TOPICS: TopicHub[] = [
  {
    slug: "applied-ai-rag",
    title: {
      en: "Applied AI, Local LLMs & Air-Gapped RAG",
      "pt-BR": "IA Aplicada, LLMs Locais & RAG Air-Gapped",
    },
    subtitle: {
      en: "Zero-leakage retrieval engines, <20KB agent memory governance, Ollama/OpenCode routing, and multimodal vision.",
      "pt-BR":
        "Motores de recuperação zero-leak, governança de memória de agentes (<20KB), Ollama/OpenCode e visão multimodal.",
    },
    description: {
      en: "Engineering blueprints and production field notes on private local LLM inference (Ollama, OpenCode, Qwen 3.5), sub-2ms air-gapped BM25 + 3-gram RAG (RagOn), deterministic agent memory governance (MemOn), and real-time multimodal AI in HandSpeak, Pack, and TATU Design.",
      "pt-BR":
        "Blueprints de engenharia e artigos práticos sobre inferência local com LLMs privados (Ollama, OpenCode, Qwen 3.5), RAG air-gapped BM25 + 3-gramas em sub-2ms (RagOn), governança de memória de agentes (MemOn) e IA multimodal no HandSpeak, Pack e TATU Design.",
    },
    tldr: {
      en: [
        "Air-gapped BM25 + 3-gram cosine retrieval (RagOn) hits sub-2ms latency at $0 LLM cost with hard grounding gates.",
        "Deterministic 3-phase agent memory (MemOn) caps context under 20KB, cutting multi-turn coding token overhead by 83.6%.",
        "Hybrid 85/15 FinOps routing pairs local 8 GB VRAM quantized Qwen models via Ollama with frontier cloud models only for hard synthesis.",
      ],
      "pt-BR": [
        "Recuperação extrativa air-gapped BM25 + 3-gramas (RagOn) opera em sub-2ms a custo $0 com trava rígida de evidência.",
        "Governança determinística em 3 fases (MemOn) limita o contexto a <20KB e reduz em 83,6% o consumo de tokens de agentes.",
        "Roteamento híbrido 85/15 combina modelos Qwen locais no Ollama (8 GB VRAM) com fronteira na nuvem apenas onde há ganho real.",
      ],
    },
    keywords: [
      "Applied AI",
      "Air-Gapped RAG",
      "Local LLMs",
      "Ollama",
      "OpenCode",
      "Agent Governance",
      "MemOn",
      "RagOn",
      "Multimodal OCR",
      "Célio Vieira",
    ],
    tagMatchers: [
      "ai",
      "agent",
      "rag",
      "llm",
      "ollama",
      "opencode",
      "gemini",
      "antigravity",
      "qwen",
      "multimodal",
      "ocr",
      "vision",
      "edge ai",
      "accessibility",
      "image processing",
      "ragon",
      "memon",
      "whisper",
      "tts",
      "neural tts",
      "llama.rn",
      "speakon",
      "voice",
      "posthub",
      "local-first",
      "editorial critic",
      "diffusers",
      "smolvlm2",
      "videon",
      "video",
      "ffmpeg",
      "nle",
      "opentimelineio",
      "rtx 3070",
      "dubbing",
      "multilingual",
      "thumbnails",
      "ordering",
    ],
    aboutEntities: [
      { name: "Artificial Intelligence", sameAs: "https://www.wikidata.org/wiki/Q11660" },
      {
        name: "Retrieval-Augmented Generation",
        sameAs: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation",
      },
      { name: "Large Language Model", sameAs: "https://www.wikidata.org/wiki/Q115305900" },
      { name: "Computer Vision", sameAs: "https://www.wikidata.org/wiki/Q844240" },
    ],
    relatedVentureSlugs: [
      "speakon",
      "videon",
      "posthub",
      "ragon",
      "memon",
      "handspeak",
      "pack",
      "tatu-design",
    ],
    relatedTrackIds: ["local-ai", "fullstack-ventures"],
  },
  {
    slug: "data-lakehouses",
    title: {
      en: "Data Lakehouses, dbt-core & Medallion Warehouses",
      "pt-BR": "Data Lakehouses, dbt-core & Warehouses Medallion",
    },
    subtitle: {
      en: "Petabyte Apache Spark + Iceberg topologies, zero-cost BigQuery Medallion pipelines, and FinOps tuning.",
      "pt-BR":
        "Topologias em petabytes com Apache Spark + Iceberg, pipelines Medallion em BigQuery e otimização FinOps.",
    },
    description: {
      en: "Production blueprints covering ACID open table formats (Apache Iceberg), Spark partition & compaction tuning on S3, and SwanGo v2.1/v2.2's zero-cloud dbt-duckdb + BigQuery Medallion warehouse (49 dbt build nodes, Tax Reform CBS v2 sync, AES-256-GCM vaults) with zero mocks.",
      "pt-BR":
        "Blueprints de produção cobrindo tabelas ACID (Apache Iceberg), compactação Spark no S3 e o warehouse Medallion dbt-duckdb do SwanGo v2.1/v2.2 (49 nós dbt, sync CBS v2 da Reforma Tributária, cofres AES-256-GCM) sem dados fictícios.",
    },
    tldr: {
      en: [
        "Hidden partitioning and scheduled compaction in Apache Iceberg eliminate Hive small-file bottlenecks and S3 listing overhead.",
        "SwanGo v2.1/v2.2 runs a zero-cloud dbt-duckdb Medallion warehouse (49 dbt build nodes: 9 Bronze, 11 SQL models, 38 tests) with SQLite WAL, Tax Reform CBS v2 sync, and AES-256-GCM backups.",
        "Curated Gold tables feed deterministic quantitative engines and scikit-learn / pure-TS walk-forward ML pipelines with zero mocked prices.",
      ],
      "pt-BR": [
        "Particionamento oculto e compactação programada no Apache Iceberg eliminam o gargalo de small files e chamadas caras ao S3.",
        "O SwanGo v2.1/v2.2 roda um warehouse dbt-duckdb zero-cloud (49 nós dbt: 9 Bronze, 11 modelos SQL, 38 testes) com SQLite WAL, sync CBS v2 da Reforma Tributária e backups AES-256-GCM.",
        "Tabelas Gold alimentam motores quantitativos determinísticos e pipelines ML walk-forward em scikit-learn / TS puro sem cotações fictícias.",
      ],
    },
    keywords: [
      "Apache Iceberg",
      "Apache Spark",
      "Data Lakehouse",
      "dbt-core",
      "BigQuery",
      "Medallion Architecture",
      "FinOps",
      "SwanGo",
      "Célio Vieira",
    ],
    tagMatchers: [
      "data",
      "lakehouse",
      "spark",
      "iceberg",
      "bigquery",
      "dbt",
      "medallion",
      "etl",
      "sql",
      "fintech",
      "finops",
      "analytics",
      "algorithms",
    ],
    aboutEntities: [
      { name: "Data Engineering", sameAs: "https://www.wikidata.org/wiki/Q106200319" },
      { name: "Apache Spark", sameAs: "https://www.wikidata.org/wiki/Q20042694" },
      { name: "Apache Iceberg", sameAs: "https://en.wikipedia.org/wiki/Apache_Iceberg" },
      { name: "BigQuery", sameAs: "https://www.wikidata.org/wiki/Q4904885" },
    ],
    relatedVentureSlugs: ["swango"],
    relatedTrackIds: ["data-lakehouses"],
  },
  {
    slug: "cloud-systems-devops",
    title: {
      en: "Distributed Cloud, Serverless & Systems Architecture",
      "pt-BR": "Nuvem Distribuída, Serverless & Arquitetura de Sistemas",
    },
    subtitle: {
      en: "AWS Step Functions orchestration, KMS multi-tenant isolation, Edge SSR, and zero-trust security boundaries.",
      "pt-BR":
        "Orquestração com AWS Step Functions, isolamento multi-tenant via KMS, Edge SSR e fronteiras zero-trust.",
    },
    description: {
      en: "Architectural guides and deep-dives on event-driven serverless workflows (AWS Step Functions, EventBridge), KMS envelope encryption, Terraform/AWS CDK infrastructure-as-code, multi-cloud Edge SSR unifying 10 products under Aldeon, and high-integrity security hardening.",
      "pt-BR":
        "Guias arquiteturais sobre workflows serverless orientados a eventos (AWS Step Functions, EventBridge), criptografia envelope KMS, infraestrutura como código com Terraform/AWS CDK, Edge SSR multi-cloud unificando 10 produtos na Aldeon e segurança.",
    },
    tldr: {
      en: [
        "AWS Step Functions Wait-for-Task-Token pauses workflows durably for 1-click approvals with cryptographic KMS tenant isolation.",
        "Aldeon's domain-sliced Edge SSR portal unifies 10 autonomous products under gru1 routing and strict bundle gzip budgets.",
        "Infrastructure-as-code modules (@celio1878/cdk-factory, Terraform) standardize multi-account security and cloud FinOps baselines.",
      ],
      "pt-BR": [
        "AWS Step Functions Wait-for-Task-Token pausa execuções serverless com aprovação em 1 clique e isolamento criptográfico via KMS.",
        "O portal Edge SSR fatiado por domínio da Aldeon unifica 10 produtos autônomos sob roteamento gru1 e orçamento estrito de bundle.",
        "Módulos de infraestrutura como código (@celio1878/cdk-factory, Terraform) padronizam segurança multi-conta e FinOps.",
      ],
    },
    keywords: [
      "AWS Step Functions",
      "KMS Envelope Encryption",
      "Distributed Systems",
      "Edge SSR",
      "Serverless Architecture",
      "Terraform",
      "AWS CDK",
      "Security",
      "Célio Vieira",
    ],
    tagMatchers: [
      "cloud",
      "architecture",
      "aws",
      "serverless",
      "security",
      "tooling",
      "automation",
      "devops",
      "step functions",
      "kms",
      "ssr",
      "cdk",
      "quantum",
      "typescript",
      "system",
      "functional",
      "governance",
      "code quality",
    ],
    aboutEntities: [
      { name: "Amazon Web Services", sameAs: "https://www.wikidata.org/wiki/Q456157" },
      { name: "Distributed Computing", sameAs: "https://www.wikidata.org/wiki/Q180634" },
      { name: "Cloud Computing", sameAs: "https://www.wikidata.org/wiki/Q483639" },
      { name: "Software Architecture", sameAs: "https://www.wikidata.org/wiki/Q846636" },
    ],
    relatedVentureSlugs: ["videon", "posthub", "swango", "ragon", "memon"],
    relatedTrackIds: ["distributed-cloud"],
  },
  {
    slug: "mobile-cross-platform",
    title: {
      en: "Cross-Platform Products, Offline-First Mobile & 60 FPS Web/AR",
      "pt-BR": "Produtos Multiplataforma, Mobile Offline-First & Web/AR 60 FPS",
    },
    subtitle: {
      en: "Shipping Expo SDK 57/58 iOS/Android apps, SQLite WAL & Legend-State local-first sync, on-device llama.rn, WebGL, and AR projection.",
      "pt-BR":
        "Entrega de apps Expo SDK 57/58 para iOS/Android, SQLite WAL e Legend-State offline-first, llama.rn on-device, WebGL e AR.",
    },
    description: {
      en: "Full-stack product execution lessons from shipping Be Your Stories, Pack, TATU Design, and HandSpeak across Web, Apple App Store, and Google Play: offline-first sync (Legend-State v3), sub-15ms Meilisearch discovery, 60 FPS AR/WebGL rendering, and AST-verified bilingual i18n.",
      "pt-BR":
        "Lições reais de engenharia de produto publicando Be Your Stories, Pack, TATU Design e HandSpeak na Web, Apple App Store e Google Play: sincronização offline-first (Legend-State v3), busca Meilisearch sub-15ms, WebGL/AR a 60 FPS e i18n verificado por AST.",
    },
    tldr: {
      en: [
        "Offline-first mobile architectures pair Legend-State v3 optimistic queues with Expo SDK 57/58 native releases on iOS & Android.",
        "On-device WASM computer vision and AR camera shaders achieve 60 FPS skin-lock & hand tracking with zero server inference cost.",
        "Shared strict TypeScript + build-time AST i18n parity prevents UI regressions across bilingual web and mobile surfaces.",
      ],
      "pt-BR": [
        "Arquiteturas mobile offline-first combinam filas otimistas no Legend-State v3 com builds Expo SDK 57/58 em iOS e Android.",
        "Visão computacional em WASM e shaders de câmera AR entregam 60 FPS locais sem custo de servidor de inferência.",
        "TypeScript estrito e validação AST bilíngue garantem paridade EN/PT-BR contínua entre Web e mobile.",
      ],
    },
    keywords: [
      "Expo SDK 57/58",
      "React Native",
      "Offline-First",
      "Three.js WebGL",
      "Augmented Reality",
      "Meilisearch",
      "React Router SSR",
      "Mobile Engineering",
      "Célio Vieira",
    ],
    tagMatchers: [
      "mobile",
      "react",
      "expo",
      "offline",
      "logistics",
      "creator",
      "augmented reality",
      "ar",
      "webgl",
      "meilisearch",
      "product",
      "leadership",
      "substack",
      "skia",
      "sqlite",
      "llama.rn",
      "whisper",
      "neural tts",
      "speakon",
      "posthub",
      "local-first",
      "smolvlm2",
    ],
    aboutEntities: [
      { name: "Mobile App Development", sameAs: "https://www.wikidata.org/wiki/Q638608" },
      { name: "React", sameAs: "https://www.wikidata.org/wiki/Q19399674" },
      { name: "Augmented Reality", sameAs: "https://www.wikidata.org/wiki/Q254183" },
      { name: "TypeScript", sameAs: "https://www.wikidata.org/wiki/Q978185" },
    ],
    relatedVentureSlugs: [
      "speakon",
      "videon",
      "swango",
      "posthub",
      "be-your-stories",
      "pack",
      "tatu-design",
      "handspeak",
    ],
    relatedTrackIds: ["fullstack-ventures"],
  },
];

export function getAllTopics(): TopicHub[] {
  return TOPICS;
}

export function getTopicBySlug(slug: string): TopicHub | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

/** True when any article tag matches the curated topic cluster matchers. */
export function matchesTopicTags(tags: string[], topic: TopicHub): boolean {
  const loweredTags = tags.map((t) => t.toLowerCase());
  return topic.tagMatchers.some((matcher) => loweredTags.some((tag) => tag.includes(matcher)));
}

/** Return topic hubs matching a tag list (falls back cleanly to Applied AI if uncategorized). */
export function getTopicsForTags(tags: string[]): TopicHub[] {
  const matched = TOPICS.filter((topic) => matchesTopicTags(tags, topic));
  return matched.length > 0 ? matched : [];
}
