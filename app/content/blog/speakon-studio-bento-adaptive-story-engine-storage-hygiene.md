---
title: "SpeakOn Studio Bento: Adaptive Story Engine, TTS Fallback Diagnostics & Storage Hygiene"
slug: "speakon-studio-bento-adaptive-story-engine-storage-hygiene"
description: "How SpeakOn upgraded local voice tutoring with Studio Bento, adaptive reply lengths, X-SpeakOn-Fallback TTS headers, /api/storage hygiene, and Alembic 0001-0006."
date: "2027-01-02"
tags: ["Local AI", "Voice AI", "UI/UX", "Open Source", "Python"]
tldr:
  - "Launched Studio Bento UI, Coaching Dashboard (/speakon/stats), Post-Session Debrief Modal, Listening Blind Mode, and interactive /speakon/guide."
  - "Added adaptive reply_length budgets (num_ctx=8192), multilingual story intent detection, 14-turn memory, and Jaccard >= 0.72 repetition guarding."
  - "Eliminated Piper fallback cache poisoning via X-SpeakOn-Fallback headers, shipped /api/storage/* (150 MB LRU cap), and made Alembic 0001-0006 idempotent."
lang: "en"
author: "Célio Vieira"
---

## Turning a Local Voice Pipeline Into a Daily Fluency Studio

Running a fast `STT -> LLM -> TTS` loop locally is only half the engineering problem. Daily language practice breaks down when a tutor cuts stories short, silently caches low-quality fallback audio under a studio voice key, or lets session WAVs grow unbounded on disk. SpeakOn's **2027-01-01** release solves all three while unveiling the **Studio Bento** workspace.

## 1. Adaptive Reply Length, Story Intent & 14-Turn Memory

In `speakon/services/app/llm/reply_length.py`, fixed `num_predict=180` voice limits were replaced with four adaptive budgets (`short`: `450 / 6144`, `natural`: `800 / 8192`, `detailed`: `1150 / 8192`, `story`: `1400 / 8192`):

- **Multilingual Story & Detail Detection:** Regex classifiers recognize story and deep-explanation requests across EN, PT, ES, FR, IT, DE, and ZH — paired with a 1-click **Tell a Story** assist button in the Voice Dock.
- **14-Turn Memory Window:** Expanded `prior_turns[-8:]` to `prior_turns[-14:]` inside `app/pipeline/orchestrator.py` so roleplays retain context across longer arcs.
- **Story-Safe Repetition Guard:** `app/pipeline/speech_guards.py` compares Jaccard token similarity (`>= 0.72`) across the last 4 replies while exempting long-vs-short pairs (`>= 2.2x` token ratio) so narratives are never falsely dropped.

## 2. Fixing Piper Fallback Cache Poisoning & Exposing TTS Diagnostics

Previously, when a GPU Kokoro voice fell back to CPU Piper during transient pressure, the fallback audio could be persisted under Kokoro's cache key. The fix across `app/tts/cache.py`, `app/tts/router.py`, and `app/sessions/voices_router.py` enforces three invariants:

- Namespaced `v2|{provider}|{lang}|{voice}|{speed:.2f}|{text}` cache keys.
- Explicit fallback guard: `if not chunk.fallback: cache.put(...)` prevents Piper audio from poisoning Kokoro entries.
- CORS-exposed diagnostic headers on `POST /api/voices/preview`: `X-SpeakOn-Voice`, `X-SpeakOn-Provider`, **`X-SpeakOn-Fallback`**, and `X-SpeakOn-Cache`.

On the web client (`aldeon.app/speakon`), `useVoicePreviewPlayer.ts` routes previews through one shared `AudioPlaybackQueue` with `AbortSignal` cancellation, Loading/Stop toggling, and instant fallback toast warnings.

## 3. Automated WAV Hygiene & `/api/storage/*`

SpeakOn now ships a bounded `TTSDiskCache` (**`150 MB` LRU cap**, **`30`-day TTL**, automatic legacy `v1` WAV purge), session-delete WAV cleanup, startup orphan sweeping, and the **`speakon storage`** CLI command. Five authenticated REST endpoints power the new **Storage Management** card in `/speakon/settings`:

- `GET /api/storage/summary`
- `POST /api/storage/clear-tts-cache`
- `POST /api/storage/sweep-orphans`
- `POST /api/storage/prune-audio` (`older_than_days`, default `30`, keeping transcripts/stats intact)
- `POST /api/storage/delete-old-sessions` (`older_than_days`, default `90`)

Alembic migration `0006_audio_retention_days` adds `user_settings.audio_retention_days` (default `0`).

## 4. Idempotent Alembic `0001`–`0006` & `uv run --no-sync`

All six migrations (`0001` through `0006_audio_retention_days`) were refactored to use schema-aware helpers in **`alembic_helpers.py`** (`if_not_exists=True`), so fresh installs, `init_db()`-bootstrapped databases, and stale `0004` snapshots all upgrade cleanly. `scripts/export_openapi.py` now runs with `create_app(auto_init_db=False)` so exporting the **60-path / 63-operation** OpenAPI spec never mutates `data/speakon.db`, and all Setup/Guide CLI commands specify **`uv run --no-sync`** so the optional `[ai]` extra is preserved inside `.venv`.

## 5. Studio Bento UX & Listening Blind Mode

The browser workspace now brings together the **Studio Bento** layout, **Coaching Dashboard** (`/speakon/stats` with 5-axis rubric, 12-week heatmap, and Drill Bank), **Post-Session Debrief Modal** (+ 3-takeaway AI Coach), **Listening Blind Mode** (blur/reveal transcripts in `localStorage`), and the searchable **`/speakon/guide`** playbook — backed by **69 CPU + 9 GPU pytest cases** and **44+ standalone Expo SDK 58 mobile tests**.
