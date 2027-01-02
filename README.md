# Célio Vieira — Founder, AI & Data Engineer

A modern, high-performance web platform showcasing Célio Vieira's commercial ventures, digital products, applied AI infrastructure, and engineering knowledge. Designed with a **Terminal & Vector Minimalist** aesthetic and built with React Router 8, React 19, Vite, and Tailwind CSS v4.

---

## 🚀 Vision & Objectives

- **The Aldeon Ecosystem:** Showcase **Aldeon** (`aldeon.app`) as the umbrella venture studio alongside 10 active child products:
  - **VideOn:** 100% free Apache-2.0 local-first AI video editing & post-production studio (`aldeon.app/videon`) — 7-bay browser NLE (dedicated 7-language Thumbnails Studio bay), 7-language Kokoro-82M/Piper TTS dubbing, 8 declarative Edit Recipes, hybrid CLIP Workout Set Deck, Computer Media Explorer, Alembic `0001–0008` deterministic ordering, `Cut Out Middle` EDL, `60` OpenAPI paths, `105` pytest cases, `1080p60`/`1440p60`, `.otio`/`.fcpxml`/`.mlt`, and 11-chapter `/videon/guide`.
  - **SpeakOn:** 100% free open-source Studio Bento voice AI tutor (`aldeon.app/speakon`) — 14-voice Kokoro-82M + Piper fallback diagnostics (`X-SpeakOn-Fallback`), Coaching Dashboard (`/speakon/stats`), Debrief, adaptive Reply Length / Tell a Story / 14-turn memory, Listening Blind Mode, `/api/storage` hygiene (`150 MB` LRU), Alembic `0001–0006`, Mandarin Studio, `/speakon/guide`, and standalone on-device Expo SDK 58 mobile app.
  - **SwanGo:** 100% free zero-cloud Apache-2.0 financial intelligence ([aldeon.app/swango](https://aldeon.app/swango)) — `dbt-duckdb` (`49` build nodes), **Brazilian Tax Reform hub** (`/swango/tax-reform` & `/guide`, EC 132/2023 & LC 214/2025, Receita Federal `apuracao-cbs` v2 sync, client-side NT 2025.002-RTC NF-e XML check), tax-aware rebalancing (`R$ 20k` DARF guard), AES-256-GCM `.swango.enc` vault, RAG X-Ray, Nightly ETL, and **SwanGo Mobile** (Expo SDK 58 + GPU Skia + Dual Local AI).
  - **RagOn:** 100% free air-gapped zero-leak RAG studio ([aldeon.app/rag-on](https://aldeon.app/rag-on)).
  - **MemOn:** AI engineering memory governance protocol ([aldeon.app/mem-on](https://aldeon.app/mem-on)).
  - **HandSpeak:** Real-time 3D Libras translation & accessibility ([aldeon.app/handspeak](https://aldeon.app/handspeak)).
  - **Be Your Stories (BYS):** Cross-platform storytelling platform on [Web](https://aldeon.app/bys), [Apple App Store](https://apps.apple.com/app/bys-be-your-stories/id6812739940), and [Google Play Closed Beta](https://play.google.com/apps/testing/com.aldeon.bys).
  - **Pack:** Autonomous condo mailroom automation ([Web](https://aldeon.app/pack), [Apple App Store](https://apps.apple.com/app/pack/id6797659977), [Google Play Closed Beta](https://play.google.com/apps/testing/com.aldeon.pack)).
  - **TATU Design (T3O2):** AI tattoo stencil studio & AR skin projection ([Web](https://aldeon.app/tatu), [Apple App Store](https://apps.apple.com/app/tatu-design/id6812737660), [Google Play Closed Beta](https://play.google.com/apps/testing/com.aldeon.tatu)).
  - **PostHub:** Multi-platform social content distribution ([Web](https://aldeon.app/postshub), [Apple App Store](https://apps.apple.com/us/app/postshub/id6813979346), [Google Play Closed Beta](https://play.google.com/apps/testing/com.aldeon.posthub)).
  - **NodeJS App Builder & AWS CDK Factory:** Modular developer tooling on npm.
- **Knowledge Hub (`/blog`):** In-depth technical blueprints and architectural retrospectives on AI, Lakehouses, Cloud, and Product Engineering, plus Substack dispatches.
- **Founder Profile (`/about`):** Personal mission, what is currently being built, operating principles, and direct collaboration channels.
- **Bilingual Reach:** English (`en`, default) and Brazilian Portuguese (`pt-BR`) with automatic browser language detection and instant `EN / PT` toggle.

---

## 🧭 Route Architecture

- `/` & `/pt` — **Flagship Showcase:** Value proposition hero, Aldeon Ecosystem vector cards, core capabilities, and latest insights preview.
- `/ventures` & `/ventures/:slug` (+ `/pt/*`) — **Aldeon Venture Case Studies:** Bilingual production architecture pages for all 10 Aldeon products.
- `/topics` & `/topics/:slug` (+ `/pt/*`) — **Topic Pillar Hubs:** Curated hubs for Applied AI & RAG, Data Lakehouses, Distributed Cloud, and Cross-Platform Engineering.
- `/blog` & `/blog/:slug` (+ `/pt/*`) — **Knowledge Hub & Article Reader:** 113 compiled articles (43 bilingual EN/pt-BR native blueprints + 70 Substack dispatches) with Shiki syntax highlighting, `#tldr`, JSON-LD, and real 404s.
- `/academy` & `/academy/:slug` (+ `/pt/*`) — **YouTube Video Academy:** 4 curriculum tracks and 8 bilingual lessons with click-to-play privacy-first facade.
- `/about` & `/pt/about` — **Founder Manifesto & Architecture Hub:** Terminal identity & live impact snapshot, 4-pillar Local-First Architecture Thesis, Aldeon lead card + 10 individual product cards (5×2 grid), operating principles, FAQPage quick answers, collaboration focus, and direct contact channels.
- `/sitemap.xml`, `/rss.xml` (`/pt/rss.xml`), `/feed.json` (`/pt/feed.json`), `/llms.txt` (`/.well-known/llms.txt`), `/llms-full.txt` — Bilingual SEO & GEO discovery endpoints.
- `*` — Branded 404/error page (no stack traces in production).

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19 + React Router 8 (with SSR build) |
| **Language** | TypeScript 6.0.3 (Strict mode) |
| **Styling** | Tailwind CSS v4 (Terminal & Vector Minimalist palette) |
| **Interactive Canvas** | HTML5 dot-matrix vector grid with mouse flashlight illumination |
| **Markdown Engine** | Build-time pipeline: `marked` v18 + Shiki (dual themes) + `sanitize-html` → metadata index + lazy per-article HTML |
| **UI Primitives** | Custom Radix/Tailwind components (`Card`, `Badge`) + `@tailwindcss/typography` |
| **Icons** | `lucide-react` + canonical brand SVGs (`app/components/brand-icons.tsx`) |
| **Internationalization** | Custom Context (`app/i18n.tsx` + `app/lib/profile-translations.ts`), `en` & `pt-BR`, full parity |
| **Package Manager** | Bun |
| **Hosting & Analytics** | Vercel (Analytics + SpeedInsights + custom outbound events); Bun Dockerfile; GitHub Actions CI |

---

## 📦 Getting Started

### Prerequisites
- [Bun](https://bun.sh/) (v1.3 or later) installed locally.

### Development
```bash
# Install dependencies
bun install

# Start development server
bun run dev
```

### Validation & Build
```bash
# Sync latest technical dispatches from Substack, then recompile content
bun run sync-substack
bun run content:build

# Full quality gate chain (also runs in CI)
bun run lint          # ESLint, zero warnings
bun run typecheck     # React Router typegen + tsc
bun run format:check  # Prettier
bun run audit:structure # Laws 7-8 functional-first + <=100 LOC check
bun run test          # Vitest suite (47 tests)
bun run audit:content # Corpus + compiled index integrity
bun run build         # Production client + SSR bundles
bun run perf:budget   # Gzipped JS/CSS bundle budgets
bun run audit:seo     # SEO/GEO & JSON-LD graph audit
bun run smoke         # SSR smoke tests against the production server
bun run seo:indexnow --dry-run # IndexNow URL verification

# Regenerate brand assets (OG card + PWA icons) after changing public/me.jpeg
bun run scripts/build-assets.ts
```

---

## 🤖 Governance & Guidelines

- [AGENTS.md](./AGENTS.md) — Autonomous agent operating manual, execution workflows, and error prevention checklists.
- [RULES.md](./RULES.md) — Project architecture, coding standards, and UI invariants.
- [CONTEXT.md](./CONTEXT.md) — Full project context and system architecture.
- [MEMORY.md](./MEMORY.md) — Solved problems, framework quirks, and lessons learned.
- [TASKS.md](./TASKS.md) — Completed milestones and future roadmap.
- [SUMMARY.md](./SUMMARY.md) — Session-by-session learning and change log.
