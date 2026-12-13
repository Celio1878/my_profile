---
title: "On-Device Content Intelligence: Per-Platform JSON-Schema Passes, Voice Memory RAG, Editorial Critic & SmolVLM2 on Expo SDK 58"
slug: "on-device-content-intelligence-rag-critic-mobile-vlm"
description: "Inside PostHub's local AI pipeline: per-platform token budgets, BM25 + 3-gram Creator Voice Memory RAG, a 0–100 Editorial Critic, Qwen3-4B, and SmolVLM2-500M on Expo SDK 58."
date: "2026-12-13"
tags: ["Local AI", "Content Intelligence", "Editorial Critic", "Mobile", "Expo", "RagOn"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Replaced single-shot n_predict=900 prompts with dedicated per-platform JSON-Schema passes (LinkedIn 700–800, X 220–240, Substack 1400–2200 tokens) grounded in full article.summary text."
  - "Zero-dependency BM25 + 3-gram Local RAG deduplicates repeated RSS/arXiv stories and injects top-3 past posts as Creator Voice Memory exemplars."
  - "A deterministic 0–100 Editorial Critic enforces EN/PT-BR cliché ban-lists, character ceilings, Substack HTML sanitization, 3 A/B hooks, and 1 targeted repair pass."
  - "Standalone Expo SDK 58 Mobile runs 4 Apache-2.0 text GGUF tiers up to Qwen3-4B plus SmolVLM2-500M offline Vision-to-Post with streaming SHA-256 verification."
---

## Why Single-Shot Multi-Platform Prompting Fails

Early local LLM experiments in PostHub crammed five social networks—LinkedIn, X, Facebook, Instagram, and a full Substack HTML essay—into a single `n_predict=900` JSON completion using only an article headline. The failure modes were immediate and predictable:

1. **Token Starvation on Long-Form Channels:** A 900-token ceiling leaves ~400 tokens for Substack, yielding shallow one-paragraph blurbs instead of structured engineering essays.
2. **Hallucinated Context:** Passing only `article.title` without `article.summary` causes 1.5B–9B quantized models to invent generic commentary unrelated to the source paper or release note.
3. **Corporate AI Slop:** Without a deterministic filter, small instruction-tuned models default to cliché openers (*"Thrilled to share..."*, *"In today's fast-paced digital landscape..."*) and generic closing questions (*"What do you think?"*).

PostHub v2 solves all three across both the Desktop Orchestrator (`posts/services/app/ai/`) and Standalone Expo SDK 58 Mobile (`posts/mobile/src/engine/`).

---

## 1. Per-Platform JSON-Schema Passes & Grounded Budgets

Instead of one monolithic JSON object, `OnDeviceLlmEngine` (mobile `llama.rn`) and `OllamaLLMProvider` (desktop) serialize sequential calls with strict JSON-Schema grammar (`enable_thinking: false`, `reasoning_format: 'none'`, `n_ctx: 4096`) and dedicated per-channel token budgets:

| Channel | Token Budget (`n_predict`) | Character Limit | Structural Output |
| :--- | :--- | :--- | :--- |
| **LinkedIn** | `700–800` | `3,000` | Technical hook, problem/trade-off breakdown, concrete CTA |
| **X (Twitter)** | `220–240` | `280` | Sharp thesis + single insight + zero hashtag spam |
| **Facebook / Instagram** | `450–600` | `5,000` / `2,200` | Narrative caption + visual context + accessible alt-text |
| **Substack** | `1,400–2,200` | `50,000` | Structured `h2`/`h3`/`p`/`ul`/`pre`/`code` HTML essay |

Every prompt injects the fetched `article.summary` alongside top-3 past posts retrieved from the local Creator Voice Memory index so generated prose sounds like the engineer who wrote the system rather than a generic marketing bot.

---

## 2. Zero-Dependency Local RAG (`BM25 + 3-Gram` Hybrid)

Borrowing directly from [RagOn](/blog/ragon-air-gapped-zero-leak-rag-studio), `posts/services/app/ai/rag.py` and `posts/mobile/src/engine/localRag.ts` execute local retrieval in `<2ms` with zero external vector databases:

```python
def tokenize(text: str) -> list[str]:
    """Lowercase alphanumeric tokens excluding EN & PT-BR stopwords."""
    return [tok for tok in _WORD_RE.findall((text or "").lower()) if tok not in _STOPWORDS]

def trigram_jaccard(a: str, b: str) -> float:
    """Compute character 3-gram Jaccard similarity in [0, 1]."""
    ga, gb = char_trigrams(a), char_trigrams(b)
    if not ga or not gb:
        return 0.0
    return len(ga & gb) / len(ga | gb)
```

This hybrid engine serves two distinct jobs:
1. **Story Deduplication:** Normalizes URLs via deterministic SHA-256 `url_fingerprint()` and compares incoming RSS/arXiv/GitHub items against previously published topics via BM25 + 3-gram similarity so identical announcements are never drafted twice.
2. **Creator Voice Memory:** Indexes published posts locally (with optional local Ollama embeddings on desktop) and retrieves the top-3 closest style exemplars for the current topic.

---

## 3. Hybrid Editorial Critic (`0–100` Scorecard) & A/B Hook Variants

Before any draft hits the approval queue, `editorial_critic.py` (and its TypeScript mirror `editorialCritic.ts`) runs a deterministic **Editorial Rules Matrix** across every channel:

- **Bilingual Cliché Ban-List (`BANNED_CLICHES`):** Penalizes EN & PT-BR AI filler phrases (`"thrilled to share"`, `"game-changer"`, `"deep dive"`, `"no cenário digital acelerado de hoje"`, `"divisor de águas"`).
- **Generic CTA Ban (`GENERIC_CTAS`):** Flags lazy endings like `"what do you think?"` or `"o que você acha?"`.
- **Two-Line Hook & Character Gate:** Checks mobile-feed scannability, hashtag saturation, and strict platform character bounds (`PLATFORM_CHAR_LIMITS`).
- **Substack HTML Sanitizer (`sanitize_substack_html`):** Strips `script`/`iframe` elements, `on*=` event handlers, and `javascript:` links, keeping only safe structural tags (`h2`, `h3`, `p`, `ul`, `ol`, `li`, `strong`, `em`, `code`, `pre`, `blockquote`, `a`, `br`).

If any platform scores below threshold, the orchestrator runs **at most 1 targeted repair pass** on only the failing channel—and separately synthesizes **3 distinct A/B hook variants** (`curiosity`, `contrarian`, `data_driven`) for the author to swap with one tap.

---

## 4. Standalone Expo SDK 58 Mobile: `Qwen3-4B` & `SmolVLM2-500M`

On Android and iOS (`posts/mobile`, Expo SDK 58, React Native `0.88.1`), users can run completely offline with zero desktop server via `llama.rn`, `expo-sqlite` WAL, `@shopify/react-native-skia` (0 MB Cover Studio), and four Apache-2.0 GGUF text tiers plus multimodal Vision-to-Post:

| Tier | Min RAM | Model Artifact (Apache-2.0) | Size | Role |
| :--- | :--- | :--- | :--- | :--- |
| `lite` | `3 GB` | `Qwen2.5-0.5B-Instruct-Q4_K_M.gguf` | `491 MB` | Fast hooks & short X/IG drafts |
| `balanced` | `5 GB` | `Qwen2.5-1.5B-Instruct-Q4_K_M.gguf` | `1.12 GB` | Balanced daily drafting |
| `pro` | `8 GB` | `Qwen3-1.7B-Q8_0.gguf` | `1.83 GB` | High-precision multilingual JSON passes |
| `ultra` | `12 GB` | `Qwen3-4B-Q4_K_M.gguf` | `2.50 GB` | Flagship long-form Substack & LinkedIn |
| `vision` | `4 GB` | `SmolVLM2-500M-Video-Instruct-Q8_0` + `mmproj` | `546 MB` | Offline screenshot/diagram Vision-to-Post |

To prevent out-of-memory crashes on mobile when verifying multi-gigabyte GGUFs, `streamingSha256.ts` hashes downloads incrementally in `4 MiB` chunks via `FileHandle.readBytes` + `@noble/hashes/sha2.js` against pinned Hugging Face revisions and SHA-256 digests, and `OnDeviceLlmEngine` serializes all `LlamaContext` completions behind a promise mutex with `q8_0` KV cache quantization.

---

## Verification & Quality Gates

- **Mobile (`posts/mobile`):** `47/47` unit tests covering model catalog SHA-256 integrity, `localRag.ts`, `editorialCritic.ts`, `prompts.ts`, `oauthPkce.ts`, `substack.ts`, and `tsc --noEmit` + `gitleaks` clean.
- **Desktop (`posts/services`):** Matching Python `rag.py` and `editorial_critic.py` assertions verified across `21/21` pytest suites.
