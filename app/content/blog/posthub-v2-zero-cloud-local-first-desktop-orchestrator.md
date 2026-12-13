---
title: "PostHub v2: Rebuilding a 5-Network Publishing Studio as a Zero-Cloud Local-First Desktop Orchestrator"
slug: "posthub-v2-zero-cloud-local-first-desktop-orchestrator"
description: "How we retired 77 AWS resources and Vercel relays to rebuild PostHub as an Apache-2.0 zero-cloud FastAPI + SQLite WAL desktop orchestrator with Ollama, FLUX.1-schnell, and WebGPU."
date: "2026-12-13"
tags: ["Local AI", "Architecture", "Open Source", "Local-First", "Ollama", "Diffusers"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Retired all 77 AWS Terraform resources and 3 Vercel /api/postshub/* relays in favor of a strict 127.0.0.1:8010 FastAPI + SQLite WAL orchestrator."
  - "Two-lane Ollama routing (llama3.1:latest fast vs qwen3.5:9b deep + CLIP vision) runs with trust_env=False, think=false, and num_ctx=4096 inside an 8 GB VRAM envelope."
  - "Apache-2.0 Diffusers (FLUX.1-schnell NF4 & Sana_Sprint) evict Ollama via keep_alive=0 before synthesis and flush torch.cuda.empty_cache() afterward."
  - "The React Router 7 web console connects over allowlisted Private Network Access or drops gracefully into Standalone Draft Mode with IndexedDB drafts and lazy WebGPU."
---

## Why We Decommissioned the Cloud Stack

In October 2026, **PostHub** (`aldeon.app/postshub`) launched as an AWS serverless pipeline built on Step Functions, DynamoDB, KMS, and EventBridge. By December 2026, real-world usage exposed two structural friction points for an open creator tool:

1. **Multi-Account Cloud Friction & Subscription Tax:** Every user who simply wanted to draft and publish technical posts across LinkedIn, X, Substack, Facebook, and Instagram inherited cloud database state, login walls, and per-seat monetization overhead.
2. **Relay Latency & Trust Boundary Complexity:** Even an intermediate stateless Vercel SSR relay meant raw social tokens briefly crossed a third-party edge runtime on every request.

On December 9–13, 2026, we tore down the entire AWS (`77` Terraform resources) and Vercel `/api/postshub/*` relay footprint and rebuilt PostHub from the ground up under an **Apache-2.0** license as a **100% free, login-free, zero-cloud, local-first studio** modeled on [SpeakOn](/blog/speakon-phase-2-desktop-orchestrator-sqlite-wal-auth).

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Zero-Cloud Web Console (React Router 7 on Vercel · aldeon.app/postshub) │
│ • Zero /api/postshub/* relays   • Typed OpenAPI client (desktopSchema)  │
│ • Standalone Draft Mode (IndexedDB drafts only — ZERO tokens stored)    │
│ • Lazy WebGPU (@mlc-ai/web-llm) + HTML5 <canvas> Cover Studio           │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Loopback HTTP (http://127.0.0.1:8010)
                                │ PrivateNetworkAccessMiddleware + StrictOrigin
┌───────────────────────────────▼─────────────────────────────────────────┐
│ Desktop Orchestrator (FastAPI + SQLite WAL · posts/services)            │
│ • OS Keyring + 0600 Fernet Vault   • APScheduler (AWAITING_APPROVAL)    │
│ • Two-Lane Ollama (llama3.1 + qwen3.5:9b + CLIP Vision, trust_env=False)│
│ • Local BM25 + 3-gram RAG & 0–100 Hybrid Editorial Critic               │
│ • Pillow 0 MB Covers + Optional FLUX.1-schnell NF4 / Sana_Sprint GPU    │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Strict Loopback Gateway (`127.0.0.1:8010`) & Zero-Relay Web Console

Rather than exposing a LAN server or proxying social API calls through Vercel SSR, the web UI communicates exclusively with `http://127.0.0.1:8010` via a typed `openapi-typescript` contract (`desktopSchema.d.ts`).

To prevent Chromium Private Network Access (PNA) blocks and localhost CSRF / DNS rebinding attacks simultaneously, `app/core/middleware.py` pairs two dedicated Starlette middlewares:

```python
class PrivateNetworkAccessMiddleware(BaseHTTPMiddleware):
    """Send Access-Control-Allow-Private-Network: true strictly to allowlisted origins."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        origin = request.headers.get("origin")
        if (
            origin
            and origin in self._allowed_origins
            and request.headers.get("access-control-request-private-network") == "true"
        ):
            response.headers["Access-Control-Allow-Private-Network"] = "true"
        elif "access-control-allow-private-network" in response.headers:
            del response.headers["access-control-allow-private-network"]
        return response
```

Meanwhile, `StrictOriginMiddleware` rejects any browser `Origin` outside the allowlist (`aldeon.app`, `postshub.aldeon.app`, `localhost`) with `403 forbidden_origin` on `/api/*` routes (exempting only `/api/oauth/callback/`).

If a visitor opens `aldeon.app/postshub` without the local orchestrator running, the UI enters **Standalone Draft Mode**: drafts, RSS schedules, Local RAG, Editorial Critic scoring, and HTML5 `<canvas>` cover exports work offline in `IndexedDB` with optional lazy `@mlc-ai/web-llm` WebGPU generation — while live publishing and credential storage stay disabled until loopback connects.

---

## 2. Two-Lane Ollama Routing Inside 8 GB VRAM

Running multiple large local models back-to-back on an 8 GB NVIDIA RTX 3070 taught us three hard operational rules:

1. **Always set `trust_env=False` on local `httpx` clients:** Workstation `HTTP_PROXY` / `HTTPS_PROXY` variables routinely intercept `127.0.0.1:11434` and fail with `400 Direct IP access is not allowed`.
2. **Pass `"think": false` and `num_ctx=4096` for Qwen3.5 JSON schemas:** Without explicit `"think": false`, `qwen3.5:9b` emits reasoning preambles that stall or break strict JSON output, while `num_ctx=8192` spills KV cache into system RAM.
3. **Avoid mid-batch model swaps:** Alternating between a `6.6 GB` model (`qwen3.5:9b`) and a `4.9 GB` model (`llama3.1:latest`) inside a single 5-network batch triggers >3-minute HDD/PCIe thrashing.

PostHub's `OllamaLLMProvider` therefore splits responsibilities into two clean lanes:
- **Deep Lane (`qwen3.5:9b` / `qwen3.5-fast:9b`):** Keeps one model warm across the full 5-channel omnichannel batch (LinkedIn, X, Facebook, Instagram, Substack) and handles native CLIP Vision-to-Post on dropped screenshots or diagrams.
- **Fast Lane (`llama3.1:latest`):** Serves standalone interactive refinements (`/api/ai/refine`), A/B hook brainstorming, image prompt synthesis, and fast critic repairs.

---

## 3. Local AI Cover Studio & VRAM Handoff (`FLUX.1-schnell` NF4 & `Sana_Sprint`)

To preserve strict **Apache-2.0** license purity, PostHub explicitly rejects non-commercial image weights such as `SDXL-Turbo`. Every installation ships with a **0 MB deterministic Pillow Cover Studio** (`16:9` `1024×576`, `1:1` `1024×1024`, `4:5` `896×1120` across 6 curated themes), plus an isolated optional `[ai]` GPU extra (`uv sync --extra ai`):

| Backend ID | Upstream Hugging Face Model | License | Steps & VRAM Profile |
| :--- | :--- | :--- | :--- |
| `pillow` | Built-in `DejaVuSans` typography engine | Apache-2.0 | `0 MB` VRAM, sub-100ms CPU |
| `sana_sprint` | `Efficient-Large-Model/Sana_Sprint_0.6B_1024px_diffusers` | Apache-2.0 | 2-step fast diffusion (~`3.5 GB` VRAM) |
| `flux_schnell_nf4` | `black-forest-labs/FLUX.1-schnell` (4-bit NF4) | Apache-2.0 | 4-step high quality (~`6.2 GB` VRAM) |

Because `qwen3.5:9b` and `FLUX.1-schnell` NF4 cannot coexist inside 8 GB VRAM, `LocalCoverGenerator` executes a deterministic **VRAM handoff**:

```python
# Before running local Diffusers:
await evict_ollama()  # Sends keep_alive: 0 to /api/generate & /api/chat
# Run Diffusers with enable_model_cpu_offload()
# After generation:
gc.collect()
torch.cuda.empty_cache()
```

---

## 4. APScheduler Cron With Human-Safe Approval Defaults

Automated social scheduling runs locally via `LocalScheduleManager` (APScheduler). Rather than blindly blasting AI drafts to live followers, scheduled pipeline runs default to **`AWAITING_APPROVAL`**. Users can inspect drafts, check the `0–100` Editorial Critic scorecard, swap between 3 A/B hooks, or opt into automated publishing only when a post clears a configurable quality gate (`auto_publish_min_score`, default disabled, minimum `85`).

---

## Verification & Quality Gates

- **Desktop Orchestrator (`posts/services`):** `21/21` CPU unit tests + `1/1` live RTX 3070 GPU end-to-end test, `uv run ruff check .`, `uv run mypy app` (`--strict`), and `gitleaks` clean.
- **Zero-Cloud Web Console (`aldeon/app`):** Zero `/api/postshub/*` server routes, `218/218` `bun test` checks, `biome lint`, `tsc`, `verify:ssr` (`232` SSR renders), `perf:budget:strict`, and `verify:seo` (`24/24`) all passing.

*Next in the series: [On-Device Content Intelligence: Per-Platform Passes, Voice Memory RAG, Editorial Critic & SmolVLM2](/blog/on-device-content-intelligence-rag-critic-mobile-vlm).*
