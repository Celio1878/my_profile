# CONTEXT.md — Project Context

## What This Project Is
A high-performance web platform serving as **Célio Vieira's** commercial showcase, venture portfolio, and knowledge hub. Designed with a **Terminal & Vector Minimalist** aesthetic, the platform highlights the **Aldeon** umbrella venture studio (`aldeon.app`), 9 live products (SpeakOn, SwanGo, RagOn, MemOn, HandSpeak, Be Your Stories on Web/iOS/Android, Pack, TATU Design, PostHub), developer tooling (NodeJS App Builder, AWS CDK Factory), commercial capabilities, and deep technical blueprints (AI, Lakehouses, Distributed Cloud Systems).

## Owner & Identity
- **Name:** Célio Vieira
- **Identity & Role:** Founder, AI & Data Engineer
- **Core Value Proposition:** Engineering high-precision applied AI pipelines, agents project architecture, and lakehouse architectures — powered by deep foundations in Distributed System Architecture and FullStack Product Engineering.
- **Email:** contact@celiovieira.com
- **Substack:** https://substack.com/@celio1878
- **X (Twitter):** https://x.com/celio1878
- **LinkedIn:** https://www.linkedin.com/in/celio-vieira
- **GitHub (Personal):** https://github.com/Celio1878
- **GitHub (BYS Organization):** https://github.com/BeYourStories
- **YouTube:** https://www.youtube.com/@celio_vieira
- **Twitch:** https://www.twitch.tv/celio1878
- **Medium:** https://medium.com/@celio.vieira1878

## Umbrella Ecosystem & Ventures
- **Aldeon (aldeon.app):** Central venture studio, multi-tenant edge routing (`gru1`), domain-sliced React Router 7 SSR portal (`TypeScript 7 + Biome`), and multi-cloud technology ecosystem orchestrating 9 active products.
- **SpeakOn (aldeon.app/speakon):** 100% free, open-source (Apache-2.0) private English fluency tutor spanning **SpeakOn Web** (`faster-whisper` + `Ollama` + `Kokoro` / `Piper`) and **SpeakOn Mobile** (standalone on-device Expo SDK 58 + RN 0.88 app running `llama.rn` + `whisper.rn` + `react-native-sherpa-onnx` 8 neural voice packs + adaptive Silero VAD patience presets + `speechGuards.ts`, 44 unit tests, zero server/OAuth/telemetry).
- **SwanGo (aldeon.app/swango):** Zero-mock B3-first financial control & market intelligence platform spanning **SwanGo Web** (`$0.00/mo` 20-table `dbt-core` + BigQuery Medallion warehouse, 49/49 dbt tests, 9/9 freshness SLAs, 1,076+ assets, CDI NPV, Risk/Stress & DARF 6015 engines, 6-Stage Simulator, 4-track Academy) and **SwanGo Mobile** (Expo SDK 58 + RN 0.88 + GPU Skia + Dual Local AI: `0 MB` Instant AI + `llama.rn` Qwen3-1.7B / Qwen2.5-1.5B / SmolVLM2-500M, 30 unit tests, Supabase migration `003`).
- **RagOn (aldeon.app/rag-on):** 100% free open developer product sharing Aldeon's air-gapped RAG architecture: live 6-stage BM25 + 3-gram X-Ray playground (`<2ms`, `$0`), client-side Zero-Leak JSON corpus auditor with 1-click Auto-Sanitize, 7-file cross-stack starter kit (`init-rag-on.mjs`), FNV-1a hashed guardrails, and `AP-RAG-01..08` registry.
- **MemOn (aldeon.app/mem-on, formerly OnMemory):** Reusable AI engineering memory governance protocol (`mem-on`), Interactive Stack Composer, client-side `<20KB` memory linter (`-83.6%` token savings), 5-field anti-pattern registry, zero-leak CI auditor, and portable CLI bootstrapper (`init-mem-on.mjs`).
- **HandSpeak (aldeon.app/handspeak):** 60 FPS 3D computer vision Libras sign language translation, MediaPipe WASM tracking, A–Z & 0–10 Three.js WebGL anatomical tutor, Practice Mode scoring, Gemini 3.8 Flash contextual translation, persistent conversation history, 5-track Bilingual Libras Academy (`/handspeak/learn`), and encrypted PeerJS WebRTC video calls.
- **Be Your Stories (BYS):** Cross-platform offline-first digital reading, built-in chapter translation, sub-15ms Meilisearch discovery, instant PIX Pro checkout, and AWS Polly audiobook platform live on [Web Portal](https://aldeon.app/bys), [Apple App Store](https://apps.apple.com/app/bys-be-your-stories/id6812739940), and [Google Play Closed Beta](https://play.google.com/apps/testing/com.aldeon.bys).
- **Pack (aldeon.app/pack):** Smart residential parcel reception locker management with sub-1.2s Gemini 3.8 Flash multimodal OCR, Legend-State v3 local-first state, EventBridge dwell schedulers, and QR + PIN pickup verification live on [Apple App Store](https://apps.apple.com/app/pack/id6797659977) and [Google Play Closed Beta](https://play.google.com/apps/testing/com.aldeon.pack).
- **TATU Design (aldeon.app/tatu):** High-precision edge tattoo stencil decimation (Sobel/Bayer + Gemini 3.8 Flash), 60 FPS AR Skin-Lock, and 4K thermal printing live on [Apple App Store](https://apps.apple.com/app/tatu-design/id6812737660) and [Google Play Closed Beta](https://play.google.com/apps/testing/com.aldeon.tatu).
- **PostHub (aldeon.app/postshub):** 100% free, Apache-2.0 open-source, zero-login, zero-cloud 5-network publishing studio uniting a loopback FastAPI + SQLite WAL Desktop Orchestrator (`127.0.0.1:8010`, OS Keyring Fernet vault, two-lane Ollama, `FLUX.1-schnell` NF4 / `Sana_Sprint` covers, BM25 + 3-gram Voice Memory RAG & `0–100` Editorial Critic) with Standalone Web Draft Mode (zero `IndexedDB` secrets) and Expo SDK 58 Mobile (`Qwen3-4B` + `SmolVLM2-500M`) live on [Apple App Store](https://apps.apple.com/us/app/postshub/id6813979346) and [Google Play Closed Beta](https://play.google.com/apps/testing/com.aldeon.posthub).
- **NodeJS App Builder:** Production-ready microservices CLI generator on npm (`@celio1878/express-app-builder`).
- **AWS CDK Factory:** Modular Infrastructure-as-Code construct library on npm (`@celio1878/cdk-factory`).

## Aesthetic & Palette
- **Design System:** Terminal & Vector Minimalist.
- **Dark Theme Palette:** Carbon black (`#090b10`), titanium gray borders (`#212836`), emerald primary (`#10b981`), amber accent (`#f59e0b`).
- **Interactive Canvas:** Dot-matrix vector grid background with mouse hover illumination (`app/components/interactive-background.tsx`).
- **Brand Imagery:** Pure vector icons and `/me.jpeg` as brand logo, favicon, and author avatar. Zero external screenshot image dependencies.

## Tech Stack
| Layer | Technology |
|---|---|
| Framework | React 19 + React Router 8 (SSR build enabled) |
| Language | TypeScript 6.0.3 (Strict mode, `"paths": { "~/*": ["./app/*"] }`) |
| Styling | Tailwind CSS v4 (with CSS variables in `app/app.css`) |
| UI Primitives | Custom Tailwind/Radix components (`Card`, `Badge`, `Separator`) |
| Icons | `lucide-react` + inline SVGs for brand logos (X, Substack, Medium, LinkedIn, GitHub, YouTube, Twitch) |
| Markdown Engine | **Build-time pipeline**: `marked` v18 + Shiki (dual themes) + `sanitize-html` compile `app/content/blog/*.md` and `app/content/blog/pt-BR/*.md` → `app/content/generated/index.json` (metadata, sanitized `90–158`-char descriptions, `tldr` takeaways, `indexable` gate, + `pt-BR` translations, eager) + per-slug EN and `pt-BR` HTML JSONs (lazy). Zero runtime markdown parsing. |
| i18n | Custom context in `app/i18n.tsx` + `app/lib/profile-translations.ts` + `app/lib/tags.ts` + `app/hooks/use-localized-meta.ts` (complete EN/pt-BR parity across UI, chips, tags, dynamic `<title>`/`<meta>`, Ventures, Topics, Academy, and all 25 native blueprints; EN-only notice on external Substack dispatches; localized dates/numbers via `app/utils/dates.ts`) |
| Build Tool | Vite 8 (via React Router) |
| Package Manager | Bun |
| Deployment | Vercel (Analytics + SpeedInsights + CDN caching & discovery `Link` headers in `vercel.json`); Bun-based Dockerfile; GitHub Actions CI (`.github/workflows/ci.yml`) |
| Brand Assets | `/me.jpeg` (avatar/logo/favicon), `/og.png` (1200×630 OG card, 9 live products), `/og/blog/<slug>.png` (96 indexable article cards), `/og/ventures/<slug>.png` (9 cards), `/og/topics/<slug>.png` (4 cards), `/icon-192.png`, `/icon-512.png`, `/apple-touch-icon.png` — generated by `scripts/build-assets.ts` (sharp). `private/resume.pdf` is kept locally but never served. |

## Route Architecture
| Route | Component | Purpose |
|---|---|---|
| `/` & `/pt` | `app/routes/home.tsx` | Bilingual SSR flagship showcase: identity eyebrow + official handles (`celiovieira.com · @celio_vieira · @celio1878`), h1 value proposition, Aldeon Ecosystem (9 products: featured full-width SpeakOn + 4×2 grid + 2 npm tools linked to `/ventures/:slug`), Capabilities, Latest Discoveries preview, Academy preview, Contact CTA, and `WebSite` + `Person` + `Organization` + `ProfilePage` + `ItemList` `@graph` JSON-LD. |
| `/ventures` & `/pt/ventures` | `app/routes/ventures-index.tsx` | Bilingual index of all 9 Aldeon venture case studies with `CollectionPage` + `ItemList` JSON-LD and visible breadcrumbs. |
| `/ventures/:slug` & `/pt/ventures/:slug` | `app/routes/venture-detail.tsx` | Production architecture case studies for each of the 9 Aldeon products (`SoftwareApplication` + `BreadcrumbList` + `SpeakableSpecification` JSON-LD, related blueprints, topics & Academy tracks). |
| `/topics` & `/pt/topics` | `app/routes/topics-index.tsx` | Bilingual index of curated engineering topic pillar hubs (`Applied AI & RAG`, `Data Lakehouses`, `Distributed Cloud`, `Cross-Platform Engineering`). |
| `/topics/:slug` & `/pt/topics/:slug` | `app/routes/topic-detail.tsx` | Curated topic hub with executive `#tldr`, Wikidata/Wikipedia `Thing` entity graph links, related Aldeon ventures, Academy tracks, and prioritized blueprints/dispatches (`CollectionPage` + `ItemList` + `BreadcrumbList`). |
| `/blog` & `/pt/blog` | `app/routes/blog.tsx` | Knowledge Hub index: 97 technical articles (29 bilingual EN/pt-BR native blueprints + 68 Substack dispatches) with curated Topic Pillar shortcuts, URL-synced filters (`?q=&tag=&source=`), localized topic tags, bilingual search, visible breadcrumbs, and `CollectionPage`/`Blog` JSON-LD. |
| `/blog/:slug` & `/pt/blog/:slug` | `app/routes/blog-post.tsx` | Enhanced SSR reader (EN and native `pt-BR` SSR HTML, real 404 for missing slugs), visible UI breadcrumbs, `#tldr` Key Takeaways, Topic Pillar chips, self-canonical URLs with Substack `isBasedOn`/`sameAs`, `noindex, follow` on ultra-thin (`<300` word) Substack teasers, `TechArticle`/`BlogPosting` + Wikidata `Thing` `about`/`mentions` + `SpeakableSpecification` + `BreadcrumbList` JSON-LD, TOC scroll spy, Shiki code blocks, and tag-ranked related posts. |
| `/academy` & `/pt/academy` | `app/routes/academy.tsx` | Bilingual YouTube Video Academy hub: 4 curriculum tracks, URL-synced filters (`?q=&track=&level=`), visible breadcrumbs, `Course` `ItemList` JSON-LD, and 8 video lessons paired with native Engineering Blueprints. |
| `/academy/:slug` & `/pt/academy/:slug` | `app/routes/academy-lesson.tsx` | Lesson detail & player: click-to-play `youtube-nocookie.com` facade, visible breadcrumbs, learning outcomes, chapters, companion blueprints, and `VideoObject`/`LearningResource` + `BreadcrumbList` JSON-LD. |
| `/about` & `/pt/about` | `app/routes/about.tsx` | Founder profile & GEO hub: visible breadcrumbs, Mission, What I'm Building Now (9-card 3x3 grid), Operating Principles, Entity Summary & Quick Answers (`FAQPage` + `ProfilePage` JSON-LD), and official social channels (`rel="me noreferrer"`). |
| `/sitemap.xml` | `app/routes/sitemap.tsx` | Bilingual XML sitemap (`xmlns:xhtml` + `xmlns:image`) covering core routes, ventures, topics, Academy, and indexable articles (excluding thin `<300` word teasers). |
| `/rss.xml` & `/pt/rss.xml` | `app/routes/rss.tsx` | Bilingual RSS 2.0 feeds (latest 50 indexable articles), linked via `rel="alternate"` in root. |
| `/feed.json` & `/pt/feed.json` | `app/routes/feed-json.tsx` | Bilingual JSON Feed 1.1 endpoints (`application/feed+json`), linked in `<head>` and HTTP `Link` headers. |
| `/llms.txt`, `/.well-known/llms.txt` & `/llms-full.txt` | `app/routes/llms.tsx`, `app/routes/llms-full.tsx` | GEO discovery endpoints exposing canonical identity, aliases, reciprocal Aldeon links (`aldeon.app/celio-vieira`, `aldeon.app/llms.txt`), Aldeon venture case studies, Topic Pillar hubs, Academy tracks, Entity Q&As, and structured article summaries + TL;DRs. |
| `/celiovieira`, `/celio_vieira`, `/celio-vieira`, `/founder` (+ `/pt/*`) | `app/routes/redirect-handle.ts` | Permanent `HTTP 308` handle disambiguation redirects resolving to `/about` (or `/pt/about`). |
| `*` | `app/routes/not-found.tsx` | Catch-all: throws a real 404 rendered as branded HTML by `root.tsx` ErrorBoundary with `noindex, nofollow` (no stack traces in production). |

## Internationalization (i18n)
- Streamlined to strictly **English (`en` as default at `/*`)** and **Brazilian Portuguese (`pt-BR` via SSR `/pt/*` routes & client toggle)**.
- German (`de`) and Spanish (`es`) have been eliminated.
- Persistent user preference in `localStorage` (`preferred-locale`), with `Nav` switching cleanly between `/*` and `/pt/*`.
- **Zero hardcoded user-facing strings** (including aria-labels and code-copy buttons); article counts interpolated into `searchPlaceholder`; dates/numbers formatted per app locale (`formatDate`/`formatNumber`).

## Quality Gates (all must exit 0)
`bun run lint` · `bun run typecheck` · `bun run format:check` · `bun run test` (Vitest, 47 tests across `content-pipeline`, `academy`, and `seo`) · `python3 -m unittest discover -s scripts -p "test_*.py" -v` (`2` GSC CLI unit tests) · `bun run audit:content` · `bun run build` · `bun run audit:seo` (171 sitemap URLs, 107 sitemap images, 0 unresolved JSON-LD refs, UI breadcrumbs, feeds, OG image dimensions, handle 308s & Speakable verified; `--live` checks apex `celiovieira.com` `200`, `www` `308`, and `/about/` `308`) · `bun run smoke` (all SSR smoke checks passing) · `bun run seo:indexnow --dry-run` (175 URLs) · `bun run seo:gsc`. CI runs the full chain on push/PR.
