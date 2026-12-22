---
title: "VideOn v0.2: Browser NLE Engine, Native .MOV HDR Ingestion, Multimodal Vision, and the 7-Platform Social Thumbnail Studio"
slug: "videon-browser-nle-mov-hdr-social-thumbnail-studio"
description: "Inside VideOn v0.2: real NLE EDL editing, native QuickTime .MOV HDR-to-SDR tonemapping, qwen3.5:9b CLIP vision, libvidstab finishing, and a 7-platform Thumbnail Studio."
date: "2026-12-22"
tags: ["Local AI", "Video Editing", "Architecture", "FFmpeg", "Computer Vision", "Open Source", "Security"]
tldr:
  - "VideOn v0.2 turns the browser timeline into a real non-destructive NLE with clip split, trim, reorder, speed, transitions, overlays, and Shorts CRUD backed by Alembic 0003."
  - "Native QuickTime .MOV ingestion adds HDR-to-SDR tonemapping, VFR-to-CFR normalization, OpenCV Display Matrix auto-rotation, and fast segmented multi-clip concatenation."
  - "Multimodal qwen3.5:9b CLIP vision, faster-whisper large-v3-turbo, and 0-VRAM FFmpeg finishing (afftdn, adeclick, xfade, 2-pass libvidstab) run locally on an RTX 3070."
  - "A 7-platform, 8-style Social Thumbnail Studio adds Smart Keyframe picking and <2 MB exports alongside 409 active-job guarded delete endpoints."
lang: "en"
author: "Célio Vieira"
---

# VideOn v0.2: Browser NLE Engine, Native .MOV HDR Ingestion, Multimodal Vision, and the 7-Platform Social Thumbnail Studio

Shipping an initial AI video pipeline is easy compared to making it behave like a real editing bay on real camera footage. As soon as iPhone QuickTime `.MOV` recordings, multi-clip gym sets, HDR color transfers, and hands-on timeline tweaks hit VideOn v0.1, rough-cut automation stopped being enough. Creators needed direct clip manipulation, reliable phone-video geometry, multimodal frame awareness, and multi-platform thumbnails—all running locally under Apache-2.0 with zero cloud uploads.

VideOn v0.2 (`videon/services` commit `1d90b86` + `aldeon/app` commit `1916077`) upgrades four core pillars without adding a single backend dependency to `aldeon/app`.

```text
Allowlisted Media (.mp4/.mkv/.mov HDR/VFR)
        │
        ▼
[1] ffprobe + Display Matrix Rotation + Alembic 0002 Metadata
        │
        ▼
[2] faster-whisper large-v3-turbo + OpenCV YuNet/HSV Shot Cuts
        │
        ▼
[3] Multimodal qwen3.5:9b (CLIP images -> AI Director & Thumbnails)
        │
        ▼
[4] Real NLE EDL Engine (Alembic 0003: speed, crossfade, fadeblack)
        │
        ├──▶ 0-VRAM Finishing (afftdn/adeclick, 2-pass libvidstab, xfade)
        └──▶ 7-Platform × 8-Style Social Thumbnail Studio (Smart Keyframe)
```

## 1. Real Browser NLE EDL Engine

Early rough-cut editors often pretend to be non-linear by toggling transcript words while leaving the underlying clip list rigid. In v0.2, we promoted the SQLite WAL timeline into a real non-destructive EDL engine via Alembic migration `0003_clip_speed_and_transitions.py` (paired with idempotent `init_db` column syncing for existing local databases).

`TimelineClip` now persists per-clip `speed` and `transition_type` (`cut`, `crossfade`, or `fadeblack`), and the edit endpoint supports full structural actions:

- **True Transcript Rebuilds:** `toggle_cut` and `restore_words` recompute clean contiguous EDL ranges rather than mutating cosmetic flags.
- **Clip Operations:** Split at playhead (`S`), trim in/out points, reorder clips, toggle mute/skip, delete clips, adjust playback speed, switch transitions, and tweak punch-in zoom.
- **Overlays & Shorts CRUD:** Create, update, and remove custom lower-third/card overlays and `9:16` vertical Shorts candidates directly from the browser Studio, with full immutable `TimelineRevision` undo/redo.

## 2. Native QuickTime `.MOV` HDR & VFR Ingestion

Phone and mirrorless `.MOV` files expose three failure modes that break naive FFmpeg wrappers: 10-bit HLG/PQ HDR transfers that wash out into flat grey, variable frame rates (VFR) that drift audio over long recordings, and rotated **Display Matrix** metadata that OpenCV ignores.

Migration `0002_media_asset_mov_metadata.py` extends `MediaAsset` with `video_codec`, `pix_fmt`, `color_transfer`, `rotation_deg`, `is_hdr`, and `is_vfr`. During ingest and rendering:

1. **OpenCV Display Matrix Auto-Rotation:** Probed rotation degrees rotate sampled frames before YuNet face detection, motion-centroid tracking, and thumbnail keyframe scoring so portrait clips are never evaluated sideways.
2. **Stream Hygiene & Normalization:** The compiler strips non-media data/subtitle streams (`-dn -sn`), applies HDR-to-SDR tonemapping when `is_hdr` is detected, and normalizes VFR clips to constant frame rate (CFR) before concatenating.
3. **Fast Segmented Multi-Clip Concat:** Multi-clip projects seek each clip with fast `-ss` / `-to` segmented extraction before concatenation, bounded by explicit subprocess timeout kills so a malformed container cannot hang the worker queue.

## 3. Multimodal Vision & 0-VRAM Finishing

All GPU workloads stay serialized inside `RTX3070VRAMStageManager` (`< 6.8 GB` peak on an 8 GB RTX 3070). v0.2 upgrades both perception and finishing:

- **Multimodal `qwen3.5:9b` CLIP Vision:** Sampled representative `images` are passed directly into Ollama during AI Director planning and thumbnail hook generation, grounding edit decisions and cover copy in what actually appears on screen.
- **Configurable `faster-whisper` `large-v3-turbo`:** Default speech-to-text upgrades to `large-v3-turbo` (with automatic `small` fallback and multi-clip STT isolation) paired with OpenCV YuNet face detection and HSV histogram shot-boundary cuts.
- **Honest 0-VRAM FFmpeg Finishing:** When heavy optional `[ai]` Python packages are not installed, VideOn stays fully productive with pure-FFmpeg finishing: `afftdn` + `adeclick` noise cleanup, `afade` intro/outro ramps, `xfade` / `acrossfade` transitions, `bgm_volume_db` mixing, and **2-pass `libvidstab`** camera stabilization.
- **Hardware Diagnostics & Codec Choice:** `/health/ready` now reports `nvenc_detail` and `has_vidstab` capabilities accurately, and the Deliver bay exposes an H.264 / HEVC selector alongside CPU `veryfast` / `fast` presets.

## 4. Dynamic 7-Platform Social Thumbnail Studio

Static single-frame snapshots rarely survive real creator publishing. `app/extras/thumbnails.py` replaces the basic cover generator with a full **Dynamic Social Thumbnail Studio** supporting:

- **7 Target Platforms:** `youtube` (`1280x720`), `shorts_reels` (`1080x1920`), `linkedin_feed`, `social_square`, `instagram_portrait`, `twitch_vod`, and `x_twitter`.
- **8 Visual Styles:** `youtube_bold_impact`, `linkedin_editorial`, `twitch_neon_hud`, `x_minimal_punch`, `split_screen_collage`, `magazine_cover`, `dark_duotone_tech`, and `clean_photo_first`.
- **Smart Keyframe Picker:** Scores candidate frames using sharpness (Laplacian variance) and exposure balance, applies automatic photo grading, and lets creators choose any frame visually in the Deliver tab.
- **Publishing-Safe Exports:** Outputs PNG, JPG (auto-compressed `< 2 MB` for YouTube limits), or WebP, plus one-click **Social Pack** batch generation with an inline gallery.

## 5. Security & Reliability Guardrails

Adding full editing and thumbnail iteration also required safe cleanup. v0.2 adds `DELETE /api/projects/{id}?delete_exports=`, `DELETE /api/projects/{id}/assets/{asset_id}`, and `DELETE /api/projects/{id}/thumbnails/{name}` with two non-negotiable protections:

- **`409 Conflict` Active-Job Guard:** Projects or assets referenced by a queued or running job cannot be deleted mid-render.
- **Read-Only Source Guarantee:** Removing a project or asset deletes SQLite rows, scratch proxies, and optionally generated exports inside allowlisted export roots—original recordings inside `VIDEON_MEDIA_ROOTS` are never mutated or unlinked.

Every upgrade landed behind `56/56` backend pytest checks, `36/36` web unit tests, `248` SSR renders, and live validation on real QuickTime `.MOV` footage (`21.7s` finishing render with `vidstab=True`).

---

*Follow-up: Read how VideOn expanded to 8 declarative Edit Recipes in [Scaling VideOn to 8 Declarative AI Edit Recipes](/blog/videon-eight-declarative-recipes-react-music-maintenance).*
