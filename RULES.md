# RULES.md — Architecture & Engineering Standards

This file establishes the non-negotiable coding, architectural, and design rules for this codebase.

---

## 1. Architectural & Positioning Rules

1. **Multi-Page Routing (React Router 8):**
   - Routes are defined centrally in `app/routes.ts`.
   - Route components live in `app/routes/*.tsx`.
   - Reusable layout elements and sections live in `app/components/`.
   - Dynamic data/articles live in `app/content/` and `app/lib/`.
2. **Founder & Commercial Vision (Zero Job-Seeking Tone):**
   - Identity is strictly **Founder, AI & Data Engineer**.
   - Emphasize Applied AI and Lakehouses/Data, backed by Distributed Architecture and Full-Stack Product Engineering.
   - Umbrella project is **Aldeon** (`aldeon.app`) and all **10 live products** (VideOn, SpeakOn, SwanGo v2, RagOn, MemOn, HandSpeak, Be Your Stories, Pack, TATU Design, PostHub v2).
   - **Security is the Law:** Zero committed secrets or private keys; enforce SHA-256 verified Gitleaks v8.30.1, `actionlint` v1.7.12, `bun audit`, `permissions: contents: read`, and `persist-credentials: false`.
   - **Strict `develop` → `main` Release Flow:** Create Conventional Commits on `develop` → push `origin develop` → merge `develop` into `main` → push `origin main` (Vercel deploys `origin/main` automatically; never run `vercel --prod`). CI runs $0 5-pillar validation (Security, Code-Review, Tests, Quality, Performance).
   - **Ecosystem Engineering Laws 6–8 (Aldeon Standard):**
     - **Law 6 — Mandatory 6-Step Post-Change Lifecycle:** (1) Gitleaks/security diff audit (`gitleaks detect` + `protect --staged`), (2) lint, typecheck, format, `audit:structure`, unit tests, `audit:content`, build, `perf:budget`, `audit:seo`, and `smoke`, (3) sync docs & `MEMORY.md` (`< 20,000` bytes), (4) atomic Conventional Commits on `develop`, (5) push `origin develop`, (6) merge `develop` into `main`, push `origin main`, return to `develop`.
     - **Law 7 — Functions Over Classes (Functional-First):** Write pure module functions, functional React components, hooks, and closure factories across TypeScript/JavaScript/React. Reserve `class` strictly for custom `Error` subclasses or non-RR7 React class ErrorBoundaries where mandated by runtime contracts.
     - **Law 8 — Max 100 LOC Per Authored Source File:** Hard `<= 100` LOC cap on all new `.ts`/`.tsx`/`.js`/`.jsx`/`.css`/`.sh` files; progressive split on touched legacy files. Enforced in CI via `bun run audit:structure` (`scripts/validate-structure.ts` + `scripts/structure-legacy-caps.json`). Machine-generated files (`app/content/generated/`), lockfiles, `LICENSE`, and Markdown docs are exempt.
   - **DO NOT** convert this project into an employee CV or resume site. Do not re-add job history, certifications, or degree lists.
   - **DO NOT** add job-seeking badges or availability indicators (e.g., "Available for Hire", "Available for Advisory", "Online for Hire").
   - Do not display personal location metadata ("Minas Gerais, Brazil...").
3. **Substack Articles Ingestion:**
   - Articles from Substack are synchronized via `scripts/sync-substack.ts` into `app/content/blog/*.md` (paginated fetch, word-boundary tag derivation, stale-file pruning).
   - All `/blog/:slug` pages are **self-canonical** on `celiovieira.com`, while Substack dispatches maintain `isBasedOn` / `sameAs` JSON-LD links and visible Substack attribution badges and are tagged with `Substack`.
4. **Build-Time Content Pipeline (no runtime markdown):**
   - `scripts/build-blog.ts` compiles `app/content/blog/*.md` into `app/content/generated/index.json` (metadata only) + per-slug sanitized HTML JSON (lazy-loaded). It runs automatically before `dev` and `build`.
   - Markdown is rendered with marked v18 using `this.parser.parseInline(tokens)` (never raw `token.text`), highlighted with Shiki dual themes, and sanitized with `sanitize-html`. **Never** render unsanitized HTML or parse markdown at runtime.
   - Generated JSON is committed so `typecheck` works on fresh clones; never edit generated files by hand.
5. **Zero Missing Images / Vector-First Brand Icons & Cards:**
   - Use the bespoke geometric **CV** vector monogram + amber terminal spark (`scripts/build-assets.ts`) strictly for browser tabs, PWA manifest, and feeds (`/favicon.svg`, `/favicon.ico`, `/favicon-32x32.png`, `/icon-192.png`, `/icon-512.png`, `/icon-512-maskable.png`, `/apple-touch-icon.png`). Do NOT place the favicon inside the top Navbar.
   - Use `/me.jpeg` strictly as the human portrait (Hero, `/about`, Footer, Blog author box) and inside `/og.png` / `/og/{blog,ventures,topics}/*.png`.
   - Do NOT reference deleted PNG screenshots from `/public`. Orphan/legacy files (`favicon.png`, `working.JPEG`) are removed; `resume.pdf` lives in gitignored `private/` and is never served.
   - All venture cards use styled vector cards, badge indicators, and the canonical `app/components/brand-icons.tsx` SVGs (single source of truth for X/Substack/LinkedIn/GitHub/YouTube).
6. **No External Runtime CMS:**
   - Content is stored locally in `app/content/blog/*.md`.
   - Compiled at build time; metadata imported eagerly, article HTML via lazy `import.meta.glob`.

---

## 2. Component & UI Rules

1. **Design System & Palette:**
   - Terminal & Vector Minimalist aesthetic.
   - Dark mode: Carbon background (`#090b10`), titanium gray borders (`#212836`), emerald primary (`#10b981`), amber accent (`#f59e0b`).
   - Interactive dot-matrix vector grid canvas (`app/components/interactive-background.tsx`).
2. **Accessibility (a11y):**
   - Interactive elements must include descriptive `aria-label` or visible text.
   - Decorative icons must include `aria-hidden="true"`.
   - Use semantic landmarks (`<main>`, `<header>`, `<nav>`, `<footer>`, `<section>`).
3. **Theme System:**
   - System-driven via `@media (prefers-color-scheme: dark)`. No manual theme toggle.
4. **React Hooks & Cascading Renders:**
   - ESLint 9 strictly enforces avoiding synchronous `setState` in effect bodies (`react-hooks/set-state-in-effect`).
   - Wrap state updates in `queueMicrotask(() => setState(...))`.

---

## 3. Internationalization (i18n) Rules

1. **Strictly 2 Locales:**
   - Supported locales: **`en` (English, default)** and **`pt-BR` (Brazilian Portuguese)**.
   - German (`de`) and Spanish (`es`) are permanently removed.
2. **Dictionary Parity:**
   - All translations live in `app/lib/profile-translations.ts`.
   - Every key added to `en` **must** also be added to `pt-BR`.
   - **Zero hardcoded user-facing strings** in components — including aria-labels, titles, badges, and code-copy buttons. Article counts are interpolated (`{count}`), never baked into translations.
   - Dates and numbers render through `formatDate`/`formatNumber` (`app/utils/dates.ts`) using the app locale (deterministic between SSR and hydration). Read time renders as `readTimeMinutes` + `dict.blog.readTime`.
3. **Safe Hydration & Bilingual SSR:**
   - English (`en`) serves at `/*`, and Brazilian Portuguese (`pt-BR`) serves natively via SSR at `/pt/*` (`/pt`, `/pt/about`, `/pt/blog`, `/pt/blog/:slug`, `/pt/academy`, `/pt/academy/:slug`) with `<html lang="pt-BR">` and `hreflang` alternates (`en`, `pt-BR`, `x-default`).
   - English-only Substack dispatches accessed under `/pt/blog/:slug` emit `noindex, follow` and point `rel="canonical"` back to `/blog/:slug` to prevent duplicate English content under `/pt/`.
   - On English routes (`/*`), SSR defaults to `"en"`; client browser-locale auto-detection runs post-mount with user override stored in `preferred-locale` in `localStorage`.
   - Client-only capabilities (e.g. `navigator.share`) are revealed post-mount, never during the first render.

---

## 4. Coding & Tooling Rules

1. **Strict TypeScript:**
   - Avoid `any` types. Zero typecheck errors (`bun run typecheck`).
   - Do not use `"baseUrl": "."` in `tsconfig.json`. Use `"paths": { "~/*": ["./app/*"] }`.
2. **Bun Only:**
   - Always run commands with `bun`. Never use `npm`, `npx`, or `yarn`.
3. **Icons:**
   - `Github`, `Linkedin`, and `Youtube` do NOT exist in `lucide-react`. Use `app/components/brand-icons.tsx` (canonical 24×24 SVGs) for all brand marks.
4. **Mandatory Verification Gates (All Must Exit 0):**
   - `gitleaks detect --source . --verbose --redact --config .gitleaks.toml` (zero secrets).
   - `actionlint` (zero workflow lint/injection errors) & `bun audit --audit-level=critical`.
   - `bun run lint` (`--max-warnings=0`).
   - `bun run typecheck`.
   - `bun run format:check` (Prettier config in `.prettierrc.json`).
   - `bun run test` (Vitest suite; update venture count in `tests/seo.test.ts` when adding products).
   - `bun run audit:content` (corpus + compiled index integrity; avoid angle-bracket HTML tags in inline prose backticks).
   - `bun run build` (client and SSR bundles).
   - `bun run perf:budget` (gzipped JS/CSS bundle ceilings).
   - `bun run audit:seo` (meta descriptions `<= 165` chars EN/pt-BR, sitemap, JSON-LD, OG images).
   - `HTTP_PROXY="" http_proxy="" NO_PROXY="localhost,127.0.0.1" bun run smoke` (rendered body tokens, real 404s, feeds).
   - `MEMORY.md` must stay strictly `< 20,000` bytes (archive old narratives to `docs/ADR_ARCHIVE.md`).
5. **SEO, GEO & Errors:**
   - Every page route owns its unique `<title>`, `robots` meta (`ROBOTS_INDEX` / `ROBOTS_NOINDEX_FOLLOW` / `ROBOTS_NOINDEX`), `canonical` link, `hreflang` alternates, and interconnected `@graph` JSON-LD (`app/lib/seo.ts`). Never duplicate `<title>` or `<meta name="robots">` in `app/root.tsx` (except `routeError` boundaries).
   - Missing articles/routes must return real HTTP 404 (`throw data(..., { status: 404 })`) rendered as branded HTML by `root.tsx` ErrorBoundary (with `not-found.tsx` exporting a default UI component), never soft-200 or raw JSON.
   - Production error pages never expose stack traces (`import.meta.env.DEV` only).
