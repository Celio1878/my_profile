---
title: "VideOn v0.2: 7-Language Local TTS Dubbing, Hybrid CLIP Workout Set Deck, and Computer Media Explorer"
slug: "videon-seven-language-local-dubbing-workout-set-deck-explorer"
description: "How VideOn added 7-language Kokoro-82M/Piper dubbing, hybrid qwen3.5:9b Workout Set Deck, Surgical EDL, and a sandboxed Computer Media Explorer."
date: "2026-12-31"
tags: ["Local AI", "Multilingual AI", "Video Engineering", "Neural TTS", "FFmpeg", "Open Source", "Security"]
tldr:
  - "Alembic 0005 adds first-class 7-language pipelines (en, pt-BR, es, de, zh, fr, it) with batched 25-cue Ollama translation, NotoSansCJK rendering, and isolated local TTS dubbing (Kokoro-82M + MIT Piper CPU fallback) across 3 FFmpeg mix modes."
  - "Alembic 0006 powers the Workout Set Deck: hybrid qwen3.5:9b CLIP vision + word-token 6-phase classification, Working-Set-only SET 01..N numbering, Dual-Mode Monitor, bounded 1-decoder inline video review, and a Surgical EDL 3-way Cut toolkit."
  - "Alembic 0007 introduces SavedFolder persistence and app/ingest/explorer.py: Quick Places, bounded deep computer search (max_depth=6, 200 results, 4s cap), shell=False native OS pickers, cached 320px browse thumbnails, and --lan 403 lockdown."
  - "Manifest-guided safe DELETE with 409 active-job locks, collapsible StudioCoachDrawer, and an 11-chapter bilingual /videon/guide complete the end-to-end local-first creator workflow."
lang: "en"
author: "Célio Vieira"
---

# VideOn v0.2: 7-Language Local TTS Dubbing, Hybrid CLIP Workout Set Deck, and Computer Media Explorer

Shipping a local-first AI video studio is easy to demo with a single English talking-head clip inside a hardcoded folder. It gets much harder the moment a creator records a multi-clip gym session in Portuguese, wants dubbed exports in German and Mandarin, keeps raw footage scattered across external drives, and needs to trim a botched warm-up set without waiting for a full re-render.

In commits `55db237`, `3cf59df`, `ef87428`, and `6368d91`, VideOn v0.2 solved all three real-world bottlenecks on a single RTX 3070 (`< 6.8 GB` sequential VRAM) with zero cloud uploads and zero paid APIs.

```text
app/core/languages.py (en, pt-BR, es, de, zh, fr, it)
        │
        ├──▶ Alembic 0005: Batched 25-cue Ollama translation + NotoSansCJK wrapping
        ├──▶ app/tts/: Kokoro-82M (~0.6 GB VRAM) + MIT Piper (de & 0-VRAM CPU fallback)
        ├──▶ Alembic 0006: Workout Set Deck (CLIP 6-phase) + Surgical EDL + clip-linked overlays
        └──▶ Alembic 0007: SavedFolder + explorer.py (Quick Places, bounded search, --lan 403)
```

## 1. 7-Language Pipeline & Isolated Local TTS Dubbing (`Alembic 0005`)

Every language rule—ISO-639-2 audio stream tags, filler-word tokens, CJK wrapping rules, and ASS font selection—lives centrally in `app/core/languages.py`. Rather than assuming Latin glyphs or silently falling back to English, `app/graphics/typography.py` discovers `NotoSansCJK` TTC SC/JP faces so Mandarin subtitles, karaoke highlights, overlays, and thumbnails render crisply.

### Batched Translation & Editable Cues
`POST /api/projects/{id}/translate` translates caption cues in ~25-cue chunks via host Ollama without re-running speech-to-text or vision analysis. Any cue can be edited inline via `PATCH /api/projects/{id}/cues/{cue_id}`, immediately updating both burned subtitles and downstream ADR dubbing inputs.

### Two-Engine Local Dubbing (`app/tts/`)
- **`Kokoro-82M` + `misaki[zh]`:** Handles `en`, `pt-BR`, `es`, `zh`, `fr`, and `it` inside an isolated ~0.6 GB VRAM stage behind the sequential unload barrier.
- **Standalone MIT `Piper` Binary:** Primary engine for `de` and automatic 0-VRAM CPU fallback for all 7 languages. Voices live strictly under `videon/services/data/` and are managed via `uv run videon models --check` / `--download`.
- **Cue-Synced `atempo` & 3 Mix Modes:** Each dubbed cue is time-fitted using clamped `0.85x–1.35x` `atempo` filters and exported in `replace_voice`, `voiceover_duck`, or `multi_track` (ISO-639-2 tagged AAC streams), including batch localized renders under `localized/<lang>/`. Missing voice models fail fast with actionable CLI hints rather than producing silent tracks.

## 2. Workout Set Deck & Surgical EDL (`Alembic 0006`)

Multi-clip gym recordings fail with generic speech editors because the camera keeps rolling during walks, setups, and rests. VideOn's Workout Set Deck introduces a 6-phase hybrid classifier combining `qwen3.5:9b` CLIP vision frames with 7-language word-token heuristics:

1. **Stretching**, **Warm-Up**, **Working Set**, **PR**, **Cooldown**, and auto-skipped **Setup / Rest**.
2. **Working-Set-Only Numbering:** Only active Working Sets increment `SET 01..N` overlays on phase-colored Athletic HUD cards.
3. **Skip-STT Fast Path:** Workouts can run with `skip_stt=true` (0-Whisper mode) when no spoken narration is needed.

### Bounded Inline Video Review & 3-Way Cut Toolkit
On the frontend (`TimelineWorkspaceTab.tsx`), creators inspect every set inside the **Dual-Mode Monitor** (Edited Sequence vs Source Clip Trim) or directly on Set Cards with a bounded inline video player that mounts **one active decoder at a time** to prevent browser GPU memory spikes.

`Alembic 0006` adds `TimelineClip.label` and clip-linked `OverlayElement` columns (`clip_id`, `clip_offset_ms`, `auto_number`). Every Surgical EDL action keeps overlays synchronized automatically:

- **3-Way Cut Toolkit:** `Trim` (`±0.5s`, `[ Set In` / `Set Out ]`), `Split Here`, and `Skip` / `Remove` with an `80ms` short-word neighbor merge so single-syllable filler cuts never chop clipped consonants.
- **Deck Actions:** Direct inline exercise rename, `Re-Identify (AI)`, `0.5x PR Replay` (`duplicate_clip`), `Merge Next`, separate **Stretching** vs **Warm-Up** batch `2x`/Skip toggles, and phase-preserving `/translate`.

## 3. Computer Media Explorer & Security Hardening (`Alembic 0007`)

Asking creators to hand-edit `.env` JSON arrays every time footage moves to a new folder breaks local usability. `app/ingest/explorer.py` paired with `0007_saved_folders.py` replaces friction with a safe, localhost-first media explorer:

- **Quick Places & Persistent Roots:** Browse `Videos`, `Downloads`, `Desktop`, `Home`, and mounted drives, and pin/unpin folders directly into SQLite `SavedFolder` rows (`media` / `export`).
- **Bounded Deep Search:** Search across `This Folder`, `Saved Library`, or `My Computer` with hard safety caps (`max_depth=6`, `200` results, `4s` time budget) and pruned OS/credential denylists (`/etc`, `/proc`, `/sys`, `.ssh`, `.gnupg`, `.aws`, `.kube`, `.pki`).
- **Native OS Pickers (`shell=False`):** Localhost-only `zenity` / `kdialog` / `osascript` / `tkinter` pickers auto-authorize selected parent folders without shell interpolation.
- **Lazy Pre-Scan Thumbnails:** `GET /api/media/preview-thumb` renders cached `320px` JPEGs (`semaphore=2`) under `scratch/browse_thumbs/`.
- **`--lan` Lockdown:** Optional paired LAN clients strictly receive `403` on computer-wide search, native dialogs, and folder pin/unpin endpoints.

## 4. Safe Manifest Deletion & Guided Onboarding

Old experiments should never risk deleting raw camera recordings. `DELETE /api/projects/{project_id}?delete_exports=` removes database rows, scratch proxies, and `clip_thumbs` caches—and optionally deletes only files recorded inside the project's delivery manifest across default and custom export folders, preserving unrelated files and source media behind a `409 Conflict` active-job lock.

Finally, a collapsible `StudioCoachDrawer` and the expanded **11-chapter bilingual `/videon/guide`** give creators searchable step-by-step workflows and an AI mis-detection fix playbook without leaving the Studio.
