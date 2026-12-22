---
title: "Building VideOn: Local-First AI Video Editing, Five Recipes, and < 6.8 GB Sequential RTX 3070 Mastering"
slug: "videon-local-first-ai-video-editing-rtx3070-studio"
description: "Architecture blueprint for VideOn, a 100% free Apache-2.0 local AI video editor combining read-only ingest, NumPy FFT audio sync, five edit recipes, sequential < 6.8 GB RTX 3070 VRAM barriers, and a zero-backend Browser Editing Bay."
date: "2026-12-18"
tags: ["Local AI", "Video Editing", "FastAPI", "FFmpeg", "RTX 3070", "Architecture", "Open Source"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "VideOn turns 1080p OBS recordings and camera clips into fast 1080p 60fps default masters (with optional 1440p 60fps upscaling), 9:16 Shorts, and open NLE timelines 100% locally with zero cloud fees."
  - "An explicit RTX3070VRAMStageManager serializes faster-whisper, OpenCV/RapidOCR, Ollama (keep_alive: 0 eviction), Diffusers, and NVENC behind a strict < 6.8 GB VRAM ceiling."
  - "Five domain edit recipes (gaming, code-screen, talking-head, idea-pitch, gym-workout) assemble non-destructive EDLs with undo/redo revisions and live WebSocket stage telemetry."
  - "The React Router 7 Browser Editing Bay runs strictly zero-backend over loopback (127.0.0.1:8030) with Chrome PNA headers, tab/route navigation locks during processing, and an offline .otio inspector."
---

## 1. Why Local-First Video Post-Production Needs Strict Resource Governance

Cloud video editors charge recurring subscriptions, upload gigabytes of raw `1080p` footage, and lock timelines inside proprietary formats. Yet running local AI video pipelines on a consumer **8 GB RTX 3070** GPU introduces a different engineering constraint: loading speech-to-text, computer vision, a 9B LLM director, and a video upscaler or diffusion model at the same time triggers immediate `CUDA out of memory` crashes.

**VideOn** (`videon-services`, Apache-2.0) solves both problems by pairing a **FastAPI + SQLite WAL Desktop Orchestrator (`127.0.0.1:8030`)** with a **zero-backend DaVinci-style Browser Editing Bay (`aldeon.app/videon/studio`)**. Raw footage inside allowlisted `VIDEON_MEDIA_ROOTS` is scanned strictly read-only—never duplicated or mutated—while all GPU workloads execute inside sequential VRAM stage barriers.

---

## 2. Read-Only Ingest, Rotation Metadata & Pure-NumPy FFT Sync

Every project begins with non-destructive media indexing (`POST /api/projects/{id}/scan`):

- **Stream & Rotation Probing:** `ffprobe` extracts video dimensions, `avg_frame_rate`, rotation side-data (so vertical phone footage maps cleanly to portrait `1080x1920`), and multi-track OBS audio streams (`mic`, `game`, `desktop`, `bgm`).
- **720p Scrub Proxies & RMS Waveforms:** An LRU quota-capped scratch cache (`VIDEON_SCRATCH_MAX_GB`) generates fast `720p` H.264 scrub proxies and 200-bucket NumPy RMS waveform peaks streamed via HTTP `206 Range` requests.
- **Sub-Frame Multi-Source Audio Sync:** Instead of loading heavy C++ alignment suites, VideOn extracts `16 kHz` mono PCM WAV tracks and runs normalized NumPy FFT cross-correlation (`compute_audio_lag_ms`), aligning multi-camera or OBS + mic recordings to `< 10 ms` accuracy.

---

## 3. Sequential RTX 3070 VRAM Stage Barrier (`< 6.8 GB`)

All GPU-bound stages in `POST /api/projects/{id}/direct` and `/export` run through `RTX3070VRAMStageManager`, backed by an `asyncio.Lock` and explicit unload hooks:

```python
async with vram.stage("stt_bilingual", estimated_vram_gb=1.6, unload_cb=stt_provider.unload):
    stt_res = await stt_provider.transcribe(primary_asset.source_path)

async with vram.stage("vision_roi", estimated_vram_gb=1.1, unload_cb=vision_analyzer.unload):
    vision_res = await vision_analyzer.analyze(primary_asset.source_path, archetype=archetype_val)

async with vram.stage("ollama_director", estimated_vram_gb=5.8, unload_cb=llm_provider.unload):
    plan = await llm_provider.plan_edit(...)
```

Between stages, `keep_alive: 0` evicts Ollama weights from VRAM and `torch.cuda.empty_cache()` clears fragmented allocations. When optional `[ai]` extras aren't installed, zero-extra FFmpeg `silencedetect` and `scdet` filters keep the quickstart workflow 100% functional out of the box.

---

## 4. Five Purpose-Built Edit Recipes & `1080p60` Default

Rather than a generic silence cutter, VideOn tailors EDL assembly (`build_archetype_rough_cut`), color `.cube` LUTs, audio mastering, and `9:16` Shorts framing to five creator workflows:

1. **`gaming`:** Audio-energy + motion peaks, OBS multi-track sidechain ducking under mic commentary, and `9:16` split-screen Shorts.
2. **`code-screen`:** `RapidOCR` + frame-diff ROI auto-zoom, dynamic PiP corner avoidance, syntax-highlighted code cards, and text-safe `Spline + cas` sharpening (bypassing Real-ESRGAN so monospace IDE fonts stay razor sharp).
3. **`talking-head`:** `Silero VAD` + `faster-whisper` silence and filler jump-cuts, punch-in emphasis zooms, and `warm_talking_head` color grading.
4. **`idea-pitch`:** Hook -> problem -> insight -> takeaway rough-cut pacing with native SVG/PNG concept overlay cards.
5. **`gym-workout`:** Sustained active-set motion detection (with FFmpeg rawvideo grayscale fallback), automatic walk-in and rest-gap trimming, multi-clip sequential assembly, `-12 dB` gym SFX bed + looped optional BGM mix, `gym_grit` LUT, and motion-centroid `9:16` Shorts.

Outputs default to **`1080p 60fps`** for fast native rendering without AI super-resolution overhead, with optional **`1440p 60fps`** mastering for higher YouTube VP9/AV1 bitrate tiers.

---

## 5. Browser Studio UX: Live Telemetry & Route Safety

Long-running local AI encodes can take tens of seconds or minutes. VideOn enforces resilient UX across the React Router 7 Editing Bay:

- **Pre-Stage WebSocket Telemetry:** `DurableJobQueue.start_stage()` broadcasts live stage transitions (`starting -> stt_bilingual -> vision_roi -> ollama_director -> rough_cut`) over `/ws/jobs` before each stage starts, powering a global `ProcessingProgressBanner` with elapsed timer, VRAM indicator, and live cancellation.
- **Tab & Route Locks:** Switching Editing Bay tabs is disabled while a job runs, and both React Router `useBlocker` and `beforeunload` prevent accidental navigation that would orphan live progress updates.
- **Capability Handshake:** `/health/ready` advertises `supported_archetypes`, `supported_luts`, and `default_resolution` so the Studio warns immediately if a user's browser connects to an outdated local server build.

---

*Explore VideOn live at [aldeon.app/videon](https://aldeon.app/videon) or inspect the Apache-2.0 source at [github.com/Celio1878/videon-services](https://github.com/Celio1878/videon-services).*

*Follow-up (VideOn v0.2): Read about the real browser NLE engine, `.MOV` HDR ingestion, and 7-platform Social Thumbnail Studio in [VideOn v0.2: Browser NLE Engine & Social Thumbnail Studio](/blog/videon-browser-nle-mov-hdr-social-thumbnail-studio), and the 8 declarative Edit Recipes in [Scaling VideOn to 8 Declarative AI Edit Recipes](/blog/videon-eight-declarative-recipes-react-music-maintenance).*
