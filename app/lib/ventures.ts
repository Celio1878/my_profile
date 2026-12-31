/**
 * Canonical registry of Aldeon Ecosystem ventures & developer tooling.
 *
 * Pure data module (zero Vite-only imports) consumed by runtime routes
 * (/ventures, /ventures/:slug), JSON-LD builders, sitemap/llms generators,
 * and build-time OG image generation (scripts/build-assets.ts).
 */
import type { AcademyTrackId } from "./academy";
import { dictionaries, type SupportedLocale } from "./profile-translations";

export type VentureAccent =
  "emerald" | "cyan" | "indigo" | "teal" | "sky" | "amber" | "purple" | "rose";

export interface VentureExternalLink {
  label: Record<SupportedLocale, string>;
  url: string;
  primary?: boolean;
}

export interface VentureSpec {
  slug: string;
  name: string;
  accent: VentureAccent;
  badge: Record<SupportedLocale, string>;
  meta: Record<SupportedLocale, string>;
  tagline: Record<SupportedLocale, string>;
  description: Record<SupportedLocale, string>;
  chips: Record<SupportedLocale, string[]>;
  liveUrl: string;
  applicationCategory: string;
  operatingSystem: string;
  sameAs: string[];
  links: VentureExternalLink[];
  problemSolved: Record<SupportedLocale, string>;
  architectureHighlights: Record<SupportedLocale, string[]>;
  relatedBlueprintSlugs: string[];
  relatedTopicSlugs: string[];
  relatedTrackIds: AcademyTrackId[];
}

const EN_ECO = dictionaries.en.ecosystem;
const PT_ECO = dictionaries["pt-BR"].ecosystem;

export const VENTURES: VentureSpec[] = [
  {
    slug: "speakon",
    name: "SpeakOn",
    accent: "teal",
    badge: { en: EN_ECO.voiceAiBadge, "pt-BR": PT_ECO.voiceAiBadge },
    meta: { en: EN_ECO.speakonMeta, "pt-BR": PT_ECO.speakonMeta },
    tagline: { en: EN_ECO.speakonTagline, "pt-BR": PT_ECO.speakonTagline },
    description: { en: EN_ECO.speakonDescription, "pt-BR": PT_ECO.speakonDescription },
    chips: { en: EN_ECO.speakonChips, "pt-BR": PT_ECO.speakonChips },
    liveUrl: "https://aldeon.app/speakon",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web, iOS, Android, Linux/Desktop",
    sameAs: [
      "https://aldeon.app/speakon",
      "https://github.com/Celio1878/speakon-mobile",
      "https://github.com/Celio1878/speakon-services",
    ],
    links: [
      {
        label: { en: EN_ECO.webApp, "pt-BR": PT_ECO.webApp },
        url: "https://aldeon.app/speakon",
        primary: true,
      },
      {
        label: { en: EN_ECO.desktopSetupApp, "pt-BR": PT_ECO.desktopSetupApp },
        url: "https://aldeon.app/speakon/setup",
      },
      {
        label: { en: EN_ECO.githubMobileRepo, "pt-BR": PT_ECO.githubMobileRepo },
        url: "https://github.com/Celio1878/speakon-mobile",
      },
      {
        label: { en: EN_ECO.githubServicesRepo, "pt-BR": PT_ECO.githubServicesRepo },
        url: "https://github.com/Celio1878/speakon-services",
      },
    ],
    problemSolved: {
      en: "Eliminates cloud AI subscriptions and language-learning privacy leaks by running a 100% free, Apache-2.0 voice tutor and Mandarin Studio locally on desktop GPUs or standalone on-device on mobile.",
      "pt-BR":
        "Elimina assinaturas de IA na nuvem e exposição de áudio ao rodar um tutor de voz e Estúdio de Mandarim Apache-2.0 100% gratuito localmente em GPU desktop ou de forma autônoma no celular.",
    },
    architectureHighlights: {
      en: [
        "100% standalone Expo SDK 58 mobile app (llama.rn, whisper.rn, react-native-sherpa-onnx with 8 SHA-256-pinned Kokoro-82M & Piper neural voice packs, adaptive Silero VAD, and 44 unit tests).",
        "Desktop FastAPI + SQLite WAL orchestrator pairing faster-whisper STT, Ollama local LLMs, Kokoro-82M & Piper TTS, and Silero VAD with a zero-backend React Router 7 web UI over loopback.",
        "Offline Mandarin Studio powered by Make Me a Hanzi, CC-CEDICT, OpenCC, DTW freehand lookup, and FSRS spaced repetition inside expo-sqlite.",
      ],
      "pt-BR": [
        "App mobile autônomo em Expo SDK 58 (llama.rn, whisper.rn, react-native-sherpa-onnx com 8 pacotes de voz neurais Kokoro-82M e Piper verificados por SHA-256, Silero VAD adaptativo e 44 testes).",
        "Orquestrador desktop FastAPI + SQLite WAL unindo faster-whisper STT, LLMs locais no Ollama, Kokoro-82M e Piper TTS a uma web UI zero-backend via loopback.",
        "Estúdio de Mandarim offline com Make Me a Hanzi, CC-CEDICT, OpenCC, reconhecimento DTW de traços e repetição espaçada FSRS em expo-sqlite.",
      ],
    },
    relatedBlueprintSlugs: [
      "open-sourcing-six-local-ai-repos-zero-leak-security-audit",
      "speakon-mobile-standalone-on-device-ai-neural-tts",
      "aldeon-local-first-ai-playbook-desktop-web-mobile",
      "speakon-phase-1-modular-local-ai-pipeline",
      "speakon-phase-5-mandarin-studio-backend-fsrs-offline-packs",
      "speakon-phase-7-reliability-drills-security-hardening-aldeon-gates",
    ],
    relatedTopicSlugs: ["applied-ai-rag", "mobile-cross-platform"],
    relatedTrackIds: ["local-ai", "fullstack-ventures"],
  },
  {
    slug: "swango",
    name: "SwanGo",
    accent: "emerald",
    badge: { en: EN_ECO.fintechBadge, "pt-BR": PT_ECO.fintechBadge },
    meta: { en: EN_ECO.swangoMeta, "pt-BR": PT_ECO.swangoMeta },
    tagline: { en: EN_ECO.swangoTagline, "pt-BR": PT_ECO.swangoTagline },
    description: { en: EN_ECO.swangoDescription, "pt-BR": PT_ECO.swangoDescription },
    chips: { en: EN_ECO.swangoChips, "pt-BR": PT_ECO.swangoChips },
    liveUrl: "https://aldeon.app/swango",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web, Linux/Desktop, iOS, Android",
    sameAs: [
      "https://aldeon.app/swango",
      "https://github.com/Celio1878/swango-services",
      "https://github.com/Celio1878/swango-mobile",
    ],
    links: [
      {
        label: { en: EN_ECO.webApp, "pt-BR": PT_ECO.webApp },
        url: "https://aldeon.app/swango",
        primary: true,
      },
      {
        label: { en: EN_ECO.simulatorApp, "pt-BR": PT_ECO.simulatorApp },
        url: "https://aldeon.app/swango/simulator",
      },
      {
        label: { en: EN_ECO.academyApp, "pt-BR": PT_ECO.academyApp },
        url: "https://aldeon.app/swango/learn",
      },
      {
        label: { en: EN_ECO.githubMobileRepo, "pt-BR": PT_ECO.githubMobileRepo },
        url: "https://github.com/Celio1878/swango-mobile",
      },
      {
        label: { en: EN_ECO.githubServicesRepo, "pt-BR": PT_ECO.githubServicesRepo },
        url: "https://github.com/Celio1878/swango-services",
      },
    ],
    problemSolved: {
      en: "Eliminates cloud databases, paid LLM subscriptions, and mocked market numbers for Brazilian equity, FII, crypto, and global asset investors through embedded dbt-duckdb pipelines, local Ollama/WebGPU + scikit-learn ML, and zero-server SHA-256 verification.",
      "pt-BR":
        "Elimina bancos em nuvem, assinaturas de IA pagas e cotações fictícias para investidores de B3, FIIs, cripto e ativos globais com pipelines dbt-duckdb embarcados, Ollama/WebGPU + scikit-learn locais e verificação SHA-256 sem servidor.",
    },
    architectureHighlights: {
      en: [
        "Embedded 20-model Bronze → Silver → Gold dbt-duckdb warehouse (swango.duckdb, 49/49 dbt assertions) + read-only SQL Workbench and two-tier manual B3/CVM/BCB/Crypto/SEC EDGAR ETL reload (127.0.0.1:8020).",
        "Dual-runtime Local AI & ML Workbench pairing VRAM-aware Ollama (100/100 Numeric & CVM Res. 20 Critic + CLIP Vision OCR) + lazy WebGPU with scikit-learn and pure-TS walk-forward forecasting, K-Means+PCA clustering, IsolationForest anomalies, and factor attribution.",
        "Zero-cloud React Router 7 Web Console + Expo SDK 58 Mobile 1.0.0 (GPU Skia, SQLite WAL, fflate binary parsers, 4-tier GGUF/SmolVLM2) published as public Apache-2.0 zero-leak repos (36/36 services + 41/41 mobile tests + SHA-256 gitleaks CI).",
      ],
      "pt-BR": [
        "Warehouse Medallion dbt-duckdb embarcado em 20 modelos (swango.duckdb, 49/49 testes dbt) + SQL Workbench read-only e reload manual em 2 níveis (Quick Sync e SSE dbt) para B3, CVM, BCB, Cripto e SEC EDGAR (127.0.0.1:8020).",
        "Bancada dupla de IA & ML local unindo Ollama ciente de VRAM (Crítico Numérico CVM Res. 20 nota 100/100 + CLIP Vision OCR) e WebGPU com scikit-learn e TypeScript puro (previsão walk-forward, K-Means+PCA, IsolationForest e atribuição de fatores).",
        "Console Web zero-cloud em React Router 7 + app Mobile 1.0.0 em Expo SDK 58 (GPU Skia, SQLite WAL, parsers fflate, 4 tiers GGUF/SmolVLM2) publicados em repositórios Apache-2.0 zero-leak (36/36 serviços + 41/41 mobile + gitleaks SHA-256).",
      ],
    },
    relatedBlueprintSlugs: [
      "open-sourcing-six-local-ai-repos-zero-leak-security-audit",
      "swango-v2-zero-cloud-duckdb-ollama-local-finance",
      "swango-local-ml-workbench-loopback-pna-zero-mock",
      "aldeon-zero-cloud-trio-speakon-posthub-swango-lessons",
      "swango-mobile-local-ai-llama-skia-data-science",
      "swango-mobile-expo-skia-sqlite-finance-cockpit",
      "architecting-swango-dbt-bigquery-medallion-b3-finance",
      "aldeon-local-first-ai-playbook-desktop-web-mobile",
    ],
    relatedTopicSlugs: ["applied-ai-rag", "data-lakehouses", "mobile-cross-platform"],
    relatedTrackIds: ["local-ai", "data-lakehouses", "fullstack-ventures"],
  },
  {
    slug: "ragon",
    name: "RagOn",
    accent: "cyan",
    badge: { en: EN_ECO.ragBadge, "pt-BR": PT_ECO.ragBadge },
    meta: { en: EN_ECO.ragonMeta, "pt-BR": PT_ECO.ragonMeta },
    tagline: { en: EN_ECO.ragonTagline, "pt-BR": PT_ECO.ragonTagline },
    description: { en: EN_ECO.ragonDescription, "pt-BR": PT_ECO.ragonDescription },
    chips: { en: EN_ECO.ragonChips, "pt-BR": PT_ECO.ragonChips },
    liveUrl: "https://aldeon.app/rag-on",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web, CLI",
    sameAs: ["https://aldeon.app/rag-on"],
    links: [
      {
        label: { en: EN_ECO.ragStudioApp, "pt-BR": PT_ECO.ragStudioApp },
        url: "https://aldeon.app/rag-on",
        primary: true,
      },
    ],
    problemSolved: {
      en: "Prevents API cost blowups, hallucinated answers, and secret exfiltration in production RAG workflows by running sub-2ms local extractive retrieval with hard grounding gates and pre-indexing secret redaction.",
      "pt-BR":
        "Evita explosão de custos de API, alucinações e vazamento de segredos em fluxos RAG com recuperação extrativa local em sub-2ms, travas rígidas de evidência e sanitização pré-indexação.",
    },
    architectureHighlights: {
      en: [
        "6-stage air-gapped retrieval pipeline combining NFD diacritic normalization, field-weighted BM25, and 3-gram cosine similarity in <2ms.",
        "Client-side Zero-Leak JSON corpus auditor with 1-click Auto-Sanitize and AP-RAG-01..08 anti-pattern detection.",
        "Portable 7-file cross-stack CLI starter kit (init-rag-on.mjs) with FNV-1a hashed client guardrails.",
      ],
      "pt-BR": [
        "Pipeline air-gapped em 6 estágios combinando normalização Unicode NFD, BM25 ponderado e cosseno de 3-gramas em <2ms.",
        "Auditor client-side Zero-Leak para corpus JSON com Auto-Sanitize em 1 clique e catálogo AP-RAG-01..08.",
        "CLI portátil multi-stack de 7 arquivos (init-rag-on.mjs) com guardrails FNV-1a no cliente.",
      ],
    },
    relatedBlueprintSlugs: [
      "aldeon-functional-first-100-loc-ast-governance-22-repos",
      "ragon-air-gapped-zero-leak-rag-studio",
      "on-memory-deterministic-ai-engineering-governance",
      "enterprise-rag-with-local-llms",
    ],
    relatedTopicSlugs: ["applied-ai-rag", "cloud-systems-devops"],
    relatedTrackIds: ["local-ai"],
  },
  {
    slug: "memon",
    name: "MemOn",
    accent: "indigo",
    badge: { en: EN_ECO.governanceBadge, "pt-BR": PT_ECO.governanceBadge },
    meta: { en: EN_ECO.memonMeta, "pt-BR": PT_ECO.memonMeta },
    tagline: { en: EN_ECO.memonTagline, "pt-BR": PT_ECO.memonTagline },
    description: { en: EN_ECO.memonDescription, "pt-BR": PT_ECO.memonDescription },
    chips: { en: EN_ECO.memonChips, "pt-BR": PT_ECO.memonChips },
    liveUrl: "https://aldeon.app/mem-on",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web, CLI",
    sameAs: ["https://aldeon.app/mem-on"],
    links: [
      {
        label: { en: EN_ECO.stackComposerApp, "pt-BR": PT_ECO.stackComposerApp },
        url: "https://aldeon.app/mem-on",
        primary: true,
      },
    ],
    problemSolved: {
      en: "Stops AI coding agents from drifting across long sessions, blowing up token budgets, or repeating resolved architectural mistakes by enforcing a deterministic <20KB project memory contract.",
      "pt-BR":
        "Impede que agentes de programação percam contexto em sessões longas, consumam tokens em excesso ou repitam erros arquiteturais com um contrato determinístico de memória <20KB.",
    },
    architectureHighlights: {
      en: [
        "Structured 3-phase governance protocol keeping repository context deterministic under a strict 20KB size budget (-83.6% token overhead).",
        "Interactive Stack Composer & client-side repository linter checking zero-leak security rules and locked dependency boundaries.",
        "Zero-dependency portable bootstrapper CLI (init-mem-on.mjs) enforcing 5-field anti-pattern registries in CI.",
      ],
      "pt-BR": [
        "Protocolo estruturado em 3 fases mantendo o contexto determinístico sob teto estrito de 20KB (-83,6% de consumo de tokens).",
        "Stack Composer interativo e linter client-side validando regras zero-leak e fronteiras travadas de stack.",
        "CLI portátil sem dependências (init-mem-on.mjs) aplicando registro de anti-padrões em 5 campos no CI.",
      ],
    },
    relatedBlueprintSlugs: [
      "aldeon-functional-first-100-loc-ast-governance-22-repos",
      "on-memory-deterministic-ai-engineering-governance",
      "mastering-gemini-models-in-antigravity-agy",
      "antigravity-agy-commands-complete-guide",
    ],
    relatedTopicSlugs: ["applied-ai-rag", "cloud-systems-devops"],
    relatedTrackIds: ["local-ai"],
  },
  {
    slug: "handspeak",
    name: "HandSpeak",
    accent: "teal",
    badge: { en: EN_ECO.accessibilityBadge, "pt-BR": PT_ECO.accessibilityBadge },
    meta: { en: EN_ECO.handspeakMeta, "pt-BR": PT_ECO.handspeakMeta },
    tagline: { en: EN_ECO.handspeakTagline, "pt-BR": PT_ECO.handspeakTagline },
    description: { en: EN_ECO.handspeakDescription, "pt-BR": PT_ECO.handspeakDescription },
    chips: { en: EN_ECO.handspeakChips, "pt-BR": PT_ECO.handspeakChips },
    liveUrl: "https://aldeon.app/handspeak",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    sameAs: ["https://aldeon.app/handspeak", "https://aldeon.app/handspeak/learn"],
    links: [
      {
        label: { en: EN_ECO.webApp, "pt-BR": PT_ECO.webApp },
        url: "https://aldeon.app/handspeak",
        primary: true,
      },
      {
        label: { en: EN_ECO.academyApp, "pt-BR": PT_ECO.academyApp },
        url: "https://aldeon.app/handspeak/learn",
      },
    ],
    problemSolved: {
      en: "Bridges real-time Brazilian Sign Language (Libras) learning and live accessible video communication inside standard browsers without expensive server-side GPU vision pipelines.",
      "pt-BR":
        "Conecta o aprendizado de Libras em tempo real e chamadas de vídeo acessíveis diretamente no navegador sem depender de pipelines caros de visão computacional em servidores GPU.",
    },
    architectureHighlights: {
      en: [
        "On-device 60 FPS MediaPipe WASM 21-point 3D hand landmark tracking running at <16ms latency with $0 vision server cost.",
        "Interactive Three.js WebGL anatomical hand rig supporting 57+ Libras poses across A–Z & 0–10 Practice Mode.",
        "Context-aware Gemini 3.8 Flash translation paired with encrypted PeerJS WebRTC P2P calls on GCP Cloud Run.",
      ],
      "pt-BR": [
        "Rastreamento local 3D de 21 pontos da mão a 60 FPS via MediaPipe WASM (<16ms de latência, $0 em GPU de servidor).",
        "Rig anatômico interativo WebGL em Three.js com 57+ poses de Libras para prática de A–Z e 0–10.",
        "Tradução contextual Gemini 3.8 Flash combinada com videochamadas PeerJS WebRTC criptografadas no GCP Cloud Run.",
      ],
    },
    relatedBlueprintSlugs: [
      "engineering-handspeak-3d-libras-ai",
      "aldeon-unified-edge-ssr-multi-cloud-ecosystem",
    ],
    relatedTopicSlugs: ["applied-ai-rag", "mobile-cross-platform"],
    relatedTrackIds: ["fullstack-ventures", "local-ai"],
  },
  {
    slug: "be-your-stories",
    name: "Be Your Stories (BYS)",
    accent: "sky",
    badge: { en: EN_ECO.consumerBadge, "pt-BR": PT_ECO.consumerBadge },
    meta: { en: EN_ECO.bysMeta, "pt-BR": PT_ECO.bysMeta },
    tagline: { en: EN_ECO.bysTagline, "pt-BR": PT_ECO.bysTagline },
    description: { en: EN_ECO.bysDescription, "pt-BR": PT_ECO.bysDescription },
    chips: { en: EN_ECO.bysChips, "pt-BR": PT_ECO.bysChips },
    liveUrl: "https://aldeon.app/bys",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web, iOS, Android",
    sameAs: [
      "https://aldeon.app/bys",
      "https://apps.apple.com/app/bys-be-your-stories/id6812739940",
      "https://play.google.com/apps/testing/com.aldeon.bys",
    ],
    links: [
      {
        label: { en: EN_ECO.webApp, "pt-BR": PT_ECO.webApp },
        url: "https://aldeon.app/bys",
        primary: true,
      },
      {
        label: { en: EN_ECO.iosApp, "pt-BR": PT_ECO.iosApp },
        url: "https://apps.apple.com/app/bys-be-your-stories/id6812739940",
      },
      {
        label: { en: EN_ECO.androidBetaApp, "pt-BR": PT_ECO.androidBetaApp },
        url: "https://play.google.com/apps/testing/com.aldeon.bys",
      },
    ],
    problemSolved: {
      en: "Replaces paywalled, cluttered reading apps with an offline-first multilingual publishing and audiobook platform accessible identically across Web, iOS, and Android.",
      "pt-BR":
        "Substitui aplicativos de leitura cheios de barreiras pagas por uma plataforma offline-first multilíngue com audiolivros funcionando de forma idêntica na Web, iOS e Android.",
    },
    architectureHighlights: {
      en: [
        "Offline-first Expo SDK 57 mobile + modern web architecture with 4 distraction-free reader themes and synchronized reading progress.",
        "Sub-15ms typo-tolerant Meilisearch discovery index paired with built-in neural chapter translation.",
        "On-demand AWS Polly audiobook synthesis and instant PIX Pro checkout.",
      ],
      "pt-BR": [
        "Arquitetura offline-first com Expo SDK 57 e web moderna trazendo 4 temas de leitura e progresso sincronizado.",
        "Busca tolerante a erros em sub-15ms com Meilisearch integrada à tradução automática de capítulos.",
        "Narração sob demanda via AWS Polly e checkout instantâneo Pro via PIX.",
      ],
    },
    relatedBlueprintSlugs: [
      "building-be-your-stories",
      "aldeon-unified-edge-ssr-multi-cloud-ecosystem",
    ],
    relatedTopicSlugs: ["mobile-cross-platform", "cloud-systems-devops"],
    relatedTrackIds: ["fullstack-ventures"],
  },
  {
    slug: "pack",
    name: "Pack",
    accent: "amber",
    badge: { en: EN_ECO.logisticsBadge, "pt-BR": PT_ECO.logisticsBadge },
    meta: { en: EN_ECO.packMeta, "pt-BR": PT_ECO.packMeta },
    tagline: { en: EN_ECO.packTagline, "pt-BR": PT_ECO.packTagline },
    description: { en: EN_ECO.packDescription, "pt-BR": PT_ECO.packDescription },
    chips: { en: EN_ECO.packChips, "pt-BR": PT_ECO.packChips },
    liveUrl: "https://aldeon.app/pack",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web, iOS, Android",
    sameAs: [
      "https://aldeon.app/pack",
      "https://apps.apple.com/app/pack/id6797659977",
      "https://play.google.com/apps/testing/com.aldeon.pack",
    ],
    links: [
      {
        label: { en: EN_ECO.webApp, "pt-BR": PT_ECO.webApp },
        url: "https://aldeon.app/pack",
        primary: true,
      },
      {
        label: { en: EN_ECO.iosApp, "pt-BR": PT_ECO.iosApp },
        url: "https://apps.apple.com/app/pack/id6797659977",
      },
      {
        label: { en: EN_ECO.androidBetaApp, "pt-BR": PT_ECO.androidBetaApp },
        url: "https://play.google.com/apps/testing/com.aldeon.pack",
      },
    ],
    problemSolved: {
      en: "Eliminates paper logbooks and manual WhatsApp pinging in busy residential mailrooms through sub-1.2s multimodal AI parcel label ingestion and verified QR/PIN pickup.",
      "pt-BR":
        "Elimina livros de registro em papel e mensagens manuais em portarias de condomínios com leitura OCR multimodal em sub-1.2s e retirada verificada por QR/PIN.",
    },
    architectureHighlights: {
      en: [
        "Multimodal Gemini 3.8 Flash OCR pipeline extracting carrier, resident unit, and tracking data in <1.2s with 99.4% accuracy (-65% parcel dwell).",
        "Legend-State v3 + Expo SDK 57 offline-resilient mobile reactivity synced across DynamoDB and Firestore.",
        "Automated AWS EventBridge 48h escalation reminders and shelf coordinate mapping.",
      ],
      "pt-BR": [
        "Pipeline OCR multimodal com Gemini 3.8 Flash extraindo bloco, unidade e rastreio em <1.2s com 99,4% de precisão (-65% de retenção).",
        "Reatividade offline-first com Legend-State v3 e Expo SDK 57 sincronizada entre DynamoDB e Firestore.",
        "Lembretes automáticos de permanência via AWS EventBridge em 48h e endereçamento de prateleiras.",
      ],
    },
    relatedBlueprintSlugs: [
      "architecting-pack-multimodal-ocr-logistics",
      "aldeon-unified-edge-ssr-multi-cloud-ecosystem",
    ],
    relatedTopicSlugs: ["mobile-cross-platform", "applied-ai-rag"],
    relatedTrackIds: ["fullstack-ventures"],
  },
  {
    slug: "tatu-design",
    name: "TATU Design",
    accent: "purple",
    badge: { en: EN_ECO.creativeBadge, "pt-BR": PT_ECO.creativeBadge },
    meta: { en: EN_ECO.tatuMeta, "pt-BR": PT_ECO.tatuMeta },
    tagline: { en: EN_ECO.tatuTagline, "pt-BR": PT_ECO.tatuTagline },
    description: { en: EN_ECO.tatuDescription, "pt-BR": PT_ECO.tatuDescription },
    chips: { en: EN_ECO.tatuChips, "pt-BR": PT_ECO.tatuChips },
    liveUrl: "https://aldeon.app/tatu",
    applicationCategory: "DesignApplication",
    operatingSystem: "Web, iOS, Android",
    sameAs: [
      "https://aldeon.app/tatu",
      "https://apps.apple.com/app/tatu-design/id6812737660",
      "https://play.google.com/apps/testing/com.aldeon.tatu",
    ],
    links: [
      {
        label: { en: EN_ECO.webApp, "pt-BR": PT_ECO.webApp },
        url: "https://aldeon.app/tatu",
        primary: true,
      },
      {
        label: { en: EN_ECO.iosApp, "pt-BR": PT_ECO.iosApp },
        url: "https://apps.apple.com/app/tatu-design/id6812737660",
      },
      {
        label: { en: EN_ECO.androidBetaApp, "pt-BR": PT_ECO.androidBetaApp },
        url: "https://play.google.com/apps/testing/com.aldeon.tatu",
      },
    ],
    problemSolved: {
      en: "Speeds up stencil preparation and client anatomical placement previews for tattoo artists by pairing Sobel/Bayer image processing and generative AI with real-time 60 FPS AR skin-lock.",
      "pt-BR":
        "Acelera a preparação de decalques e pré-visualização anatômica para tatuadores combinando processamento Sobel/Bayer, IA generativa e projeção AR na pele a 60 FPS.",
    },
    architectureHighlights: {
      en: [
        "Multi-style Gemini 3.8 Flash stencil generation (fine-line, blackwork, traditional, line-art) refined via deterministic Sobel/Bayer shaders.",
        "60 FPS AR camera skin-lock projection allowing live scale, rotation, and anatomical curvature inspection.",
        "Print-ready 4K thermal PNG export pipeline across Web, iOS, and Android.",
      ],
      "pt-BR": [
        "Geração multi-estilo de decalques via Gemini 3.8 Flash (fine-line, blackwork, tradicional) refinada com filtros Sobel/Bayer.",
        "Projeção AR em câmera a 60 FPS com travamento na pele para ajuste em tempo real de escala e curvatura.",
        "Exportação térmica 4K em PNG pronta para impressão na Web, iOS e Android.",
      ],
    },
    relatedBlueprintSlugs: [
      "building-tatu-design-ai-stencil-ar-studio",
      "aldeon-unified-edge-ssr-multi-cloud-ecosystem",
    ],
    relatedTopicSlugs: ["mobile-cross-platform", "applied-ai-rag"],
    relatedTrackIds: ["fullstack-ventures"],
  },
  {
    slug: "posthub",
    name: "PostHub",
    accent: "amber",
    badge: { en: EN_ECO.marketingBadge, "pt-BR": PT_ECO.marketingBadge },
    meta: { en: EN_ECO.postsMeta, "pt-BR": PT_ECO.postsMeta },
    tagline: { en: EN_ECO.postsTagline, "pt-BR": PT_ECO.postsTagline },
    description: { en: EN_ECO.postsDescription, "pt-BR": PT_ECO.postsDescription },
    chips: { en: EN_ECO.postsChips, "pt-BR": PT_ECO.postsChips },
    liveUrl: "https://aldeon.app/postshub",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android, Linux/Desktop",
    sameAs: [
      "https://aldeon.app/postshub",
      "https://aldeon.app/postshub/guide",
      "https://github.com/Celio1878/postshub-services",
      "https://github.com/Celio1878/posts-mobile",
      "https://apps.apple.com/us/app/postshub/id6813979346",
      "https://play.google.com/apps/testing/com.aldeon.posthub",
    ],
    links: [
      {
        label: { en: EN_ECO.webApp, "pt-BR": PT_ECO.webApp },
        url: "https://aldeon.app/postshub",
        primary: true,
      },
      {
        label: { en: EN_ECO.credentialsGuide, "pt-BR": PT_ECO.credentialsGuide },
        url: "https://aldeon.app/postshub/guide",
      },
      {
        label: { en: EN_ECO.githubMobileRepo, "pt-BR": PT_ECO.githubMobileRepo },
        url: "https://github.com/Celio1878/posts-mobile",
      },
      {
        label: { en: EN_ECO.githubServicesRepo, "pt-BR": PT_ECO.githubServicesRepo },
        url: "https://github.com/Celio1878/postshub-services",
      },
      {
        label: { en: EN_ECO.iosApp, "pt-BR": PT_ECO.iosApp },
        url: "https://apps.apple.com/us/app/postshub/id6813979346",
      },
      {
        label: { en: EN_ECO.androidBetaApp, "pt-BR": PT_ECO.androidBetaApp },
        url: "https://play.google.com/apps/testing/com.aldeon.posthub",
      },
    ],
    problemSolved: {
      en: "Eliminates cloud SaaS subscriptions, Vercel credential relays, and shallow single-shot AI social slop by running a 100% free Apache-2.0, zero-login 5-network studio locally with OS Keyring secret isolation, Voice Memory RAG, and a 0–100 Editorial Critic.",
      "pt-BR":
        "Elimina assinaturas SaaS, relays de credenciais na nuvem e textos genéricos de IA ao operar um estúdio Apache-2.0 100% gratuito e sem login para 5 redes, com isolamento em OS Keyring, RAG na Voz do Criador e Crítico Editorial 0–100.",
    },
    architectureHighlights: {
      en: [
        "Zero-cloud FastAPI + SQLite WAL Desktop Orchestrator (127.0.0.1:8010) with OS Keyring Fernet vault, PBKDF2-Fernet backups, two-lane Ollama (llama3.1 / qwen3.5:9b + CLIP vision), and optional Apache-2.0 FLUX.1-schnell NF4 / Sana_Sprint Cover Studio.",
        "Zero-relay React Router 7 web console with Standalone Draft Mode (zero tokens in IndexedDB), lazy WebGPU, BM25 + 3-gram Voice Memory RAG, and 0–100 Hybrid Editorial Critic with 3 A/B hooks.",
        "Hardened Expo SDK 58 mobile app (RN 0.88.1, expo-sqlite WAL, expo-secure-store, 4 GGUF tiers + SmolVLM2, Skia Cover Studio, KeyboardProvider modal fixes, BYO OAuth HTTPS bridge) and bilingual Credentials Manuals (/postshub/guide & /credentials-manual) across public Apache-2.0 repos (28/28 services + 52/52 mobile tests + SHA-256 gitleaks CI).",
      ],
      "pt-BR": [
        "Orquestrador Desktop FastAPI + SQLite WAL zero-cloud (127.0.0.1:8010) com cofre OS Keyring Fernet, backups PBKDF2-Fernet, Ollama em duas vias (llama3.1 / qwen3.5:9b + visão CLIP) e Estúdio de Capas FLUX.1-schnell NF4 / Sana_Sprint Apache-2.0.",
        "Console web React Router 7 sem relays com Modo Rascunho offline (zero tokens no IndexedDB), WebGPU sob demanda, RAG BM25 + 3-gramas na Voz do Criador e Crítico Editorial 0–100 com 3 ganchos A/B.",
        "App mobile Expo SDK 58 endurecido (RN 0.88.1, expo-sqlite WAL, expo-secure-store, 4 níveis GGUF + SmolVLM2, Skia Cover Studio, ajustes KeyboardProvider e bridge HTTPS BYO OAuth) e Manuais Bilíngues de Credenciais (/postshub/guide e /credentials-manual) em repositórios públicos Apache-2.0 (28/28 serviços + 52/52 mobile + gitleaks SHA-256).",
      ],
    },
    relatedBlueprintSlugs: [
      "hardening-expo-sdk-58-skia-keyboard-controller-byo-oauth-posthub",
      "open-sourcing-six-local-ai-repos-zero-leak-security-audit",
      "aldeon-zero-cloud-trio-speakon-posthub-swango-lessons",
      "posthub-v2-zero-cloud-local-first-desktop-orchestrator",
      "on-device-content-intelligence-rag-critic-mobile-vlm",
      "zero-cloud-secret-isolation-five-channel-publishing-hardening",
      "aldeon-local-first-ai-playbook-desktop-web-mobile",
      "autonomous-publishing-posthub-step-functions",
      "aldeon-unified-edge-ssr-multi-cloud-ecosystem",
    ],
    relatedTopicSlugs: ["applied-ai-rag", "mobile-cross-platform", "cloud-systems-devops"],
    relatedTrackIds: ["local-ai", "fullstack-ventures"],
  },
  {
    slug: "videon",
    name: "VideOn",
    accent: "rose",
    badge: { en: EN_ECO.videoProductionBadge, "pt-BR": PT_ECO.videoProductionBadge },
    meta: { en: EN_ECO.videonMeta, "pt-BR": PT_ECO.videonMeta },
    tagline: { en: EN_ECO.videonTagline, "pt-BR": PT_ECO.videonTagline },
    description: { en: EN_ECO.videonDescription, "pt-BR": PT_ECO.videonDescription },
    chips: { en: EN_ECO.videonChips, "pt-BR": PT_ECO.videonChips },
    liveUrl: "https://aldeon.app/videon",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web, Linux, Windows, macOS",
    sameAs: [
      "https://aldeon.app/videon",
      "https://aldeon.app/videon/guide",
      "https://github.com/Celio1878/videon-services",
    ],
    links: [
      {
        label: { en: EN_ECO.webApp, "pt-BR": PT_ECO.webApp },
        url: "https://aldeon.app/videon",
        primary: true,
      },
      {
        label: { en: EN_ECO.videoGuideApp, "pt-BR": PT_ECO.videoGuideApp },
        url: "https://aldeon.app/videon/guide",
      },
      {
        label: { en: EN_ECO.githubServicesRepo, "pt-BR": PT_ECO.githubServicesRepo },
        url: "https://github.com/Celio1878/videon-services",
      },
    ],
    problemSolved: {
      en: "Creator video editors force a bad tradeoff: either hand raw screen recordings, voiceovers, camera .MOV clips, and gym footage to expensive cloud SaaS tools with subscription lock-in, or manually scrub hours of timeline silence and render by hand. VideOn v0.2 keeps 100% of transcription, 7-language local dubbing, multimodal AI planning, real NLE clip editing, 1080p60/1440p60 FFmpeg Deliver, and 7-language Thumbnails Studio running locally on an 8 GB consumer GPU under Apache-2.0.",
      "pt-BR":
        "Editores de vídeo tradicionais impõem um dilema ruim: enviar gravações de tela, voz, arquivos .MOV e treinos para SaaS caros na nuvem com lock-in de assinatura, ou decupar horas de silêncio manualmente. O VideOn v0.2 executa 100% da transcrição, dublagem local em 7 idiomas, planejamento multimodal com IA, edição NLE real, entrega FFmpeg 1080p60/1440p60 e Thumbnails Studio em 7 idiomas localmente em uma GPU de 8 GB sob licença Apache-2.0.",
    },
    architectureHighlights: {
      en: [
        "Functional-first FastAPI + SQLite WAL orchestrator (Alembic 0001–0008, 59 REST paths / 66 ops + 1 WS, AST-verified via scripts/validate_structure.py) with create_vram_stage_manager sequential RTX 3070 8 GB stages (faster-whisper large-v3-turbo, Kokoro-82M + MIT Piper 7-language TTS dubbing, multimodal qwen3.5:9b CLIP vision, Sana Sprint 0.6B / FLUX.1-schnell NF4).",
        "8 declarative Edit Recipes via RECIPE_REGISTRY, 8 .cube LUTs, QuickTime .MOV HDR-to-SDR ingestion, 6-phase hybrid CLIP Workout Set Deck with bounded 1-decoder inline review, Computer Media Explorer (SavedFolder, bounded deep search, shell=False native pickers, --lan 403 lockdown), and deterministic Alembic 0008 natural ordering (PATCH /assets/reorder, clip_id_map, ClipOrderToolbar).",
        "7-bay browser NLE Studio (including dedicated 7-language Thumbnails Studio bay with 250ms WebP preview, English-leak auto-repair, reusable anti-text AI backdrops, and set-primary export preservation), 0-VRAM finishing (afftdn/adeclick, 2-pass libvidstab), 11-chapter /videon/guide, and ordered .otio/.fcpxml/.mlt exports (99/99 pytest cases).",
      ],
      "pt-BR": [
        "Orquestrador local funcional FastAPI + SQLite WAL (Alembic 0001–0008, 59 rotas REST / 66 operações + 1 WS, validado por AST em scripts/validate_structure.py) com create_vram_stage_manager sequencial para RTX 3070 8 GB (faster-whisper large-v3-turbo, dublagem TTS Kokoro-82M + MIT Piper em 7 idiomas, visão CLIP qwen3.5:9b, Sana Sprint 0.6B / FLUX.1-schnell NF4).",
        "8 Receitas declarativas via RECIPE_REGISTRY, 8 LUTs .cube, ingestão QuickTime .MOV HDR para SDR, Workout Set Deck híbrido CLIP em 6 fases com revisão inline de 1 decoder, Explorador de Mídia (SavedFolder, busca profunda limitada, seletor nativo shell=False, bloqueio --lan 403) e ordenação natural Alembic 0008 (PATCH /assets/reorder, clip_id_map, ClipOrderToolbar).",
        "Studio NLE web de 7 baías (incluindo baía dedicada Thumbnails Studio em 7 idiomas com preview WebP 250ms, reparo de vazamento em inglês, fundos IA anti-texto e preservação set-primary), acabamento 0-VRAM (afftdn/adeclick, libvidstab 2-pass), guia /videon/guide com 11 capítulos e exports .otio/.fcpxml/.mlt ordenados (99/99 testes pytest).",
      ],
    },
    relatedBlueprintSlugs: [
      "videon-multilingual-thumbnails-studio-deterministic-ordering",
      "videon-seven-language-local-dubbing-workout-set-deck-explorer",
      "videon-eight-declarative-recipes-react-music-maintenance",
      "videon-browser-nle-mov-hdr-social-thumbnail-studio",
      "hardening-local-ffmpeg-deliver-pipelines-open-nle-ai-thumbnails",
      "videon-local-first-ai-video-editing-rtx3070-studio",
    ],
    relatedTopicSlugs: ["applied-ai-rag", "mobile-cross-platform", "cloud-systems-devops"],
    relatedTrackIds: ["local-ai", "fullstack-ventures"],
  },
];

export function getAllVentures(): VentureSpec[] {
  return VENTURES;
}

export function getVentureBySlug(slug: string): VentureSpec | undefined {
  return VENTURES.find((v) => v.slug === slug);
}
