---
title: "The Aldeon Local-First AI Playbook: Unifying RTX 3070 Desktops, Loopback Web Consoles & Expo SDK 58 Mobile"
slug: "aldeon-local-first-ai-playbook-desktop-web-mobile"
description: "Architectural playbook distilled from SpeakOn, SwanGo Mobile, and PostHub v2: loopback PNA web consoles, 8 GB VRAM orchestration, Apache-2.0 GGUF/Diffusers curation, and Expo SDK 58."
date: "2026-12-13"
tags: ["Architecture", "Local AI", "Local-First", "Expo", "Ollama", "FinOps"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Three production Aldeon products (SpeakOn, SwanGo Mobile, PostHub v2) converge on one local-first pattern: zero-backend Vercel UI + loopback Desktop FastAPI + standalone Expo SDK 58."
  - "Fitting STT, LLM, TTS, Vision, and Diffusion inside an 8 GB RTX 3070 requires keep_alive=0 VRAM handoffs, q8_0 KV caching, and avoiding mid-batch model swaps."
  - "Apache-2.0 license purity demands checking every upstream weight and TTS fork (rejecting GPL piper-tts>=1.3 and non-commercial SDXL-Turbo or Qwen2.5-3B)."
  - "Mobile clients stream-verify multi-GB GGUFs in 4 MiB SHA-256 chunks via @noble/hashes and guard local data with SQLite WAL, Privacy Veil, or expo-secure-store."
---

## Three Products, One Convergent Architecture

Across November and December 2026, three flagship products in the **Aldeon** ecosystem—[SpeakOn](/ventures/speakon), [SwanGo Mobile](/ventures/swango), and [PostHub v2](/ventures/posthub)—independently converged on a single **Local-First AI Architecture**:

- **SpeakOn** replaced cloud speech APIs with `faster-whisper` + `Ollama` + `Kokoro-82M`/`Piper` over loopback (`127.0.0.1:8000`) and standalone `llama.rn` + `whisper.rn` + `Sherpa-ONNX` on mobile.
- **SwanGo Mobile** paired its `$0/mo` cloud `dbt-core` + BigQuery warehouse with **Dual Local AI** (`0 MB` deterministic Monte Carlo/MAD insights + on-device `Qwen3-1.7B` / `SmolVLM2-500M` guarded by `[PRIVACY_VEILED]`).
- **PostHub v2** retired 77 AWS Terraform resources and Vercel relays in favor of a loopback Desktop Orchestrator (`127.0.0.1:8010`), Standalone Web Draft Mode, and Expo SDK 58 Mobile (`Qwen3-4B` + `SmolVLM2-500M`).

This playbook captures the concrete engineering invariants we now reuse across every local-first Aldeon product.

---

## 1. When to Keep a Cloud Medallion Layer vs. Go 100% Zero-Cloud

Not every workload belongs offline. Our architectural split follows **data gravity and trust boundaries**:

| Workload Pattern | Cloud Layer? | Aldeon Reference | Why |
| :--- | :--- | :--- | :--- |
| **Shared Public Market Data + Multi-User Reviews** | Yes (`dbt-core` + BigQuery + RLS Postgres) | **SwanGo** | 1,076+ daily B3/CVM/BCB instruments and shared SHA-256 investment reviews need centralized ETL and cross-device RLS. |
| **Personal Voice Practice, Drafts & Social Tokens** | Zero Cloud DB / Zero Relays | **SpeakOn** & **PostHub v2** | Microphone audio, private drafts, and OAuth/session tokens belong strictly on user-controlled hardware (OS Keyring / `expo-secure-store`). |

Even on `aldeon.app` (React Router 7 Edge SSR on Vercel `gru1`), the **Zero-Backend Portal Invariant** holds uniformly: `aldeon/app` never hosts databases, never stores user tokens, and talks to local desktop daemons strictly over loopback `127.0.0.1` typed via `openapi-typescript`.

---

## 2. The 8 GB VRAM Envelope (NVIDIA RTX 3070 Playbook)

An `8 GB` consumer GPU can run impressive local AI pipelines—provided workloads never fight over VRAM simultaneously:

1. **Co-Resident Audio + Fast Chat (`SpeakOn`):** `faster-whisper-small` (`int8_float16`) + shared `Kokoro-82M` `KModel` + `llama3.1:latest` (`num_ctx=4096`) fits inside `~5.7 GB`, achieving `1.21s` warm turns with `0` CPU spill. Attempting `qwen3.5-fast:9b` (`6.2 GB`) concurrently with STT+TTS spills `35%` to system RAM (`6.68s`).
2. **Sequential Two-Lane Batching + Diffusion (`PostHub v2`):** Keep `qwen3.5:9b` (`think: false`, `num_ctx=4096`) warm for the entire 5-channel pass, then explicitly evict Ollama (`keep_alive: 0`) before loading `Sana_Sprint` (`~3.5 GB`) or `FLUX.1-schnell` NF4 (`~6.2 GB`) with `enable_model_cpu_offload()` and `torch.cuda.empty_cache()`.
3. **Proxy Hygiene:** Always pass `trust_env=False` to local `httpx` clients calling `127.0.0.1:11434` so system `HTTP_PROXY` settings never reject loopback connections.

---

## 3. Apache-2.0 License & Weight Curation Discipline

Open-source local AI requires auditing **every transitive weight and binary license**, not just your own `LICENSE` file:

- **Rejected Dependencies:** We explicitly excluded `piper-tts>=1.3` (`OHF-Voice/piper1-gpl`, relicensed to GPL-3.0), `SDXL-Turbo` (non-commercial research license), and `Qwen2.5-3B` (`license:other`).
- **Approved Stack:** `Qwen2.5-0.5B/1.5B`, `Qwen3-1.7B/4B`, `SmolVLM2-500M`, `Kokoro-82M`, `Sana_Sprint`, `FLUX.1-schnell` (`Apache-2.0`), `faster-whisper`, `Silero VAD`, and archived MIT `piper` (`2023.11.14-2` paired strictly with single-codepoint `.onnx` voices).

---

## 4. Expo SDK 58 Mobile Runtime Standard

Across `speakon/mobile`, `swango/mobile`, and `posts/mobile`, our mobile local-first blueprint locks five battle-tested rules:

1. **Unified Native Baseline:** Expo SDK 58 (`React 19.3.0`, `React Native 0.88.1`, `ndkVersion: "27.1.12297006"`, `16 KB` ELF page-size alignment, `workers.max=4` Gradle cap).
2. **4 MiB Streaming SHA-256 Verification:** Never load multi-gigabyte `.gguf` files into JS memory (`downloaded.bytes()` OOMs). Stream `4 MiB` chunks via `FileHandle.readBytes` + `@noble/hashes/sha2.js` against pinned commit revisions.
3. **Serialized `llama.rn` Contexts:** Wrap `initLlama` (`q8_0` KV cache, `use_mmap: true`, `enable_thinking: false`) behind a single promise mutex to prevent concurrent native memory spikes.
4. **Local Persistence & Keychain Isolation:** Store relational history and RAG indices in `expo-sqlite` WAL (isolated behind a pure `SqliteDriver` interface so `bun test` runs cleanly without React Native Flow syntax) and keep secrets in `expo-secure-store` or redacted behind `[PRIVACY_VEILED]`.
5. **Deterministic CI & Zero-Leak Gates:** Enforce `tsc --noEmit`, `bun test`, and `gitleaks` on every push.

---

## 5. The `$0/mo` AI FinOps Ledger

By shifting inference, embeddings, speech, vision, and image synthesis onto user-owned GPUs, NPUs, and deterministic algorithms (`BM25 + 3-gram` RAG, `0 MB` Instant Data Science, `Pillow`/`Skia` covers), Aldeon operates three AI-heavy platforms—across desktop, web, and mobile—at **`$0.00/mo` in cloud LLM token bills** while giving users complete data sovereignty.
