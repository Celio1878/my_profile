# AGENTS.md — Autonomous AI Agent Operating Manual

This document defines the strict engineering guidelines, workflows, and quality standards for AI coding agents operating in the **Célio Vieira** project codebase.

---

## 1. Project Identity & Positioning

- **Core Vision:** Commercial & entrepreneurial showcase for Célio Vieira (**Founder, AI & Data Engineer**).
- **Primary Goal:** Showcase the **Aldeon** umbrella venture ecosystem (`aldeon.app`), **10 live products** (VideOn, SpeakOn, SwanGo v2, RagOn, MemOn, HandSpeak, Be Your Stories on Web/iOS/Android, Pack, TATU Design, PostHub v2), developer tooling (`nodejs_appbuilder`, AWS CDK Factory), deep technical blueprints (AI, Lakehouses, Cloud), and commercial advisory capabilities.
- **Security is the Law (Non-Negotiable):** Zero raw secrets, tokens, or account IDs committed or logged; SHA-256 verified Gitleaks v8.30.1 + `actionlint` v1.7.12 + `bun audit` run on every push/PR; `permissions: contents: read`; `persist-credentials: false`; zero paid GitHub Actions.
- **Strict `develop` → `main` Release Flow ($0 CI/CD):** Create Conventional Commits on `develop` → `git push origin develop` → merge `develop` into `main` → `git push origin main` (triggers Vercel production deployment; never run `vercel --prod`). CI validates all 5 pillars (Security, Code-Review, Tests, Quality, Performance).
- **Ecosystem Engineering Laws 6–8 (Aldeon Standard):**
  - **Law 6 (6-Step Post-Change Lifecycle):** Gitleaks audit/scan → lint, typecheck, format, `audit:structure`, tests, `audit:content`, build, `perf:budget`, `audit:seo`, `smoke` → sync docs & `MEMORY.md` (`< 20,000` bytes) → atomic Conventional Commits on `develop` → push `origin develop` → merge `develop` into `main`, push `origin main`, return to `develop`.
  - **Law 7 (Functions Over Classes):** Pure functions, functional React components, hooks, and closure factories across TS/JS/React (carve-outs ONLY for `extends Error` or React `Component` ErrorBoundaries).
  - **Law 8 (Max 100 LOC Per Authored Source File):** Hard `<= 100` LOC cap on all new `.ts`/`.tsx`/`.js`/`.jsx`/`.css`/`.sh` files; progressive split on touched legacy files; enforced in CI by `bun run audit:structure` (`scripts/validate-structure.ts` + `scripts/structure-legacy-caps.json`; generated JSONs, lockfiles, `LICENSE`, Markdown exempt).
- **Strict Prohibition:** **DO NOT** convert this project back into an employee CV or resume site. Do not re-add exhaustive job bullets, university degrees, certification badges, or embedded CV PDF viewers unless explicitly instructed.
- **Target Audience:** Potential venture partners, technical co-founders, enterprise clients seeking AI/Lakehouse advisory, and the broader builder community.

---

## 2. Tech Stack & Environment Matrix

| Component | Technology | Strict Constraint |
|---|---|---|
| **Runtime & Package Manager** | **Bun** (v1.3+) | Always use `bun run ...` or `bun add ...`. **Never use npm or yarn.** |
| **Framework** | **React Router 8** + **React 19** | SSR enabled in `react-router.config.ts`. Multi-route architecture (`/`, `/ventures`, `/ventures/:slug`, `/topics`, `/topics/:slug`, `/blog`, `/blog/:slug`, `/academy`, `/academy/:slug`, `/about`, plus `/pt/*`). |
| **Language** | **TypeScript 6.0.3** | Strict typing enabled. `"noImplicitAny": true`. Zero typecheck errors. |
| **Styling** | **Tailwind CSS v4** | CSS variables in `app.css`. System-based dark mode (`@media (prefers-color-scheme: dark)`). |
| **Markdown Engine** | **marked v18** + Shiki + sanitize-html (build-time) | Compiled by `scripts/build-blog.ts` into `app/content/generated/` (metadata index + lazy per-slug HTML). Never parse markdown at runtime; never edit generated files by hand. |
| **Internationalization** | Custom context in `app/i18n.tsx` | Supported locales strictly: `en` (default), `pt-BR`. |
| **Linter & Code Standards** | **ESLint 9** + TypeScript-ESLint | Must pass `bun run lint` with `--max-warnings=0`. |

---

## 3. Autonomous Agent Workflow Protocol

Every agent working on this repository must execute tasks using this structured 5-step cycle:

```mermaid
flowchart LR
  Step1["1. Read Context\n(CONTEXT, MEMORY, RULES)"] --> Step2["2. Targeted Research\n(Verify files on disk)"]
  Step2 --> Step3["3. Plan & Implement\n(Single-responsibility edits)"]
  Step3 --> Step4["4. Rigorous Verification\n(lint, typecheck, build)"]
  Step4 --> Step5["5. Update Docs\n(MEMORY, SUMMARY, TASKS)"]
```

### Step 1: Pre-Execution Context Loading
Always inspect:
- `CONTEXT.md` — Current system architecture and active routes.
- `MEMORY.md` — Catalog of known issues, bugs, and verified solutions.
- `RULES.md` — Architectural rules and style constraints.
- `TASKS.md` — Current milestone roadmap.

### Step 2: Targeted Research
- Always search before creating new files to prevent duplicate implementations.
- Verify module paths and dependencies before importing.
- Check file system existence before referencing images (only `/me.jpeg` is canonical).

### Step 3: Clean Implementation
- Follow single-responsibility principles for React components.
- When adding or changing translation strings, update **both locales** (`en` and `pt-BR`) synchronously in `app/lib/profile-translations.ts`.

### Step 4: Verification Protocol (Mandatory 9-Gate + Security Chain)
Before marking any task as complete, execute and confirm exit code `0` on:
```bash
# 0. Security: Gitleaks, actionlint & dependency audit
gitleaks detect --source . --verbose --redact --config .gitleaks.toml
actionlint
bun audit --audit-level=critical

# 1. Zero ESLint errors or warnings
bun run lint

# 2. Complete TypeScript compiler validation
bun run typecheck

# 3. Prettier formatting consistency
bun run format:check

# 4. Content-pipeline unit tests + corpus integrity audit
bun run test
bun run audit:content

# 5. Complete production bundle build (Client + SSR)
bun run build

# 6. Performance gzip bundle budgets
bun run perf:budget

# 7. SEO & GEO bundle audit
bun run audit:seo

# 8. SSR smoke suite against the production server
HTTP_PROXY="" http_proxy="" NO_PROXY="localhost,127.0.0.1" bun run smoke
```

**Mandatory 3-File Sync When Adding/Removing Products or Posts:**
1. Update venture count assertions in `tests/seo.test.ts`.
2. Keep `venturesDescription` `<= 165` chars in **both** `en` and `pt-BR` in `app/lib/profile-translations.ts`.
3. Add `scripts/smoke-ssr.ts` checks using distinctive **rendered body tokens** (not YAML frontmatter-only `tldr` strings).

### Step 5: Post-Execution Documentation
- Record any new bug, gotcha, or workaround in `MEMORY.md` (keep strictly `< 20,000` bytes; archive history to `docs/ADR_ARCHIVE.md`).
- Summarize work completed in `SUMMARY.md`.
- Update `TASKS.md` milestones.

---

## 4. Critical Error Prevention Checklist

### ⚠️ React Hooks & Cascading Renders (`react-hooks/set-state-in-effect`)
ESLint 9 strictly enforces avoiding synchronous `setState` in effect bodies:
```tsx
// ❌ BAD: Triggers ESLint cascading render error
useEffect(() => {
  setMenuOpen(false);
}, [pathname]);

// ✅ GOOD: Wrap in microtask or derive state
useEffect(() => {
  queueMicrotask(() => {
    setMenuOpen(false);
  });
}, [pathname]);
```

### ⚠️ Lucide Icons Availability
`Github`, `Linkedin`, and `Youtube` **do NOT exist** in `lucide-react`.
- Use clean inline SVGs with standard 24x24 viewBox.
- Safe confirmed Lucide icons: `Mail`, `FolderOpen`, `BookOpen`, `Layers`, `Cloud`, `Brain`, `Sparkles`, `Menu`, `X`, `Globe`, `Calendar`, `Clock`, `Search`, `Tag`, `ArrowRight`, `ArrowLeft`, `Copy`, `Check`, `SquareArrowOutUpRight`, `ExternalLink`, `Compass`, `Rocket`, `Target`, `CheckCircle2`, `PackageCheck`, `Paintbrush`, `Share2`, `Terminal`.

### ⚠️ Asset Integrity & Zero Missing Images
- Do not reference deleted PNG screenshots (`public/*.png`).
- Canonical brand image, logo, and favicon is strictly `/me.jpeg`.
- Linux filesystem is case-sensitive: always use lowercase `.jpeg` (`/me.jpeg`).

### ⚠️ TypeScript Configuration
- `baseUrl` is deprecated in TS 6 and removed in TS 7.
- Always use `"paths": { "~/*": ["./app/*"] }` with `"moduleResolution": "bundler"`.
- Keep TypeScript version compatible with `@typescript-eslint/parser` (currently `~6.0.3`).

### ⚠️ SSR & Hydration Safety
React Router builds a server entry point. Ensure:
- `window`, `document`, `navigator`, and `localStorage` checks are guarded (`typeof window !== "undefined"`).
- Dynamic client-only values (like browser locale auto-detection) are resolved post-mount or through safe defaults to prevent React hydration mismatch errors.
