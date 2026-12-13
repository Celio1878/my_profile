---
title: "SwanGo v2: Replacing Paid Cloud AI and BigQuery with Embedded dbt-duckdb, Ollama, and On-Device GBNF Finance"
slug: "swango-v2-zero-cloud-duckdb-ollama-local-finance"
description: "How we replaced Gemini, Cloud Run, BigQuery, Supabase, Stripe, and 18 Vercel API routes across SwanGo Desktop, Web, and Mobile with an Apache-2.0 zero-cloud stack running dbt-duckdb, VRAM-aware Ollama, WebGPU, and llama.rn."
date: "2026-12-13"
tags: ["Local AI", "DuckDB", "dbt", "Ollama", "Local-First", "Open Source"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Migrated SwanGo's entire 20-model B3/CVM/BCB Medallion warehouse from BigQuery to embedded dbt-duckdb (swango.duckdb) + SQLite WAL hot cache, passing 49/49 dbt data quality tests and 9/9 freshness SLAs locally."
  - "Replaced paid Gemini calls with VRAM-aware local Ollama multi-pass dossiers, NL-to-Monte-Carlo graph compilation, BM25+3-gram RAG, and CLIP Vision OCR — cutting warm 3-pass research on RTX 3070 8 GB from 136.9s to 7.40s at 100/100 Numeric Critic precision."
  - "Retired all 18 /api/swango/* Vercel routes, Supabase Auth, Stripe, RevenueCat, and TTS/speech in favor of loopback 127.0.0.1:8020 + Standalone Browser Mode (IndexedDB, WebGPU, pure-TS XLSX/PDF, stateless #v1= share links)."
  - "Built SwanGo Mobile 1.0.0 (unreleased Expo SDK 58) for 100% standalone operation with direct HTTPS BCB/Binance/Yahoo feeds, on-device fflate XLSX/PDF parsing, 4 Apache-2.0 GGUF tiers + SmolVLM2 Vision OCR + air-gapped .gguf sideloading, and native GBNF strict JSON."
---

## Why Personal Finance Belongs 100% on Local Hardware

Personal financial statements, brokerage notes, tax ledgers, and household budgets are among the most sensitive datasets an individual owns. While **SwanGo** (`aldeon.app/swango`) originally shipped on Google Cloud Run, BigQuery, Supabase RLS, Stripe, RevenueCat, and Gemini, maintaining cloud accounts and per-token AI relays introduced unnecessary trust boundaries and recurring overhead.

Following the same Apache-2.0 zero-cloud playbook we proved in [SpeakOn](/blog/speakon-phase-2-desktop-orchestrator-sqlite-wal-auth) and [PostHub v2](/blog/posthub-v2-zero-cloud-local-first-desktop-orchestrator), we rebuilt **SwanGo v2** across all three surfaces (**Desktop Services**, **Web Console**, and **Native Mobile**) with **zero cloud servers, zero logins, zero subscriptions, and strictly text, documents, and graphs** (retiring all speech/TTS pipelines).

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Zero-Cloud Web Console (React Router 7 · aldeon.app/swango)             │
│ • 0 /api/swango/* Vercel routes   • Typed OpenAPI (desktopSchema.d.ts)  │
│ • Standalone Browser Mode: IndexedDB + lazy WebGPU + pure-TS XLSX/PDF   │
│ • Zero-Server Stateless Verifier: /swango/share#v1=<deflate+b64url>     │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Loopback HTTP (http://127.0.0.1:8020)
                                │ PrivateNetworkAccessMiddleware + StrictOrigin
┌───────────────────────────────▼─────────────────────────────────────────┐
│ Local Desktop Orchestrator (FastAPI + uv · swango/services)             │
│ • Embedded dbt-duckdb (swango.duckdb: 9 Bronze / 6 Silver / 5 Gold)     │
│ • Publish-Gated SQLite WAL Hot Cache & PBKDF2-Fernet Vault (swango.db)  │
│ • APScheduler Nightly ETL (B3 COTAHIST, CVM, BCB SGS, Crypto, SEC)      │
│ • Host Ollama Two-Lane + VRAM-Aware Routing + BM25 RAG + Numeric Critic │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Embedded `dbt-duckdb` Medallion Warehouse & The Catalog-Stem Pitfall

Rather than discarding our investment in SQL data quality, we migrated every Bronze, Silver, and Gold model from BigQuery SQL straight into embedded **DuckDB (`dbt-duckdb`)** inside `swango/services/dbt/`:

- **9 Typed Bronze Tables:** `cotahist_daily`, `b3_index_daily`, `cvm_fundamentals`, `cvm_cad_cia`, `cvm_fii_monthly`, `macro_series`, `tesouro_yields`, `crypto_ohlcv`, and `sec_edgar_facts`.
- **6 Silver & 5 Gold Marts:** CVM amended filing deduplication (`VERSAO DESC`), standalone Q4 (`DFP - 9M ITR`) stitching, 252-day volatility, Beta vs. IBOV, Sharpe vs. CDI, pairwise correlations, and sector percentiles.
- **Publish-Gated SQLite Hot Cache:** `sqlite_hot_cache_sync.py` refuses to overwrite `swango.db` if `dbt_tests_failed > 0`.

During live verification, we hit a subtle DuckDB namespace edge case: naming the database file `swango_market.duckdb` while creating schema `swango_market` caused DuckDB to assign default catalog `swango_market`, triggering `Binder Error: Ambiguous reference to catalog or schema "swango_market"` on two-part references (`swango_market.cotahist_daily`). Renaming the file to `swango.duckdb` and enforcing a startup guard in `open_duckdb_connection()` rejecting `path.stem == BRONZE_SCHEMA` resolved it cleanly — landing **49/49 dbt tests** and **9/9 source freshness SLAs** green in local pytest.

---

## 2. Outperforming Single-Shot Cloud Models with VRAM-Aware Local AI

Replacing a single cloud LLM prompt with a structured local architecture allowed us to ship four concrete precision upgrades:

1. **Multi-Pass Structured Research Dossiers:** Three focused passes (Thesis & Quality, Valuation & Risk, Macro & Budget Fit) run against a resident model with `think: false` and `num_ctx=4096`.
2. **NL-to-Deterministic Simulation & Graph Copilot:** Natural-language What-If queries (e.g., *"Can I finance a R$ 6,000 laptop in 12x if SELIC rises 1%?"*) compile into strict JSON parameters executed by our deterministic `CanIBuy` + 1,000-path Monte Carlo `P10/P50/P90` engine.
3. **Zero-Dep Local Financial RAG:** BM25 + character 3-gram retrieval across SQLite/DuckDB documents that strictly masks currency amounts as `[PRIVACY_VEILED]` when Privacy Veil is active.
4. **Hybrid Deterministic + Vision OCR Ingestion:** Digital `pypdf` / OOXML parsers run first, falling back to local CLIP Vision OCR (`qwen3.5-fast:9b` desktop / `SmolVLM2-500M` mobile) with `quantity * unit_price ~= total` math reconciliation.

### Live RTX 3070 8 GB Benchmark & Numeric Critic Results

On an 8 GB desktop GPU (~6.9 GB free VRAM behind a desktop compositor), routing 3 sequential research passes unconditionally to `qwen3.5:9b` (~6.6 GB weights + KV cache) spilled layers to system RAM and took `136.9s`. Adding `nvidia-ml-py` telemetry (`vram_free_mb < 7200` -> `prefer_low_vram=True`) routed multi-pass inference to 100%-GPU-resident `llama3.1:latest` (~4.9 GB), delivering dramatic speedups with **zero hallucinations**:

| Live RTX 3070 Workload | Model | Warm Latency | Numeric & CVM Critic | Ungrounded Numbers | Privacy Veil Leaks |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **3-Pass Asset Research (`WEGE3`)** | `llama3.1:latest` | **7.40 s** | **100 / 100** | **0** | **0** |
| **NL-to-Graph What-If (`privacy_veil=True`)** | `llama3.1:latest` | **5.51 s** | **100 / 100** | **0** | **0** |

Every generated sentence passes through `numeric_critic.py` before reaching the user, enforcing three invariants: zero ungrounded monetary/percentage claims, zero CVM Resolution 20 imperative buy/sell recommendations, and zero `R$` leakage under Privacy Veil.

---

## 3. Zero-Relay Web Console & Stateless `#v1=` Verifiable Sharing

In `aldeon/app`, we deleted all **18 `/api/swango/*` + 2 `/api/swangle/webhooks/*` Vercel routes**, all cloud auth/billing pages (`/swango/{pricing,login,subscription,delete-account}` now issue `308 -> /swango/app`), and all audio/TTS controls.

- **Desktop Loopback + Standalone Browser Mode:** The web UI connects to `http://127.0.0.1:8020` via generated `desktopSchema.d.ts` types when the Desktop Orchestrator is running, and smoothly degrades to browser-only mode (`IndexedDB`, lazy `@mlc-ai/web-llm` WebGPU, pure-TS `.xlsx` ZIP/XML + digital `.pdf` parsers, direct Binance public crypto feeds) when offline.
- **Stateless `#v1=` Share Links (`/swango/share#v1=...`):** Privacy-masked SHA-256 dossiers compress via `deflate` + `base64url` directly into the URL fragment (`#v1=...`) — meaning shared financial summaries **never touch Vercel or any cloud server logs**. Reviewers verify integrity offline and download signed `.swango-review.json` counter-reviews.
- **Vite Single-Importer Chunk Discovery:** Removing SwanGo's reference to `shared/lib/admin.ts` left only one client importer, causing Vite to inline it into a product chunk and trip our SSR security scanner. Pinning `shared/lib/admin.ts` to a dedicated `'admin'` `manualChunks` entry kept bundle isolation clean and held `SwanGoLandingPage` at **194.0 KB gz JS** (41 KB below budget) and **43.7 KB gz CSS**.

---

## 4. Standalone SwanGo Mobile 1.0.0 (Expo SDK 58 + `llama.rn` GBNF)

On iOS and Android (`swango/mobile`), we removed `@supabase/supabase-js`, Google/Apple Sign-In, `react-native-purchases`, and `expo-speech`, upgrading the app into a 100% standalone local-first cockpit:

- **Direct Native HTTPS Public Feeds:** `publicMarketFeed.ts` fetches BCB SGS (`SELIC`, `CDI`, `IPCA`, `PTAX`), Binance/Coinbase spot OHLCV, and Yahoo Finance `.SA`/US charts directly into local SQLite `market_cache`.
- **On-Device Binary Parsers & Stateless QR:** `fflate` powers pure on-device `.xlsx` OOXML parsing, digital `.pdf` SINACOR extraction (routing scanned PDFs straight to `SmolVLM2-500M` Vision OCR), and `#v1=` QR link verification.
- **4 Apache-2.0 GGUF Tiers + Air-Gapped Sideloading:** Pinned Hugging Face commit SHAs + streaming SHA-256 verification across `Qwen2.5-0.5B` (Lite), `Qwen2.5-1.5B` (Balanced), `Qwen3-1.7B-Q8` (Deep), `Qwen3-4B` (Flagship), and `SmolVLM2-500M` + `mmproj`, plus `expo-device` RAM recommendations and local `.gguf` file sideloading.
- **Native GBNF Strict JSON & Pure Testability:** `localLlmEngine.ts` uses `llama.rn` `response_format: { type: "json_schema", json_schema: { strict: true } }` with `n_ctx: 4096` and `ctx.clearCache(false)`. Injecting `completeJsonSchema` as an optional callback into `nlSimulator.ts` and `multiPassResearch.ts` avoided transitive `react-native` Flow imports, letting all **38/38** mobile Bun unit tests execute in `118 ms`.

---

## Verification Matrix

| Layer | Gates Verified | Result |
| :--- | :--- | :--- |
| **`swango/services`** | `ruff`, `mypy` (50 files), `pytest -m "not gpu"` (incl. 49/49 `dbt-duckdb` + 9/9 freshness), live RTX 3070 `pytest -m gpu` | **31/31 CPU + 1/1 GPU PASS** |
| **`aldeon/app`** | `bun run check` (`tsc`, `biome`, `bun test`), `build`, `verify:ssr`, `perf:budget:strict`, `verify:seo` | **205/205 tests · 24/24 SEO · 96/96 sitemap PASS** |
| **`swango/mobile`** | `tsc --noEmit`, `bun test` (incl. zero-cloud/OAuth/IAP/speech static guardrail) | **38/38 tests PASS** |
| **Security & Memory** | `on-memory --audit` (`swango/MEMORY.md` 12.3 KB, `app/MEMORY.md` 18.6 KB) + `gitleaks` on all tracked sources | **0 leaks PASS** |
