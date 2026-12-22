---
title: "Scaling VideOn to 8 Declarative AI Edit Recipes: React PiP, Full-Spectrum Music Mastering, and 4x Bench Timelapses"
slug: "videon-eight-declarative-recipes-react-music-maintenance"
description: "How VideOn expanded from 5 to 8 declarative recipes with RECIPE_REGISTRY, Alembic 0004 multi-clip isolation, full-spectrum music mastering, and 4x bench timelapses."
date: "2026-12-22"
tags: ["Local AI", "Video Engineering", "Architecture", "Audio Engineering", "FFmpeg", "Open Source", "Reliability"]
tldr:
  - "A centralized RECIPE_REGISTRY in app/recipes/registry.py serves GET /api/recipes so defaults, LUTs, audio chains, and OpenAPI TypeScript types never drift."
  - "Alembic 0004 adds CutDecision.media_asset_id with FK nullify on delete, isolating multi-clip STT and cut restoration inside multi-camera projects."
  - "Three new recipes ship bespoke pipelines: React (dual-cam PiP + sidechain ducking), Music (30 Hz HPF, zero afftdn, stage_warm LUT), and Maintenance (2x-4x chained atempo timelapses + bench_crisp LUT)."
  - "Cross-pipeline fixes align speed-synced subtitles, universal BGM ducking, Shorts HDR/HEVC parity, and .otio/.fcpxml/.mlt speed metadata across 64/64 backend tests."
lang: "en"
author: "Célio Vieira"
---

# Scaling VideOn to 8 Declarative AI Edit Recipes: React PiP, Full-Spectrum Music Mastering, and 4x Bench Timelapses

Every creator format breaks generic editing defaults in a different way. Voice-denoise filters that make a coding tutorial crisp will hollow out an acoustic guitar take. Silence trimmers that tighten a vlog will chop off a dramatic pause inside a song. And leaving a twenty-minute soldering or PC-maintenance repair at 1x speed ruins retention unless silent workbench stretches accelerate smoothly while spoken explanations stay natural.

When VideOn grew from 5 to 8 Edit Recipes (`videon/services` commit `e6c3f98` + `aldeon/app` commit `d6d230a`), we eliminated ad-hoc branching across the backend, OpenAPI schema, and browser Studio by introducing a single declarative registry and three domain-tuned media pipelines.

```text
app/recipes/registry.py (RECIPE_REGISTRY)
        │
        ├──▶ GET /api/recipes ──▶ openapi.json ──▶ schema.d.ts (Studio UI)
        ├──▶ build_default_postprod_dict(recipe_id)
        │        ├── react       ──▶ react_pop   (PiP + sidechain ducking)
        │        ├── music       ──▶ stage_warm  (30 Hz HPF, zero afftdn)
        │        └── maintenance ──▶ bench_crisp (1x speech + 2x-4x atempo)
        └──▶ Alembic 0004: CutDecision.media_asset_id (multi-clip isolation)
```

## 1. Centralized `RECIPE_REGISTRY` & OpenAPI Parity

Before v0.2, adding a recipe meant touching director heuristics, post-production defaults, LUT selectors, thumbnail themes, and locale files independently. `app/recipes/registry.py` consolidates every recipe into typed `RecipeSpec` entries inside `RECIPE_REGISTRY` covering all 8 formats: `gaming`, `code-screen`, `talking-head`, `idea-pitch`, `gym-workout`, `react`, `music`, and `maintenance`.

- **Single Source of Truth:** `build_default_postprod_dict()` derives audio mastering flags, target LUFS, denoise policy, default `.cube` LUT, thumbnail theme, and default FFmpeg scaling strategy directly from the registry.
- **Typed Discovery:** `GET /api/recipes` exposes the canonical catalog to the browser Studio so recipe selectors, LUT defaults, and auto-synced thumbnail themes stay aligned through `openapi.json` and `schema.d.ts`.

## 2. Multi-Clip Isolation with Alembic `0004`

Multi-camera React shoots and multi-clip Maintenance repairs quickly exposed a subtle relational bug: storing transcript cuts without a foreign key to the source asset caused overlapping timestamps across clips to interfere during cut restoration.

Migration `0004_cut_decision_media_asset.py` adds `CutDecision.media_asset_id` referencing `MediaAsset.id` with safe FK nullify on asset deletion. Each clip now isolates its own speech-to-text segments, silence intervals, and cut toggles—preventing cross-clip regressions while keeping safe project cleanup intact.

## 3. Three New Recipes & Bespoke LUTs (`app/color/grading.py`)

### `react` — Dual-Cam PiP & Split-Screen Reactions (`react_pop` LUT)
Supports both single-file OBS captures and paired multi-source `screen` + `webcam` recordings. The Studio's new per-file **media role picker** (`main`, `screen`, `webcam`, `mic`, `bgm`) maps tracks explicitly. `react` applies commentary sidechain ducking over the reacted media, generates `9:16` split-screen Shorts (content top, facecam bottom), and grades with the vibrant `react_pop` `.cube` LUT.

### `music` — Full-Spectrum Acoustic & Stage Mastering (`stage_warm` LUT)
Standard speech processors (`afftdn`, aggressive high-pass filters, and silence choppers) destroy live music. The `music` recipe routes audio through `build_music_master_filter`:

- **30 Hz High-Pass Filter** to remove sub-audible rumble while preserving kick drums, bass, and guitar fundamentals.
- **Zero `afftdn` / `denoise_enabled=False`** so sustained harmonics, cymbal decay, and room tone stay intact.
- **Transparent `alimiter`** preserving musical dynamics without pumping.
- **Musical Rest Preservation:** Trims only dead lead-in and lead-out silence, never cutting intentional pauses mid-song, paired with the warm `stage_warm` LUT.

### `maintenance` — Hybrid 1x Speech & 2x–4x Bench Timelapses (`bench_crisp` LUT)
Repair, hardware, and workbench videos alternate between talking directly to the camera and long stretches of focused manual work. `maintenance` keeps spoken instructions at `1x`, automatically detects silent hands-on intervals, and accelerates them smoothly to `2x–4x` using `build_atempo_filter` (chaining FFmpeg `atempo` stages safely because single `atempo` filters cap at `2.0x`):

```python
# Conceptual chaining inside build_atempo_filter(speed)
# 4.0x -> "atempo=2.0,atempo=2.0"
# 3.0x -> "atempo=2.0,atempo=1.5"
```

Visual output pairs `STEP 01 / STEP 02` lower-thirds, text-safe `spline` sharpness for reading PCB markings and screws, workbench fan/hum filtering, and the crisp `bench_crisp` LUT.

## 4. Cross-Pipeline Invariants & Browser Studio Polish

Adding variable-speed timelapses and multi-role tracks forced several important invariants to become universal across the compiler and exporters:

1. **Speed-Synced Subtitles (`remap_cues_to_clips`):** Burned-in `.ass` and exported `.srt`/`.vtt` cues scale accurately across `0.5x–4x` clip speeds so captions never drift after a timelapse segment.
2. **Universal BGM Ducking (`build_bgm_mix_chains`):** Sidechain ducking applies cleanly across all recipes that opt into background music, keeping narration intelligible.
3. **Shorts HDR/HEVC Parity & Open NLE Speed Metadata:** Vertical `9:16` Shorts inherit the same HDR-to-SDR tonemapping and HEVC options as long-form masters, and `.otio`, `.fcpxml`, and `.mlt` exports preserve clip speed metadata for DaVinci Resolve Free and Kdenlive handoff.
4. **Browser Studio Upgrades:** Recursive `/api/media/browse` displays nested relative paths alongside the per-file role picker, `3x`/`4x` speed selector, and auto-synced thumbnail theme.

All changes were verified end-to-end with `64/64` pytest cases, `ruff` + `mypy` clean, `openapi.json` synced, `36/36` web tests, `248` SSR renders, and `44.8 KB gz` CSS under the strict `45.0 KB` portal budget.

---

*Related reading: Pair this recipe architecture with the v0.2 NLE and Social Thumbnail Studio deep dive in [VideOn v0.2: Browser NLE Engine & Social Thumbnail Studio](/blog/videon-browser-nle-mov-hdr-social-thumbnail-studio).*
