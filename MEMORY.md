# MEMORY.md — Célio Vieira Profile & Aldeon Showcase (`my_profile`)

> Active working memory governed by MemOn (`< 20,000` bytes).
> Historical narratives (Phases 1–27) archived at [docs/ADR_ARCHIVE.md](./docs/ADR_ARCHIVE.md).
> Security Law: Zero raw secrets, tokens, or account IDs in memory or docs.

---

## 1. Decisions Locked (Do Not Re-ask)

| Decision | Value / Standard | Reason / Context |
| :--- | :--- | :--- |
| **Positioning** | Founder, AI & Data Engineer (zero CV/resume tone) | Showcase Aldeon (`aldeon.app`) **10 live products**, npm tools, blueprints & Academy |
| **Runtime & Package Manager** | Bun (`bun install --frozen-lockfile`, `bun run ...`) | Never use `npm`/`npx`/`yarn`; Dockerfile uses `oven/bun:1` |
| **Framework & TS** | React 19 + React Router 8 SSR + Vite 8 + TypeScript `~6.0.3` | Keep TS `~6.0.3` until `@typescript-eslint` supports TS 7; no `baseUrl` |
| **Locales** | Strictly `en` (`/*`) and `pt-BR` (`/pt/*` SSR) | `de`/`es` removed; 1:1 parity in `app/lib/profile-translations.ts` |
| **Content Pipeline** | Build-time `marked` v18 + Shiki + `sanitize-html` | Outputs `app/content/generated/index.json` (`114` posts: `44` native bilingual + `70` Substack) |
| **Brand Assets** | Bespoke `CV` vector `/favicon.svg`, `/favicon.ico`, `/favicon-32x32.png`, `/icon-{192,512}.png`, `/icon-512-maskable.png`, `/apple-touch-icon.png`; `/me.jpeg` portrait; `/og.png` & `/og/{blog,ventures,topics}/*.png` | Generated via `scripts/build-assets.ts` (`sharp`, zero font deps) |
| **Deployment** | Push to `main` = Vercel auto prod deploy (gated by 5-pillar CI) | Zero manual `vercel --prod`; zero host redirects in `vercel.json` |
| **Security Law** | SHA-256 Gitleaks v8.30.1 + `actionlint` v1.7.12 + `bun audit` | `permissions: contents: read`, `persist-credentials: false`, zero paid actions |
| **Performance Budget** | `bun run perf:budget` (gzipped JS/CSS ceilings) | Enforced in CI after `bun run build` |

---

## 2. Active Tech Stack & Architecture

- **Public Repo:** `Celio1878/my_profile` (MIT)
- **Live Products Showcased (10):** `VideOn`, `SpeakOn`, `SwanGo` (v2 zero-cloud `dbt-duckdb` + SQLite WAL + Ollama), `RagOn`, `MemOn`, `HandSpeak`, `Be Your Stories`, `Pack`, `TATU Design`, `PostHub` (v2 zero-cloud local-first).
- **Routes:** `/`, `/about`, `/ventures`, `/ventures/:slug`, `/topics`, `/topics/:slug`, `/blog`, `/blog/:slug`, `/academy`, `/academy/:slug` (+ `/pt/*` SSR), `/sitemap.xml`, `/rss.xml`, `/feed.json`, `/llms.txt`, `/.well-known/llms.txt`, `/llms-full.txt`, handle 308 redirects, real 404 catch-all.
- **10-Gate + Security Verification Chain:** `gitleaks`, `actionlint`, `bun audit`, `lint`, `typecheck`, `format:check`, `audit:structure` (Laws 7–8), `test`, `audit:content`, `build`, `perf:budget`, `audit:seo`, `smoke`.

---

## 3. Known Anti-Patterns & Pitfalls (5-Field Format)

### 3.1 Venture Count & Description Length Drift (`tests/seo.test.ts` + `audit:seo`)
- **Symptom / Error Signature:** `tests/seo.test.ts` fails asserting old venture count (e.g., `9` vs `10`); `bun run audit:seo` fails `venturesDescription` exceeding `165` chars.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** add a new product to `app/lib/ventures.ts` without updating `tests/seo.test.ts` and keeping EN/PT `venturesDescription` `<= 165` chars.
- **Root Cause:** Venture count is asserted in SEO tests, and meta descriptions are strictly capped at 165 characters.
- **Verified Solution:** Whenever adding/removing a product, update the 3-file chain synchronously: (1) `tests/seo.test.ts`, (2) `app/lib/profile-translations.ts` (`venturesDescription <= 165` chars in both `en` & `pt-BR`), (3) `scripts/smoke-ssr.ts`.
- **Scope / Tags:** `SEO`, `Testing`, `Products`, `my_profile`.

### 3.2 `smoke-ssr.ts` Checking Frontmatter-Only Tokens
- **Symptom / Error Signature:** `bun run smoke` fails asserting a token (e.g., `.otio`) is missing from `/blog/:slug` SSR HTML even though it appears in frontmatter `tldr`.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** add smoke-test assertions for tokens that live only in YAML frontmatter rather than rendered body HTML.
- **Root Cause:** `scripts/smoke-ssr.ts` asserts substrings in rendered SSR response markup.
- **Verified Solution:** Pick distinctive tokens rendered inside the actual Markdown body/prose (e.g., `RTX3070VRAMStageManager`, `gym-workout`, `Sana_Sprint_0.6B`).
- **Scope / Tags:** `SSR`, `Smoke Test`, `Blog`.

### 3.3 `audit-content.ts` `RAW_HTML` Flagging Inline Code Tags
- **Symptom / Error Signature:** `bun run audit:content` fails with `raw HTML tag outside code fence`.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** write angle-bracket HTML tag names in inline backticks (e.g., `` `<script>` ``) in blog Markdown prose.
- **Root Cause:** The `RAW_HTML` regex scans prose outside fenced code blocks (` ``` `).
- **Verified Solution:** Refer to element names without angle brackets (e.g., `` `script` `` element) or place examples inside fenced code blocks.
- **Scope / Tags:** `Content`, `Blog`, `Audit`.

### 3.4 Local `HTTP_PROXY` Breaking `bun run smoke`
- **Symptom / Error Signature:** `bun run smoke` gets HTTP `403` when fetching `http://localhost:...`.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** run `bun run smoke` with an active shell proxy missing `localhost,127.0.0.1` bypass.
- **Root Cause:** Bun routes `fetch("http://localhost:...")` through `HTTP_PROXY` when `NO_PROXY` is unset.
- **Verified Solution:** Run `HTTP_PROXY="" http_proxy="" NO_PROXY="localhost,127.0.0.1" bun run smoke`.
- **Scope / Tags:** `Smoke Test`, `Networking`, `Bun`.

### 3.5 Gitleaks Org Licensing & v8.30.1 Allowlist Syntax
- **Symptom / Error Signature:** Paid license error from `gitleaks/gitleaks-action@v2`; `.gitleaks.toml` validation error on bare `fingerprints`.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** use `gitleaks-action@v2` or bare `fingerprints`-only `[[allowlists]]` blocks.
- **Root Cause:** Org action requires a license; Gitleaks v8.30.1 requires `paths`/`regexes`/`stopwords`/`commits` alongside allowlist rules.
- **Verified Solution:** Download SHA-256 verified `gitleaks` v8.30.1 CLI binary and scope allowlists with explicit `paths` + `regexes`.
- **Scope / Tags:** `CI/CD`, `Security`, `Gitleaks`.

### 3.6 `marked` v18 Inline Parsing & React Router 8 Resource-Route 404 Trap
- **Symptom / Error Signature:** Literal `**bold**` rendered in articles; `/missing` returning raw JSON instead of branded HTML 404.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** use raw `token.text` in `marked` v18 renderers or omit `default` export in `app/routes/not-found.tsx`.
- **Root Cause:** `marked` v18 expects `this.parser.parseInline(tokens)`; React Router 8 treats route modules without a default export as resource routes.
- **Verified Solution:** Compile Markdown at build time with `parseInline(tokens)` + `sanitize-html` (`disallowedTagsMode: "completelyDiscard"`); export `default function NotFoundRoute() { return null; }` and handle error `<title>` + `noindex, nofollow` in `root.tsx`.
- **Scope / Tags:** `Markdown`, `React Router 8`, `SSR`, `SEO`.

### 3.7 React Hooks `set-state-in-effect`, TS 7, `lucide-react` & `import.meta.glob`
- **Symptom / Error Signature:** ESLint cascading-render error; `@typescript-eslint` TS 7 failure; missing `Github`/`Linkedin`/`Youtube` exports; `import.meta.glob is not a function` in standalone Bun scripts.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** call `setState` synchronously inside `useEffect`, upgrade `typescript` to 7.x, import brand icons from `lucide-react`, or import `app/lib/blog.ts` from `scripts/*.ts`.
- **Root Cause:** ESLint 9 `react-hooks/set-state-in-effect`, parser version cap, Lucide brand-icon removal, and Vite-only `import.meta.glob`.
- **Verified Solution:** Wrap in `queueMicrotask`, pin `typescript` `~6.0.3`, use `app/components/brand-icons.tsx`, and read `app/content/generated/index.json` via `fs.readFileSync` in standalone scripts.
- **Scope / Tags:** `React`, `TypeScript`, `ESLint`, `Tooling`.

### 3.8 Vercel `308`/`307` Redirect Loops & `*.jpeg` Case Sensitivity
- **Symptom / Error Signature:** Google Search Console `HTTP Error: 308` on `/sitemap.xml` or `www` vs apex split; broken `/me.JPEG` on Linux.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** add host redirects in `vercel.json` or use uppercase `.JPEG` filenames.
- **Root Cause:** Host redirects in `vercel.json` collide with Vercel Dashboard Primary Domain settings; Linux filesystems are case-sensitive.
- **Verified Solution:** Manage apex `celiovieira.com` as Primary in Vercel Domains only (`vercel.json` keeps `cleanUrls: true`, `trailingSlash: false`, security/cache headers); always reference `/me.jpeg`.
- **Scope / Tags:** `Vercel`, `SEO`, `Assets`.

### 3.9 Multiline YAML `tldr:` Arrays & `PROTECTED_SLUGS` Drift
- **Symptom / Error Signature:** Custom YAML list frontmatter (`tldr:\n  - "..."`) silently drops in `parseFrontmatter()`, or `sync-substack` prunes a newly authored native blueprint.
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** author multiline YAML lists without parser support or forget to add new native blog slugs to `PROTECTED_SLUGS` in `scripts/sync-substack.ts`.
- **Root Cause:** `parseFrontmatter()` originally parsed single-line `key: value` pairs only; `sync-substack.ts` treats unlisted slugs as removable external posts.
- **Verified Solution:** Maintain multiline sequence parsing in `scripts/lib/markdown.ts` (covered by `tests/content-pipeline.test.ts`) and register every new native slug in `PROTECTED_SLUGS`.
- **Scope / Tags:** `Content`, `Blog`, `Substack Sync`, `my_profile`.

### 3.10 Substack API Migration from `offset` to `cursor` Pagination
- **Symptom / Error Signature:** `bun run sync-substack` fails with `Substack API returned 400 at offset 0` (`{"errors":[{"param":"offset","value":"0","msg":"Invalid value"}]}`).
- **Anti-Pattern (DO NOT REPEAT):** **DO NOT** send `offset=` query parameters to Substack's `/api/v1/posts` endpoint.
- **Root Cause:** Substack replaced offset pagination with cursor pagination returning `{ posts: SubstackPost[], nextCursor: string | null }`.
- **Verified Solution:** Loop with `cursor` (`encodeURIComponent(nextCursor)`) while supporting raw array fallback in `scripts/sync-substack.ts`.
- **Scope / Tags:** `Substack Sync`, `API`, `my_profile`.

---

## 4. Recent Executions (Last 5)

- **2027-01-02:** `feat(blog,ventures)+docs` (Phase 32): Published bilingual **RagOn v2** blueprint (`ragon-v2-dynamic-air-gapped-rag-workbench-eval-suite` → `114` total / `44` native); updated `ragon-air-gapped-zero-leak-rag-studio` (RR7→RR8 + v2 link), `blueprint-links.ts`, `ventures.tsx`, `protected-slugs.ts`, `smoke-blueprint-checks.ts`, and synced docs across `aldeon/{app,docs}` and `professional_profile`.
- **2027-01-02:** `feat(blog,ventures)+docs` (Phase 31): Published 2 bilingual blueprints (`swango-v2-1-brazilian-tax-reform-cbs-sync-aes-gcm-vault` & `speakon-studio-bento-adaptive-story-engine-storage-hygiene` → `113` total / `43` native); extracted `scripts/lib/protected-slugs.ts` & `scripts/lib/smoke-blueprint-checks.ts` (`<= 100` LOC); fixed `seo.ts` (`8`→`10` products); synced SwanGo v2.1/v2.2, SpeakOn Studio Bento, and VideOn v0.2 across `ventures`, `topics`, `profile-translations`, `aldeon/docs/`, `aldeon/app/`, and 10 child subrepo `README.md` files.
- **2026-12-31:** `chore(governance)+feat(blog,ventures)` (Phase 30): Adopted Aldeon Laws 6–8 (`<= 100` LOC new-file cap, functional-first, 6-step lifecycle) with `scripts/validate-structure.ts` + `structure-legacy-caps.json` wired into CI; migrated `sync-substack.ts` from `offset` to `cursor` pagination (synced `70` Substack posts); published 3 bilingual blueprints (`111` total / `41` native); synced VideOn v0.2 (7 bays, 7-lang dubbing, Workout Set Deck, Media Explorer, Alembic `0001–0008`, 59 paths / 66 ops, 99 tests) & docs across `aldeon/{speakon/services,videon/services,docs,app}` and `professional_profile`.
- **2026-12-22:** `feat(brand,about)`: Generated bespoke geometric **CV** vector favicon/icons (`/favicon.svg`, multi-frame `/favicon.ico`, `32`, `180`, `192`, `512`, `512-maskable`; `nav.tsx` untouched) and redesigned `/about` + `/pt/about` with dynamic Impact Snapshot, 4-pillar Local-First Thesis, Aldeon lead + 10 individual product cards (5×2), and Collaboration Focus.
- **2026-12-22:** `feat(blog,ventures)`: Added multiline YAML sequence support to `parseFrontmatter()`, published 2 bilingual VideOn v0.2 blueprints (`106` total / `38` native), refreshed ecosystem post to 10 products + SwanGo v2/PostHub v2, balanced dual flagship Homepage (`SpeakOn` + `VideOn` + 4×2) & 5×2 `/about` grids, synced `topics.ts`/`academy.ts`/`tags.ts`/docs.
- **2026-12-20:** `chore(ci,docs)`: Added `bun run perf:budget` gzip bundle gate, SHA-256 `actionlint` v1.7.12, `bun audit`, deterministic Code-Review/Security-Law gate, `.github/dependabot.yml` (`bun`), synced docs to 10 products (VideOn + SwanGo v2 DuckDB), and compacted `MEMORY.md` (`28.7 KB -> <16 KB`, history archived to `docs/ADR_ARCHIVE.md`).
