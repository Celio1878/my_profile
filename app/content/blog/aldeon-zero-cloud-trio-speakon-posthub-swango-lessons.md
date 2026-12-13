---
title: "One Loopback Pattern, Three Local AI Workloads: Engineering SpeakOn, PostHub, and SwanGo Across the Aldeon Ecosystem"
slug: "aldeon-zero-cloud-trio-speakon-posthub-swango-lessons"
description: "Architectural retrospective comparing how SpeakOn (voice AI), PostHub (multimodal publishing), and SwanGo (Medallion DuckDB & ML) converged on a zero-cloud Apache-2.0 architecture alongside selective cloud-edge upgrades across BYS, Pack, TATU Design, and HandSpeak."
date: "2026-12-13"
tags: ["Local AI", "Architecture", "Ollama", "DuckDB", "React Native", "Open Source"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Standardized three radically different AI domains—real-time voice tutoring (SpeakOn), 5-network editorial publishing (PostHub), and B3/personal financial data science (SwanGo)—around one Apache-2.0 zero-cloud loopback pattern (FastAPI + SQLite WAL desktop orchestrators + standalone web/Expo mobile)."
  - "Quantified when 100% zero-cloud local-first beats managed serverless cloud (sensitive voice audio, social OAuth tokens, tax/bank ledgers) versus where cloud serverless still wins (shared residential condominium sync in Pack, public community story catalogs in BYS, and WebRTC signaling + persistent transcripts in HandSpeak)."
  - "Eliminated single-point model lock-in by building deterministic critic layers: Numeric & CVM Res. 20 Critic (100/100 score), Hybrid Editorial Critic (0–100 score), and adaptive Silero VAD turn-taking under VRAM-aware routing."
  - "Updated ecosystem cloud services in parallel: BYS v2.0.2 Edge auth proxy resilience, Pack v1.0.1 & TATU v1.0.1 Gemini 3.8 Flash multimodal upgrades, and HandSpeak Libras conversation history persistence."
---

## 1. Not Every Product Belongs in the Cloud—and Not Every Product Belongs Only Offline

Operating nine specialized software applications inside **Aldeon** (`aldeon.app`) forced an honest architectural split that textbook system design diagrams rarely discuss: **which workloads gain security and precision from leaving the cloud entirely, and which genuinely need multi-user cloud coordination?**

Across our late-2026 releases, three Aldeon applications—**SpeakOn** (voice AI language tutor), **PostHub** (5-network content & cover studio), and **SwanGo** (personal finance & B3 market analytics)—graduated to **100% free, zero-cloud, Apache-2.0 operation**, while **Pack (`v1.0.1`)**, **TATU Design (`v1.0.1`)**, **Be Your Stories (`v2.0.2`)**, and **HandSpeak** received targeted reliability and model upgrades in managed cloud environments.

```text
Aldeon Ecosystem Workload Split
├── Zero-Cloud Local-First Trio (Loopback Desktop 127.0.0.1 + Standalone Web & Expo Mobile)
│   ├── SpeakOn (:8000) -> Voice PCM16 + faster-whisper + Ollama + Kokoro-82M / Piper + Mandarin FSRS
│   ├── PostHub (:8010) -> OS Keyring Fernet + Ollama Two-Lane + FLUX.1-schnell + 5-Channel Publishers
│   └── SwanGo  (:8020) -> Embedded dbt-duckdb + SQLite WAL + Ollama/WebGPU + scikit-learn ML + #v1= Share
│
└── Multi-Tenant Cloud & Edge Services (Auth, Push Alerts, Public Discovery, Shared Workspaces)
    ├── Pack v1.0.1       -> Condominium multi-operator parcel OCR (Gemini 3.8 Flash <1.2s) & EventBridge
    ├── TATU v1.0.1       -> Studio client/stencil sync + Gemini 3.8 Flash + 60 FPS AR skin-lock
    ├── BYS v2.0.2        -> Community reading, Meilisearch <15ms, PIX Pro & resilient Edge auth proxy
    └── HandSpeak         -> 60 FPS client WASM + GCP Cloud Run + Gemini 3.8 Flash + persistent history
```

---

## 2. Why SpeakOn, PostHub, and SwanGo Converged on the Same Loopback Blueprint

Even though audio tutoring, social publishing, and quantitative finance share almost no domain logic, they suffered from identical cloud friction: **sensitive user secrets, high API token churn, and latency jitter**. Solving those three issues converged all three products onto four shared invariants:

### 1. Port-Scoped FastAPI Desktop Orchestrators with PNA + StrictOrigin

Each product runs a self-contained `uv`-managed Python FastAPI backend bound strictly to loopback (`127.0.0.1:8000`, `:8010`, and `:8020`). React Router 7 static web builds served from Edge SSR talk directly to the user's own hardware over `PrivateNetworkAccessMiddleware` and `StrictOriginMiddleware`, using generated OpenAPI TypeScript clients (`openapi-typescript`) with **zero intermediate Vercel API proxy routes**.

### 2. SQLite WAL Vaults with Domain-Appropriate Isolation

- **PostHub** keeps live LinkedIn/X/Substack/Facebook/Instagram secrets inside the host OS Keyring + `0600` Fernet vault so browser `IndexedDB` never holds credentials, backed by PBKDF2-Fernet portable archives.
- **SwanGo** adds an embedded **20-model `dbt-duckdb` Medallion warehouse** behind a publish-gate (`sqlite_hot_cache_sync.py`) alongside `#v1=` `deflate` + `SHA-256` URL fragment dossiers that verify integrity offline without touching any database server.
- **SpeakOn** stores conversational proficiency, Mandarin stroke-order accuracy, and **FSRS spaced-repetition intervals** inside SQLite WAL and `expo-sqlite`.

### 3. VRAM-Aware Two-Lane Local Inference + Deterministic Critics

On an 8 GB desktop GPU (~6.9 GB free VRAM), naively dispatching multi-pass calls or audio pipelines alongside heavyweight diffusion/LLM models triggers PCIe layer spilling (`136s+` stalls). Measuring free VRAM via `pynvml` lets each router pin resident small models (`llama3.1`, `qwen3.5-fast:9b`, `faster-whisper`) safely in GPU memory while layering deterministic verification over LLM outputs:

- **SpeakOn:** Turn-taking gated by adaptive **Silero VAD** patience presets and fixed SHA-256-verified neural voice packs (**Kokoro-82M** & **Piper**), hitting `1.21s` desktop turn latency.
- **PostHub:** Hybrid **0–100 Editorial Critic** scoring factual grounding against **BM25 + 3-gram Voice Memory RAG** plus three structural hook variants.
- **SwanGo:** **Numeric & CVM Resolution 20 Critic** (`100/100` verified) checking every generated figure against deterministic warehouse/NPV metrics while scrubbing private balances under Privacy Veil.

### 4. Standalone Expo SDK 58 Mobile Without Mandatory Desktop Tethering

Every mobile surface bundles standalone capabilities cleanly via `llama.rn`, `whisper.rn`, `react-native-sherpa-onnx`, `fflate` binary document parsers, and GPU Skia charts—plus **air-gapped `.gguf` sideloading** across quantized Qwen tiers and **SmolVLM2-500M** Vision OCR, while keeping SwanGo Mobile cleanly on its initial unreleased `1.0.0` baseline until store submission.

---

## 3. Selective Cloud Evolution: BYS v2.0.2, Pack v1.0.1, TATU v1.0.1, and HandSpeak

At the same time, forcing *multi-resident parcel logistics* or *public fiction discovery* offline would break their core product value. Instead of dogma, we selectively hardened our cloud-connected ventures:

- **Be Your Stories (`v2.0.2`):** Added a resilient Supabase Edge proxy fallback using native React Native `fetch`, unified instant PIX Pro flows with RevenueCat paywall fallback parity, and refined distraction-free offline synchronization.
- **Pack (`v1.0.1`) & TATU Design (`v1.0.1`):** Upgraded shared multimodal parcel OCR and tattoo stencil synthesis backends to `gemini-3.8-flash` for faster parsing and cleaner line-art outputs, modularized mobile modal flows, and tightened app-bundle asset footprints.
- **HandSpeak:** Upgraded contextual Libras translation services to `gemini-3.8-flash` and added persistent conversation history endpoints while preserving `0`-recording, client-side 60 FPS WASM hand tracking.

---

## 4. Key Engineering Takeaways for Multi-Product Teams

1. **Let Data Gravity Decide Cloud vs. Local:** When a workflow connects multiple humans (condo concierges + residents in Pack, authors + readers in BYS, Deaf + hearing P2P sessions in HandSpeak), lightweight cloud coordination wins. When a workflow inspects deeply private single-user or household artifacts (bank statements, voice audio, OAuth credentials), zero-cloud loopback eliminates breach surfaces and recurring inference spend.
2. **Never Trust Unverified Local LLM Outputs:** Smaller quantized models (`4B–9B` Qwen/Llama) match or outperform single-shot cloud prompts **only** when decomposed into structured passes and checked by deterministic code (Numeric Critics, schema GBNF grammars, AST/grounding validators, and `scikit-learn` statistical baselines).
3. **Zero Mock Fallbacks Force Honest UX:** Refusing to fake quotes, balances, or AI scores exposes real initialization states immediately—pushing us to solve dynamic localhost CORS/PNA preflights, non-blocking `/health/ready` diagnostics, and on-demand live public feed hydration across the entire stack.
