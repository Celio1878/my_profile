# TASKS.md — Project Roadmap & Progress

## Completed Tasks

### Phase 1: Entrepreneurial Pivot & Route Architecture
- [x] Redefined project vision from job resume/CV to commercial venture showcase and knowledge hub.
- [x] Redefined application architecture to multi-page structure in `app/routes.ts`:
  - [x] `/`: Flagship showcase (Hero, Aldeon Ecosystem, Capabilities, Insights preview, Contact)
  - [x] `/blog`: Knowledge Hub index with Substack banner, search, and topic tags
  - [x] `/blog/:slug`: Dynamic blog post reader with Markdown rendering
  - [x] `/about`: Streamlined founder profile (Mission, Current builds, Principles, Socials)
- [x] Completely removed legacy corporate employment history, education lists, certifications, and embedded PDF viewer.

### Phase 2: Dependency Upgrades
- [x] Upgraded `react-router`, `@react-router/node`, `@react-router/serve`, and `@react-router/dev` to `8.4.0`.
- [x] Installed `marked@18.1.0` for in-repository Markdown parsing.
- [x] Upgraded `react-intersection-observer` to `11.0.1`.
- [x] Upgraded `@types/node` to `26.6.4`.
- [x] Fixed `tsconfig.json` compiler options (`baseUrl` removal and path resolution).

### Phase 3: Terminal & Vector Minimalist Redesign
- [x] Redesigned visual palette in `app/app.css` (carbon `#090b10`, titanium `#212836`, emerald `#10b981`, amber `#f59e0b`).
- [x] Implemented interactive dot-matrix canvas vector grid in `app/components/interactive-background.tsx`.
- [x] Set canonical brand logo, favicon, and author avatar to `/me.jpeg`.
- [x] Removed all references to deleted PNG screenshots (`public/*.png`).
- [x] Updated title and metadata across all pages to `Célio Vieira — Founder, AI & Data Engineer`.

### Phase 4: Aldeon Ecosystem & Child Ventures
- [x] Featured **Aldeon** (`aldeon.app`) as the umbrella venture studio.
- [x] Built vector showcase cards for child apps:
  - [x] **Be Your Stories (BYS)** (Web, iOS App Store, Android Google Play)
  - [x] **Pack** (Autonomous condo mailroom notifications)
  - [x] **TATU Design (T3O2)** (AI tattoo studio & generative art)
  - [x] **PostHub** (Multi-platform social content distribution)
  - [x] **NodeJS App Builder** & **AWS CDK Factory** (Developer infrastructure on npm)

### Phase 5: Streamlined Internationalization (EN / PT-BR)
- [x] Permanently eliminated German (`de`) and Spanish (`es`).
- [x] Retained strictly English (`en`, default) and Brazilian Portuguese (`pt-BR`).
- [x] Added binary `EN / PT` toggle in desktop navigation and mobile drawer.
- [x] Fully translated and synchronized all dictionaries in `app/lib/profile-translations.ts`.

### Phase 6: Channels, Substack & Contact Overhaul
- [x] Updated primary contact email to `contact@celiovieira.com`.
- [x] Integrated X (Twitter) (`https://x.com/celio1878`).
- [x] Integrated Substack (`https://substack.com/@celio1878`) with dedicated callout banner on `/blog`.
- [x] Maintained LinkedIn, GitHub (personal & BYS), and YouTube.

### Phase 7: Governance & Verification
- [x] Created & updated `AGENTS.md`, `RULES.md`, `CONTEXT.md`, `MEMORY.md`, `SUMMARY.md`, `TASKS.md`, `README.md`.
- [x] Passed `bun run lint` with exit code 0 (`--max-warnings=0`).
- [x] Passed `bun run typecheck` with exit code 0.
- [x] Passed `bun run build` with exit code 0.

### Phase 8: Job-Seeking Tone Elimination & Substack Articles Sync
- [x] Simplified main route hero bio to exact copy: "Engineering high-precision applied AI pipelines, agents project architecture, and lakehouse architectures — powered by deep foundations in Distributed System Architecture and FullStack Product Engineering."
- [x] Removed hero top status badge and avatar "ONLINE" badge.
- [x] Removed location note ("Minas Gerais, Brazil • Available for Global Remote Advisory & Collaboration") from both `/` and `/about`.
- [x] Created `scripts/sync-substack.ts` and synced 68 technical essays from Substack into `app/content/blog/`.
- [x] Enhanced `app/lib/blog.ts` to parse `canonicalUrl`.
- [x] Enhanced `app/routes/blog.tsx` with Substack badges and direct external links.
- [x] Enhanced `app/routes/blog-post.tsx` with canonical SEO link and dedicated Substack dispatch banner.
- [x] Added `sync-substack` script to `package.json`.

### Phase 9: Profile Narrative Expansion & Deep Technical Profile
- [x] Analyzed `public/resume.pdf` for engineering competencies, cloud architecture specialization, petabyte lakehouses, and self-hosted AI inference.
- [x] Expanded `{dict.about.missionParagraphs}` into 4 structured, technically rich paragraphs in `app/lib/profile-translations.ts` in both `en` and `pt-BR`.
- [x] Updated `app/routes/about.tsx` with responsive multi-paragraph layout (`space-y-4 max-w-3xl`) and top-aligned avatar (`items-center md:items-start`).
- [x] Strictly avoided corporate employer names, job titles, or date ranges.
- [x] Passed all quality gates (`bun run lint`, `bun run typecheck`, `bun run build`).

### Phase 10: Aldeon Platform Synchronization & HandSpeak Integration
- [x] Synchronized professional profile with latest architectural breakthroughs from the Aldeon platform (`/aldeon`).
- [x] Integrated **HandSpeak** (`aldeon.app/handspeak`) as the 5th child venture across Ecosystem showcase and About page with full-width prominence (`md:col-span-2`), highlighting 60 FPS 3D MediaPipe tracking, Three.js WebGL anatomy tutor, and PeerJS WebRTC encrypted video calls.
- [x] Upgraded all 5 venture cards and Aldeon flagship card with comprehensive button actions:
  - [x] Direct web portal links (`https://aldeon.app/<product>`)
  - [x] Live Apple App Store links (Be Your Stories `id6812739940`, TATU Design `id6742352840`)
  - [x] Google Play Closed Beta testing links with `(Beta)` badge (`https://play.google.com/apps/testing/com.aldeon.*`)
  - [x] Dedicated Technical Deep-Dive buttons linking directly to `/blog/:slug`
- [x] Authored 5 new native, in-depth architectural blueprint articles in `app/content/blog/`:
  - [x] `engineering-handspeak-3d-libras-ai.md`
  - [x] `aldeon-unified-edge-ssr-multi-cloud-ecosystem.md`
  - [x] `architecting-pack-multimodal-ocr-logistics.md`
  - [x] `building-tatu-design-ai-stencil-ar-studio.md`
  - [x] `autonomous-publishing-posthub-step-functions.md`
- [x] Updated `building-be-your-stories.md` with Meilisearch sub-15ms discovery, AWS Polly neural audiobook synthesis Lambdas, and updated store links.
- [x] Protected all 8 native technical articles in `scripts/sync-substack.ts` and successfully verified Substack synchronization.
- [x] Expanded "What I'm Building Now" on `/about` to 6 balanced cards (2x3 grid) and enriched Capabilities pillars in both EN and PT-BR.
- [x] Updated project documentation (`CONTEXT.md`, `MEMORY.md`, `TASKS.md`, `SUMMARY.md`).
- [x] Passed all quality verification gates (`bun run lint`, `bun run typecheck`, `bun run build`).

### Phase 11: Substack Sanitization & Rich Knowledge Hub Experience
- [x] Root-caused and resolved HTML tag leakage on Substack:
  - [x] Identified that Substack drafts API requires ProseMirror JSON (`{"type": "doc", "content": [...]}`) instead of raw HTML strings.
  - [x] Built `html_to_prosemirror` parser in `/home/celio1878/Documents/projects/aldeon/posts/services/src/common/substack_api.py`.
  - [x] Configured `create_draft` in `publish_substack/handler.py` to set `"audience": "everyone"` and `"write_comment_permissions": "everyone"`.
  - [x] Verified ProseMirror JSON structure with isolated unit test.
- [x] Rebuilt Substack sync engine in `scripts/sync-substack.ts`:
  - [x] Added `decodeHtmlEntities` handling multi-pass escaped entities (`&lt;`, `&gt;`, `&amp;`, `&#39;`).
  - [x] Added `htmlToCleanMarkdown` and `cleanExcerpt` extracting rich prose without HTML tags.
  - [x] Re-synced and sanitized all 68 Substack dispatches.
  - [x] Automated audit confirmed 0 of 76 files have raw HTML tags.
- [x] Enriched data layer in `app/lib/blog.ts`:
  - [x] Added `BlogPostHeading` interface (`id`, `text`, `level`).
  - [x] Added `wordCount`, `readTime`, `excerpt`, `headings`, and `source: "native" | "substack"` to `BlogPost`.
- [x] Redesigned `/blog` Knowledge Hub in `app/routes/blog.tsx`:
  - [x] Added segmented source filter tabs (`All Articles (76)`, `Engineering Blueprints (8)`, `Substack Dispatches (68)`).
  - [x] Added topic tag badges with post counts.
  - [x] Added article metadata bar (date, source badge, word count, reading time).
  - [x] Added outline section chips (`§ Heading`) linking directly to post sections.
- [x] Upgraded `/blog/:slug` Reader in `app/routes/blog-post.tsx`:
  - [x] Added sticky reading progress indicator bar at the top of the viewport.
  - [x] Added interactive Table of Contents (TOC) with active section highlight.
  - [x] Applied modern typography standards (`text-balance` on headings, `text-pretty` on body, `max-w-[75ch]`).
  - [x] Added tag-ranked related posts cards at the bottom.
- [x] Synchronized bilingual keys (`en` and `pt-BR`) in `app/lib/profile-translations.ts`.
- [x] Passed all quality gates: `bun run lint` (0 errors, 0 warnings), `bun run typecheck` (0 errors), `bun run build` (0 errors).

### Phase 12: Live Substack Corpus Sanitization & Full-Content Knowledge Hub Sync
- [x] Audited all 87 published posts on `https://celio1878.substack.com` using `SUBSTACK_SESSION_COOKIE` from AWS Secrets Manager (`linkedin-posts-prod-secrets`, `--profile adm`).
- [x] Deleted all 19 `"Automated Newsletter Update"` fallback posts on Substack (`DELETE /api/v1/drafts/{id}`).
- [x] Sanitized all 68 substantive articles into clean ProseMirror JSON (`draft_body`):
  - [x] Unescaped multi-layer HTML entities (`&lt;`, `&gt;`, `&amp;`, `&quot;`, `&#39;`).
  - [x] Trimmed incomplete trailing sentences and dangling heading fragments across 16 cut-off posts.
  - [x] Cleaned `# Deep Dive: ...` Markdown prefix on post `200012832`.
  - [x] Set `audience: "everyone"` and `write_comment_permissions: "everyone"` across all 68 posts.
- [x] Completed Substack OTP step-up verification with persistent `MozillaCookieJar`, updated `SUBSTACK_SESSION_COOKIE` in AWS Secrets Manager (`--profile adm`), and silently republished all 68 posts (`POST /api/v1/drafts/{id}/publish` with `{"send": false}`).
- [x] Hardened `ProseMirrorBuilder` in `aldeon/posts/services/src/common/substack_api.py` (flushing unclosed blocks, handling nested `<li><p>` tags, and clearing inline marks at block boundaries).
- [x] Upgraded `scripts/sync-substack.ts` and re-synced all 68 full-length Substack articles and their real `<h2>`/`<h3>` headings into `app/content/blog/*.md`.
- [x] Verified 0 exposed HTML tags on both the live Substack public API (`celio1878.substack.com/api/v1/posts`) and local `app/content/blog/*.md`, and passed `bun run lint`, `bun run typecheck`, and `bun run build`.

### Phase 13: Aldeon 7-Product Ecosystem Synchronization (SwanGo, OnMemory & HandSpeak Academy)
- [x] Upgraded `app/components/sections/ventures.tsx` to showcase all **7 active Aldeon products**:
  - [x] Featured **SwanGo** (`aldeon.app/swango`) as full-width highlight card (`md:col-span-2`) with quick actions to 6-Stage Simulator (`/swango/simulator`), 4-Track Financial Academy (`/swango/learn`), and native blueprint.
  - [x] Paired `(Be Your Stories + Pack)`, `(TATU Design + PostHub)`, and `(HandSpeak + OnMemory)` in 3 balanced two-column rows above the 2-column Open-Source Developer Tooling grid.
  - [x] Surfaced **HandSpeak Academy** (`/handspeak/learn`) and **OnMemory Stack Composer & Linter** (`/on-memory`) direct actions.
- [x] Authored 2 new native Engineering Blueprints and upgraded 2 existing blueprints (10 protected blueprints / 78 total articles):
  - [x] `app/content/blog/architecting-swango-dbt-bigquery-medallion-b3-finance.md`
  - [x] `app/content/blog/on-memory-deterministic-ai-engineering-governance.md`
  - [x] Updated `aldeon-unified-edge-ssr-multi-cloud-ecosystem.md` (7 products, domain-sliced portal, `oxc-parser` AST i18n parity, `verify:ssr` across 164 renders).
  - [x] Updated `engineering-handspeak-3d-libras-ai.md` (57+ poses, Camera Practice Mode, synced cadence presets, 5-track Bilingual Libras Academy, zero-cost solo webcam isolation).
  - [x] Protected all 10 native blueprints in `scripts/sync-substack.ts`.
- [x] Expanded `/about` `"What I'm Building Now"` to 8 balanced cards (`sm:grid-cols-2 lg:grid-cols-4`) and enriched Capabilities & bilingual EN/PT-BR dictionaries in `app/lib/profile-translations.ts`.
- [x] Updated governance docs (`CONTEXT.md`, `MEMORY.md`, `TASKS.md`, `SUMMARY.md`) and verified `bun run lint`, `bun run typecheck`, and `bun run build`.

### Phase 14: Full-Application Audit & Remediation (P0 + P1 + P2 quick wins)
- [x] **P0 — Critical fixes:**
  - [x] Root-caused literal `**bold**`/`` `code` `` rendering (marked v18 `parseInline(tokens)` API) and eliminated the bug class with a build-time content pipeline.
  - [x] Added `@tailwindcss/typography` + `.markdown-body` tuning so article lists/tables/inline code render correctly.
  - [x] Rewrote broken Dockerfile on `oven/bun:1` with `bun.lock` (was `npm ci` + nonexistent `package-lock.json`).
  - [x] Real HTTP 404 for missing articles (`loader` throw) and unknown routes (catch-all), rendered by a branded, i18n ErrorBoundary (no prod stack traces).
  - [x] Home `<h1>` + identity eyebrow; removed duplicate static `<title>` from root.
  - [x] Sanitized the markdown pipeline: `sanitize-html`, escaped link attributes, blocked `javascript:`/`data:` schemes, fence-aware entity decoding.
  - [x] Guarded clipboard (fallback + `.catch`) and cleaned up all timers.
- [x] **P1-8 — Build-time pipeline & bundle splitting:** `scripts/build-blog.ts` + `scripts/lib/markdown.ts` compile 78 articles into metadata index (eager) + per-slug sanitized Shiki-highlighted HTML (lazy). Shared client chunk 752KB → 163KB; zero runtime markdown parsing.
- [x] **P1-9 — Complete i18n:** every hardcoded string (badges, banners, share, author box, errors, aria-labels, copy buttons) moved into both dictionaries (151 keys, verified parity); localized dates/numbers; interpolated article counts; fixed "multiconas" → "multicontas".
- [x] **P1-10 — SEO package:** `/sitemap.xml` + `/rss.xml` resource routes (robots.txt reference now resolves), canonical + Twitter cards on all routes, BlogPosting JSON-LD, generated 1200×630 `og.png` + 192/512 PWA icons + apple-touch-icon, corrected manifest.
- [x] **P1-11 — Accessibility:** skip link, mobile drawer focus trap + scroll lock, `aria-pressed` filters, keyboard-visible heading anchors, real TOC scroll spy (IntersectionObserver), semantic `h3` card titles.
- [x] **P1-12 — Assets:** canonical `brand-icons.tsx` (fixed corrupted X glyph), removed `favicon.png`/`working.JPEG`, moved `resume.pdf` to gitignored `private/`.
- [x] **P1-13 — Sync hardening:** word-boundary tags, paginated validated fetch, stale pruning, safe trailing trim, no fabricated word counts, import-safe module; `audit:content` integrity gate.
- [x] **P1-14 — UX/perf:** top navigation indicator replaces full-page Loader; single reading-progress bar; rAF-throttled scroll; `HashLink` client-side section nav; consistent Contact CTA; URL-synced blog filters; canvas matchMedia caching + reduced-motion resize fix + pointer-only listeners.
- [x] **P1-15 — Hygiene:** Prettier config + one-time format + `format:check` gate; removed dead components/exports/keys/deps; fixed eslint config header.
- [x] **P1-16 — QA automation:** Vitest suite (20 tests), `smoke-ssr.ts` (10 SSR assertions), GitHub Actions CI running the full gate chain.
- [x] **P2 quick wins:** RSS feed, Vercel Analytics outbound events (stores/Aldeon/Substack/npm/socials), Shiki syntax highlighting (dual themes), Web Share API + LinkedIn share buttons.
- [x] Updated governance docs (`CONTEXT.md`, `MEMORY.md`, `RULES.md`, `TASKS.md`, `SUMMARY.md`, `README.md`, `AGENTS.md`).
- [x] Passed all gates: `lint`, `typecheck`, `format:check`, `test`, `audit:content`, `build`, `smoke`.

### Phase 15: Twitch & Medium Integration, Academy Video Hub, and Local AI Blueprint
- [x] Added canonical `TwitchIcon` & `MediumIcon` SVGs in `app/components/brand-icons.tsx`.
- [x] Integrated **Twitch** (`https://www.twitch.tv/celio1878`) and **Medium** (`https://medium.com/@celio.vieira1878`) across Footer, Contact (`4×2` grid), About (`4×2` grid), Home `Person` JSON-LD `sameAs`, and `/blog` banner & author bio (Medium).
- [x] Launched **Academy** (`/academy` and `/academy/:slug`) with 4 engineering tracks, 8 bilingual lessons (`upcoming` + `published` YouTube support), privacy-first click-to-play `youtube-nocookie.com` facade (`app/components/youtube-player.tsx`), `VideoObject`/`LearningResource` JSON-LD, Nav/Footer/Sitemap links, and Home `<AcademyPreview />`.
- [x] Authored protected native Engineering Blueprint [`app/content/blog/local-ai-coding-stack-ollama-opencode-qwen3.md`](app/content/blog/local-ai-coding-stack-ollama-opencode-qwen3.md) covering Ollama, OpenCode, Qwen 3.5, Qwen3-Coder, problem solving + OnMemory synergy, FinOps savings, limitations, and hardware sizing anchored on the RTX 3070 8GB + Ryzen 7 3700X + 32GB DDR4-3600 + NVMe/HDD workstation.
- [x] Added `tests/academy.test.ts` (Academy catalog & 1:1 EN/PT-BR dictionary parity) and extended `scripts/smoke-ssr.ts`.

### Phase 16: Full `/aldeon` 8-Product Ecosystem Sync (`RagOn`, `MemOn` Rebrand & Mobile Store Launches)
- [x] Redesigned `app/components/sections/ventures.tsx` into a symmetrical `4×2` 8-product grid: `(SwanGo + RagOn)`, `(MemOn + HandSpeak)`, `(Be Your Stories + Pack)`, and `(TATU Design + PostHub)`.
- [x] Integrated **RagOn** (`https://aldeon.app/rag-on`) and rebranded **OnMemory → MemOn** (`https://aldeon.app/mem-on`, `init-mem-on.mjs`) across Ventures, Capabilities, About (`4×2`), and Academy (`app/lib/academy.ts`).
- [x] Updated all 4 mobile apps with live Apple App Store links (`bys-be-your-stories/id6812739940`, Pack `id6797659977`, TATU `id6812737660`, PostHub `id6813979346`), canonical `/postshub` URL, `Gemini 3.8 Flash` upgrades, SwanGo `49/49` dbt tests & risk/stress engines, and Aldeon `TypeScript 7` + `Biome`.
- [x] Authored protected native blueprint `app/content/blog/ragon-air-gapped-zero-leak-rag-studio.md` (`PROTECTED_SLUGS` → 12 total / 80 articles) and synchronized 5 existing blueprints (`aldeon`, `on-memory/mem-on`, `pack`, `posthub`, `local-ai`).
- [x] Extended `scripts/smoke-ssr.ts` and updated governance docs (`CONTEXT.md`, `MEMORY.md`, `TASKS.md`, `SUMMARY.md`).

### Phase 17: Antigravity (agy) & Gemini 4 Engineering Blueprint
- [x] Authored protected native blueprint `app/content/blog/mastering-gemini-models-in-antigravity-agy.md` (`PROTECTED_SLUGS` → 13 total / 81 articles) covering Gemini 4 tiers (`Hydrogen`, `Neon`, `Argon`, `Carbon`), dual-phase Orchestrator Mode & `/swarm`, `/plan` + `/grill-me`, `24 KB` / `20k`-token rule caps + MemOn (`<20KB`) memory layering, OS sandbox & `.agents/hooks.json` security, real failure modes, capability bounds, and cloud-vs-local hybrid workflow.
- [x] Added bidirectional cross-link in `app/content/blog/local-ai-coding-stack-ollama-opencode-qwen3.md` and attached the blueprint as a companion read on Academy Track 1 Lesson 2 (`app/lib/academy.ts`).
- [x] Extended `scripts/smoke-ssr.ts` to **16 checks** covering the new article route and `/sitemap.xml` entry, and updated governance documentation (`CONTEXT.md`, `MEMORY.md`, `TASKS.md`, `SUMMARY.md`).

### Phase 18: Antigravity (agy) Command Field Manual (Part 3)
- [x] Authored protected native blueprint `app/content/blog/antigravity-agy-commands-complete-guide.md` (`PROTECTED_SLUGS` → 14 total / 82 articles) breaking down all 47 official built-in `agy` TUI `/` commands across 5 operational categories, 5 command-chaining playbooks, common mistakes, and custom `/` skill authoring via `.agents/skills/<name>/SKILL.md`.
- [x] Synchronized reciprocal Part 1–3 links across `local-ai-coding-stack-ollama-opencode-qwen3.md` and `mastering-gemini-models-in-antigravity-agy.md`, and attached the blueprint to Academy Track 1 Lesson 2 (`app/lib/academy.ts`).
- [x] Extended `scripts/smoke-ssr.ts` to **17 checks** and updated governance documentation (`CONTEXT.md`, `MEMORY.md`, `TASKS.md`, `SUMMARY.md`).

### Phase 19: Full Bilingual (`en` / `pt-BR`) Coverage Across App, Tags, Meta & All 14 Native Blueprints
- [x] Upgraded `scripts/lib/markdown.ts` (`NFD` diacritic-safe heading slugs), `scripts/build-blog.ts` (`availableLocales`, `translations["pt-BR"]`, lazy `generated/pt-BR/<slug>.json` chunks), `scripts/audit-content.ts` (100% native PT-BR coverage audit), and `app/lib/blog.ts` (`resolvePostForLocale`, localized lazy loader).
- [x] Translated all **14 native Engineering Blueprints** (`~20.9k` words) cleanly into natural Brazilian Portuguese (`app/content/blog/pt-BR/*.md`), keeping canonical product/CLI/tech terminology and 100% passing `audit:content`.
- [x] Added shared topic tag localization (`app/lib/tags.ts`), dynamic SSR-safe client head metadata sync (`app/hooks/use-localized-meta.ts`), full 1:1 EN/`pt-BR` dictionaries for remaining hero chips, all 8 product cards, card sub-badges, npm labels, ARIA labels, and English-original Substack dispatch notice (`app/lib/profile-translations.ts`).
- [x] Wired `resolvePostForLocale`, translated tags, bilingual search, dynamic `document.title`/`<meta>`, and lazy `pt-BR` article hydration cleanly across `home`, `about`, `blog`, `blog-post`, `academy`, `academy-lesson`, `latest-insights`, `academy-preview`, `youtube-player`, `hero`, `ventures`, `contact-section`, `footer`, and `error-boundary-page`.
- [x] Expanded Vitest coverage to **29 tests** (`tests/content-pipeline.test.ts` 21, `tests/academy.test.ts` 8), passed all quality gates, and updated governance documentation.

### Phase 20: Technical SEO, Bilingual SSR (`/pt`), Cold-Search Entity Disambiguation & GEO
- [x] Implemented `app/lib/locale-routing.ts` and registered SSR `/pt` prefix routes (`/pt`, `/pt/about`, `/pt/blog`, `/pt/blog/:slug`, `/pt/academy`, `/pt/academy/:slug`) in `app/routes.ts` with synchronized `app/i18n.tsx`, `useLocalizedPath`, `Nav` EN/PT route switching, and SSR `<html lang>` + `hreflang` alternates.
- [x] Built interconnected Schema.org `@graph` builders in `app/lib/seo.ts` (`WebSite` + `SearchAction`, canonical `Person` with `alternateName`, `identifier` handles, Wikidata `knowsAbout`, `Aldeon` `Organization`, `ProfilePage`, `ItemList` of 8 `SoftwareApplication` products + 2 `SoftwareSourceCode` npm tools, `TechArticle`/`BlogPosting` + `SpeakableSpecification`, `Course`/`VideoObject`, `BreadcrumbList`, and `FAQPage`).
- [x] Exposed exact handle & name tokens (`celiovieira`, `@celio_vieira`, `@celio1878`, `celio-vieira`) visibly across Hero, About, and Contact social cards, marked official links with `rel="me noreferrer"`, and added the bilingual Entity Summary & Quick Answers section (`FAQPage`) on `/about`.
- [x] Switched all `/blog/:slug` posts to self-canonical on `celiovieira.com` (preserving Substack `isBasedOn`/`sameAs` attribution) with `noindex, follow` + EN canonical protection on untranslated `/pt/blog/<substack>` routes.
- [x] Created `/llms.txt`, `/llms-full.txt`, bilingual `xmlns:xhtml` `/sitemap.xml`, AI-crawler-welcoming `public/robots.txt`, `GOOGLE_SITE_VERIFICATION` env hook in `app/root.tsx`, IndexNow verification key + `scripts/submit-indexnow.ts` (`bun run seo:indexnow`), and `vercel.json` (`www` → apex redirect + `Link` header).
- [x] Fixed `not-found.tsx` default export + `root.tsx` `useRouteError()` `<head>` fallback (`<title>` + `noindex, nofollow` on 404s).
- [x] Added `tests/seo.test.ts` (9 tests → 38 total Vitest tests) and expanded `scripts/smoke-ssr.ts`.

### Phase 21: AI Mode Disambiguation, SERP Snippet Tuning, Blueprint OG Cards & CI SEO Gate
- [x] Added `WebSite` `@id` reference stubs (`buildWebSiteReferenceNode()`) across all sub-page JSON-LD `@graph`s (`0` unresolved `@id` refs across all 120 sitemap URLs) and added `SpeakableSpecification` to `ProfilePage` on `/` and `/about`.
- [x] Added Schema.org `disambiguatingDescription` on both `Person` (`#person`) and `Aldeon` (`#organization`, `https://aldeon.app`) plus `Entity Disambiguation` sections in `/llms.txt`, `/llms-full.txt`, and `/about` FAQ items separating `Célio Vieira` / `celiovieira` and `aldeon.app` from homonyms and unrelated apps.
- [x] Unified `Célio Vieira (celiovieira)` inside `<title>` under 60 chars and clamped core/article `<meta name="description">` strings to `<= 158` chars via `clampMetaText()`.
- [x] Added `noindex, follow` on filtered `/blog?...` and `/academy?...` URLs while preserving clean canonicals.
- [x] Updated `scripts/build-assets.ts` (`8 live products` on `public/og.png` + 14 per-blueprint 1200×630 PNG cards in `public/og/blog/*.png`), wired `getPostOgImageUrl(post)`, and added `xmlns:image` `<image:image>` tags in `app/routes/sitemap.tsx`.
- [x] Created `scripts/audit-seo.ts` (`bun run audit:seo`), expanded `tests/seo.test.ts` (10 tests → 39 total Vitest tests) and `scripts/smoke-ssr.ts`, and added `audit:seo` to `.github/workflows/ci.yml`.

### Phase 22: Ventures & Topic Pillar Hubs, Substack Hygiene, `#tldr`, Feeds & Edge Polish
- [x] Added bilingual Per-Venture Case Studies (`/ventures`, `/ventures/:slug` + `/pt/*` in `app/lib/ventures.ts`, `app/routes/ventures-index.tsx`, `app/routes/venture-detail.tsx`) and Curated Topic Pillar Hubs (`/topics`, `/topics/:slug` + `/pt/*` in `app/lib/topics.ts`, `app/routes/topics-index.tsx`, `app/routes/topic-detail.tsx`) cross-linked from Homepage Venture cards, Blog index, Article headers, Footer, Sitemap, `llms.txt`, and `llms-full.txt`.
- [x] Fixed raw `# ` Markdown leaks and short meta descriptions via `sanitizeDescription()` in `scripts/lib/markdown.ts`, `scripts/build-blog.ts`, and `scripts/sync-substack.ts`, gated ultra-thin (`<300` word) Substack teasers as `noindex, follow` (omitted from `/sitemap.xml` & IndexNow), and extracted build-time `tldr` takeaways rendered in `<TldrBox />` (`#tldr` wired to `SpeakableSpecification`).
- [x] Added `<Breadcrumbs />` (`app/components/breadcrumbs.tsx`) matching shared `app/lib/seo.ts` `BreadcrumbList` builders 1:1 across every sub-page, added Wikidata/Wikipedia `Thing` `about`/`mentions` entity linking + `timeRequired` on articles, and refactored `buildVenturesItemListNode()` to use `VENTURES` as single source of truth.
- [x] Expanded `scripts/build-assets.ts` to generate bespoke 1200×630 OG cards for all **81 indexable articles** (`public/og/blog/*.png`) plus **8 venture** and **4 topic** OG cards (`public/og/ventures/*.png`, `public/og/topics/*.png`).
- [x] Added bilingual `/pt/rss.xml` and JSON Feed 1.1 (`/feed.json` & `/pt/feed.json` in `app/routes/feed-json.tsx`), updated `root.tsx` `<link rel="alternate">` tags and `public/manifest.json`, added explicit `width`/`height` + lazy/async image attributes, configured CDN `Cache-Control` headers in `vercel.json`, and extended `tests/content-pipeline.test.ts` (24), `tests/seo.test.ts` (14), `scripts/audit-seo.ts`, and `scripts/smoke-ssr.ts`.

### Phase 23: Reciprocal `aldeon.app` SEO/GEO Parity, Handle `308`s, `trailingSlash: false` & GSC CLI
- [x] Fixed Schema.org `Person` properties (`worksFor`, `affiliation`, `owns -> ALDEON_ID` instead of `founder` on `Person`), added `subjectOf` (`https://aldeon.app/celio-vieira`), `"celio_vieira"` identifier, `"Celio1878"`/`"celio-vieira"` alternate names, `ALDEON_SAME_AS`, and bilingual `aldeon.app/celio-vieira` links in `/about`, `<Footer />`, `/llms.txt`, and `/llms-full.txt`.
- [x] Added shared `buildRouteMeta(...)` helper in `app/lib/seo.ts` (emitting `1200×630` `og:image:width`/`height`/`alt`, `twitter:image:alt`, `author`, `keywords`, `og:locale`, and `hreflang`) and migrated all 10 routes to it.
- [x] Added permanent `308` handle redirects (`/celiovieira`, `/celio_vieira`, `/celio-vieira`, `/founder`, and `/pt/*` variants) in `app/routes/redirect-handle.ts` + `app/routes.ts`, enabled `cleanUrls: true`, `trailingSlash: false`, and baseline security headers in `vercel.json`, mounted `/.well-known/llms.txt`, and expanded `public/robots.txt` AI crawler allowlist.
- [x] Added Google Search Console verification CLI (`scripts/verify-gsc.py`, `bun run seo:gsc`, `scripts/test_verify_gsc.py`) and extended `scripts/audit-seo.ts`, `scripts/smoke-ssr.ts` (`34` checks), and `tests/seo.test.ts` (`47` Vitest tests total).

### Phase 24: 9-Product Ecosystem Sync (SpeakOn Standalone AI & SwanGo Mobile Dual Local AI)
- [x] Authored bilingual SpeakOn Mobile Engineering Blueprint (`app/content/blog/speakon-mobile-standalone-on-device-ai-neural-tts.md` + `pt-BR/`) covering standalone Expo SDK 58 + RN 0.88, 3-tier SHA-256 GGUF/Whisper catalog, `react-native-sherpa-onnx` 8 neural voice packs, adaptive Silero VAD patience presets, `speechGuards.ts`, and 44 unit tests.
- [x] Updated SwanGo Mobile blueprint (`swango-mobile-local-ai-llama-skia-data-science.md` + `pt-BR/`) in-place to Dual Local AI (`0 MB` Instant AI + `llama.rn` Qwen3-1.7B / Qwen2.5-1.5B / SmolVLM2-500M, 30 unit tests), updated `aldeon-unified-edge-ssr-multi-cloud-ecosystem.md` (8 -> 9 products) and `architecting-swango-dbt-bigquery-medallion-b3-finance.md` (Sec 5 SwanGo Mobile + migration `003`), and expanded `PROTECTED_SLUGS` in `scripts/sync-substack.ts` (14 -> 25).
- [x] Integrated **SpeakOn** across `app/lib/ventures.ts` (9 ventures), `app/components/sections/ventures.tsx` (featured full-width SpeakOn + 4×2 grid), `app/routes/ventures-index.tsx` (`Mic` icon), `app/routes/about.tsx` (3×3 grid), `app/lib/profile-translations.ts`, `app/lib/topics.ts`, `app/lib/academy.ts`, `app/lib/tags.ts`, `app/lib/seo.ts`, and `app/routes/{llms,llms-full}.tsx`.
- [x] Updated `scripts/build-assets.ts` (`${VENTURES.length} live products`), `tests/{seo,academy}.test.ts`, and `scripts/smoke-ssr.ts`; compiled `93` articles (`25` native EN+pt-BR / `68` Substack), generated `92` blog + `9` venture + `4` topic OG cards, and passed `lint`, `typecheck`, `format:check`, `47/47` Vitest + `2/2` Python tests, `audit:content`, `build`, `audit:seo` (`171` sitemap URLs, `107` images), `smoke`, and `seo:indexnow --dry-run` (`175` URLs).

### Phase 25: PostHub v2 Zero-Cloud Ecosystem Sync & 4 New Bilingual Blueprints
- [x] Authored 4 new bilingual (`en` + `pt-BR`, 8 files) Engineering Blueprints (`posthub-v2-zero-cloud-local-first-desktop-orchestrator`, `on-device-content-intelligence-rag-critic-mobile-vlm`, `zero-cloud-secret-isolation-five-channel-publishing-hardening`, `aldeon-local-first-ai-playbook-desktop-web-mobile`) and expanded `PROTECTED_SLUGS` in `scripts/sync-substack.ts` (`25` -> `29`).
- [x] Updated `aldeon-unified-edge-ssr-multi-cloud-ecosystem` (`en` + `pt-BR`) to PostHub v2 zero-cloud loopback and added a v1->v2 evolution callout to `autonomous-publishing-posthub-step-functions` (`en` + `pt-BR`).
- [x] Synced PostHub v2 across `app/lib/ventures.ts`, `app/lib/profile-translations.ts` (`97` articles / `29` native blueprints / `9` ventures), `app/lib/topics.ts`, `app/lib/academy.ts`, `app/lib/tags.ts`, and governance docs (`CONTEXT.md`, `MEMORY.md`, `SUMMARY.md`, `TASKS.md`).
- [x] Compiled `97` articles (`29` native EN+pt-BR / `68` Substack), generated `96` blog + `9` venture + `4` topic OG cards, extended `scripts/smoke-ssr.ts` (`45` checks), and passed `lint`, `typecheck`, `format:check`, `47/47` Vitest + `2/2` Python tests, `audit:content`, `build`, `audit:seo` (`179` sitemap URLs, `111` images), `smoke` (`45/45`), and `seo:indexnow --dry-run` (`183` URLs).

### Phase 26: Six Public Apache-2.0 Repos, PostHub Credentials Manual & Expo SDK 58 Hardening
- [x] Synced all 6 public Apache-2.0 repositories (`postshub-services`, `posts-mobile`, `swango-services`, `swango-mobile`, `speakon-services`, `speakon-mobile`) and PostHub's bilingual Credentials Manual (`https://aldeon.app/postshub/guide`) across `app/lib/ventures.ts` and `app/lib/profile-translations.ts`.
- [x] Authored 2 new bilingual Engineering Blueprints (`open-sourcing-six-local-ai-repos-zero-leak-security-audit` and `hardening-expo-sdk-58-skia-keyboard-controller-byo-oauth-posthub`, EN + PT-BR), added both to `PROTECTED_SLUGS` (`32` -> `34`), compiled `102` articles (`101` blog OG cards), and verified all CI/SEO/SSR gates.

### Phase 27: Open-Source Discovery, Copyable Quickstarts & `nodejs_appbuilder` Fix
- [x] Fixed broken 404 `express-app-builder` GitHub link -> `https://github.com/Celio1878/nodejs_appbuilder` in `ventures.tsx` and `seo.ts`; upgraded SwanGo & PostHub homepage cards with Mobile/Services Repo buttons, PostHub Credentials Manual link, and SwanGo v2 Deep-Dive link.
- [x] Added bilingual 9-repo **Open-Source Repositories & Clone Quickstarts** section + card repo pills on `/ventures` (`ventures-index.tsx`), subtle `my_profile` (MIT) & `aldeon.app/open-source` links in `footer.tsx` and `about.tsx`, and enriched `seo.ts` (`ALDEON_SAME_AS`, `codeRepository`, `12`-item `ItemList`), `llms.tsx`, `llms-full.tsx`, and `smoke-ssr.ts`.

### Phase 28: VideOn v0.2 Blueprints, Balanced Flagship Grids & Full Ecosystem Parity (2026-12-22)
- [x] Extended `parseFrontmatter()` in `scripts/lib/markdown.ts` to support multiline YAML sequence blocks (`tldr:`) with unit tests in `tests/content-pipeline.test.ts`.
- [x] Authored 2 new bilingual Engineering Blueprints (`videon-browser-nle-mov-hdr-social-thumbnail-studio` and `videon-eight-declarative-recipes-react-music-maintenance`, EN + PT-BR), refreshed `aldeon-unified-edge-ssr-multi-cloud-ecosystem` to 10 products + SwanGo v2/PostHub v2, cross-linked Dec 18 VideOn posts, and expanded `PROTECTED_SLUGS` (`36` -> `38`).
- [x] Elevated **VideOn** to a dual full-width flagship card alongside **SpeakOn** on Homepage (`ventures.tsx`, balanced 4×2 grid for the remaining 8 products), switched `/about` `buildingList` to a balanced 5×2 grid, unified Lucide `Film` icon + `rose` accent across `ventures.ts`/`ventures.tsx`/`ventures-index.tsx`, and fixed `my_profile` description to React Router 8 SSR.
- [x] Synced `topics.ts` (`videon` bidirectional links, 9->10 products, Expo SDK 57/58), `academy.ts` (9->10 products, VideOn & SwanGo v2 links), `tags.ts` (PT-BR tags), `smoke-ssr.ts`, `MEMORY.md`, and root docs (`CONTEXT.md`, `README.md`, `SUMMARY.md`, `TASKS.md`).

### Phase 29: Bespoke `CV` Vector Favicon/Icons & `/about` Founder Manifesto Redesign (2026-12-22)
- [x] Built geometric **CV** monogram + amber terminal spark SVG templates and pure-Node multi-frame PNG-in-ICO writer in `scripts/build-assets.ts` emitting `/favicon.svg`, `/favicon.ico` (16/32/48), `/favicon-32x32.png`, `/apple-touch-icon.png` (180×180 full-bleed), `/icon-192.png`, `/icon-512.png`, and `/icon-512-maskable.png`.
- [x] Wired favicon & icon links across `app/root.tsx`, `public/manifest.json`, `app/routes/feed-json.tsx`, and `vercel.json` cache headers (leaving `nav.tsx` untouched and keeping `/me.jpeg` strictly for portraits & OG cards).
- [x] Redesigned `/about` & `/pt/about` (`app/routes/about.tsx` + `app/lib/profile-translations.ts`) with role badge + terminal handles, 3-paragraph 2026 bio (replacing legacy `ComfyUI`), dynamic 4-card Impact Snapshot, 4-pillar Local-First Architecture Thesis, Aldeon umbrella lead card + 10 individual product cards in a 5×2 grid (splitting Pack & TATU Design), and Collaboration Focus tracks above official channels.

### Phase 30: Late-Dec Aldeon Sync, Laws 6–8 Structure Gate, Cursor Substack Sync & 3 Bilingual Blueprints (2026-12-31)
- [x] Validated & aligned `aldeon/speakon/services` workflows (`branches: [develop, main]`, 2-space YAML, `actionlint`, `gitleaks`, 48 CPU tests); synced `aldeon/videon/services` (`ARCHITECTURE.md`, `README.md`), `aldeon/docs` (`API.md` 59 paths / 66 ops, `ARCHITECTURE.md` Alembic `0008` + functional VRAM handle, `USER_GUIDE.md` 7 bays, `ECOSYSTEM_MEMORY.md`), and `aldeon/app` (`/videon/guide` functional VRAM reference).
- [x] Adopted Aldeon Engineering Laws 6–8 in `RULES.md` & `AGENTS.md`, added `scripts/validate-structure.ts` (`<= 100` LOC, functional-first) + `scripts/structure-legacy-caps.json` ratchet, and wired `bun run audit:structure` into `.github/workflows/ci.yml`.
- [x] Migrated `scripts/sync-substack.ts` from deprecated `offset` pagination to `cursor` pagination (`70` Substack dispatches synced, `0` pruned).
- [x] Authored 3 new bilingual Engineering Blueprints (`videon-seven-language-local-dubbing-workout-set-deck-explorer`, `videon-multilingual-thumbnails-studio-deterministic-ordering`, `aldeon-functional-first-100-loc-ast-governance-22-repos`) -> `111` total articles (`41` native EN/pt-BR + `70` Substack), updated `ventures.ts`, `profile-translations.ts`, `topics.ts`, `academy.ts`, `tags.ts`, `smoke-ssr.ts`, OG cards, and root docs.

### Phase 31: Ecosystem-Wide Ground-Truth Sync & 2 New Bilingual Blueprints (2027-01-02)
- [x] Authored 2 new bilingual Engineering Blueprints (`swango-v2-1-brazilian-tax-reform-cbs-sync-aes-gcm-vault`, `speakon-studio-bento-adaptive-story-engine-storage-hygiene`) -> `113` total articles (`43` native EN/pt-BR + `70` Substack).
- [x] Extracted `scripts/lib/protected-slugs.ts` and `scripts/lib/smoke-blueprint-checks.ts` (`<= 100` LOC each) to satisfy Law 8 legacy caps on `sync-substack.ts` and `smoke-ssr.ts`.
- [x] Synced `seo.ts` (`8`→`10` products), `ventures.ts`, `ventures.tsx`, `ventures-index.tsx`, `profile-translations.ts`, `topics.ts`, `tags.ts`, and root docs (`README.md`, `CONTEXT.md`, `MEMORY.md`, `SUMMARY.md`, `TASKS.md`).

### Phase 32: RagOn v2 Workbench & Dynamic Web RAG Blueprint (2027-01-02)
- [x] Authored bilingual blueprint `ragon-v2-dynamic-air-gapped-rag-workbench-eval-suite` -> `114` total articles (`44` native EN/pt-BR + `70` Substack), updated `ragon-air-gapped-zero-leak-rag-studio` (RR7→RR8 + v2 cross-link), and wired `BLUEPRINT_LINKS.ragon`, `protected-slugs.ts`, and `smoke-blueprint-checks.ts`.

---

## Future Roadmap & Backlog

- [ ] **Interactive Canvas Architecture Diagrams**: Canvas/Mermaid visualizations for complex lakehouse and RAG pipelines in blog articles.
- [ ] **Full-text search index**: prebuilt compact index (e.g. MiniSearch) for body-content search on `/blog` (current search covers title/description/excerpt/tags/headings; full corpus index deferred to avoid client bundle weight).
- [x] **Per-venture case-study pages** (`/ventures/:slug` + `/pt/ventures/:slug`) and curated topic hubs (`/topics/:slug` + `/pt/topics/:slug`) completed in Phase 22.
- [ ] **Substack latest-dispatches widget / subscribe embed** on home.
- [ ] **Blueprint series grouping** UI for the native Engineering Blueprints.
- [ ] **PWA offline shell** (service worker) — icons/manifest now installability-ready.
- [ ] **Error tracking** (e.g. Sentry) and **Lighthouse CI performance budgets**.
- [x] **Locale-prefixed routes** (`/pt/…`) for bilingual SEO (completed in Phase 20).