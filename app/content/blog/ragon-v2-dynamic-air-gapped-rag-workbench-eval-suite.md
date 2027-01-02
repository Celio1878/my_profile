---
title: "RagOn v2: Dynamic Air-Gapped RAG Workbench, 12-Probe Eval Suite & Zero-Dependency ZIP Kit"
date: "2027-01-02"
description: "How we upgraded Aldeon's $0 air-gapped RAG stack with a lazy-loaded 4-tab Workbench, true-TF BM25 calibration, 12-probe red-team evaluation, Privacy Veil masking, and a zero-dependency ZIP starter kit."
tags: ["AI", "RAG", "RagOn", "Security", "Architecture", "TypeScript"]
tldr:
  - "RagStudioWorkbench unifies X-Ray & Diff, Chunking Lab, 12-probe Eval & Red-Team Suite, and Auditor + FNV-1a over a single shared live corpus buffer."
  - "Dynamic Web RAG v2 separates lexicalScore from scopePrior with true term-frequency BM25, typo tolerance, multi-turn history, and cross-product comparison synthesis."
  - "The fixed 5-stack Starter Kit ships real Hono routes, en-only purity, Local Ollama hybrid support, and a pure-TypeScript CRC32 createZipBlob downloader."
---

## Why Air-Gapped RAG Needed a v2 Upgrade

Static keyword-matched RAG demos drift quickly as a multi-product ecosystem grows. Across **Aldeon's 10 live products**, our first-generation portal chatbot and `/rag-on` studio had three structural gaps:

1. **Separated tools:** Developers could audit a JSON corpus in Pillar 3, but could not load that corpus directly into the live X-Ray Playground or run automated recall/red-team checks against it.
2. **Inflated confidence scores:** Adding a flat scope bonus directly onto the total score caused unsupported product questions to clear the grounding gate at 99% confidence instead of surfacing an honest partial boundary.
3. **Starter kit drift:** One stack preset (`edge-hono-api`) fell through to a React Router handler, `en-only` mode left Portuguese regexes active, and the generated script-redaction test disagreed with the generated sanitizer.

**RagOn v2** resolves all three while staying **100% air-gapped, $0 runtime cost, and within strict bundle ceilings** (`45.0 KB gz` CSS and `223.0 KB gz` JS on `/rag-on`, down from `226.6 KB gz`).

---

## Unified 4-Tab `RagStudioWorkbench`

To keep initial route weight small, `RagStudioWorkbench` lazy-loads each lab module via `React.lazy()` and shares a single live corpus buffer across all four tabs:

1. **X-Ray & Diff (`RagXrayDiffTab`):** Inspects the 6-stage pipeline over either the OrbitDesk demo or any custom/chunked corpus, renders previously hidden `languageTrace.signals`, `intentCategories`, `followUps`, and `redactionsApplied` badges, and includes a side-by-side **Config A vs Config B** comparator (`hybrid` vs `bm25` vs `trigram`, tunable `MIN_RAG_SCORE` gate `3.0–6.0`).
2. **Chunking Lab (`RagChunkingLabTab`):** Compares **Fixed-Size (with overlap)**, **Heading-Aware Markdown**, and **Sentence-Window** chunking strategies in browser memory, computes min/avg/max token stats, extracts TF keywords, and pushes the resulting chunks straight into X-Ray.
3. **Eval & Red-Team Suite (`RagEvalSuiteTab`):** Executes `runRagEvalSuite` across **12 deterministic probes** covering grounded recall, mixed PT/EN `AP-RAG-07` loanword queries, typo tolerance, EN and accented PT prompt injections, secret dumps, external internet probes, and off-topic traps. It reports Pass Rate, Security Block Rate (`100%`), Precision@1, MRR, Hallucination Rate (`0%`), and average latency in milliseconds.
4. **Auditor + FNV-1a & Privacy Veil (`RagAuditorToolsTab`):** Reports every leak match via `matchAll`, exposes a 1-click **Load into X-Ray** bridge for clean JSON corpora, generates copyable TypeScript and Python `RESTRICTED_TOKEN_HASHES` sets via 32-bit FNV-1a hashing, and demonstrates SwanGo-style **Privacy Veil** pre-index masking (`AP-RAG-09`).

---

## Dynamic Web RAG v2 Engine (Portal Assistant)

Inside `aldeon.app`, the floating Ald Assistant now runs on focused `<= 100` LOC functional modules:

- **`ragProductFacts.ts`:** Derives live product metadata (routes, platforms, pricing mode, open-source repo links, local loopback ports) directly from `ecosystemData.ts` and `openSourceCatalog.ts` so catalog facts never drift stale.
- **`ragTextUtils.ts`:** Adds lightweight bilingual suffix stemming, deduplicated stopwords, expanded synonyms (SpeakOn, VideOn, Tax Reform CBS/IBS, Mandarin Studio, dubbing, open-source), and edit-distance-1 typo recovery (`spikon` maps to `speakon`).
- **`ragIntentRouter.ts`:** Classifies `compare`, `attribute_filter`, `pricing`, `install`, `privacy`, `support`, `overview`, and `feature_qa` intents while resolving multi-turn pronouns (`it`, `that`, `ele`, `ela`) from bounded recent conversation history.
- **`ragScorer.ts`:** Replaces binary sets with true field-level term-frequency maps (`Map<string, number>`), expands synonyms strictly at query time (`0.65x` weight), and separates **`lexicalScore` from `scopePrior`**. When a single product scope matches with near-zero non-scope lexical overlap (for example asking whether Pack integrates with SAP ERP), the engine emits an honest `PARTIAL_SCOPE_BOUNDARY` caveat with calibrated confidence (`0.42–0.58`) instead of `0.99`.
- **`ChatXrayPeek.tsx`:** Lets users toggle an inline Retrieval X-Ray panel on any assistant bubble showing intent, detected language, BM25 vs 3-gram scores, calibrated confidence bar, latency, and matched chunk IDs.

---

## Fixed 5-Stack Starter Kit & Zero-Dependency `createZipBlob`

The updated Starter Kit generator fixes every audit finding across **React Router 8**, **Next.js App Router**, **real Hono (`new Hono()`)**, **FastAPI + `uv`**, and **Expo offline-first**:

- Honors `en-only` vs `bilingual-en-pt` across all 7 generated artifacts.
- Ships real IDF-weighted BM25 (`k1=1.4`, `b=0.65`), `fnv1a32Hex` hashing, the 10-rule redaction shield, sliding-window rate limiting, and `Cache-Control: private, no-store, max-age=0`.
- Fixes the generated script-tag redaction test to expect `'clean'`, matching the sanitizer output.
- Adds a pluggable **Local Ollama (`127.0.0.1:11434/api/chat`)** hybrid adapter with XML context isolation when `guarded-hybrid-llm` mode is selected.
- Packages all 7 files client-side with `createZipBlob`, a pure-TypeScript CRC32 Store ZIP writer with zero external dependencies, alongside the upgraded `init-rag-on.mjs --target ./src/rag --dry-run` CLI.

---

## Real-World Anti-Patterns Added (`AP-RAG-09` & `AP-RAG-10`)

- **`AP-RAG-09` (Privacy Veil Pre-Index Masking):** Never mask financial amounts, CPFs, or emails only at display time. Apply `applyPrivacyVeil()` before tokenization so sensitive spans never enter the retrieval index.
- **`AP-RAG-10` (Cross-Length BM25 Normalization):** Always normalize term frequencies against `avgdl` and blend quality priors on heterogeneous corpora so verbose docs do not bury concise FAQs.

Try the live workbench at [`aldeon.app/rag-on`](https://aldeon.app/rag-on) and explore all 7 Apache-2.0 repositories at [`aldeon.app/open-source`](https://aldeon.app/open-source).
