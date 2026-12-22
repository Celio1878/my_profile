---
title: "Hardening Local FFmpeg Delivery Pipelines: Spline Scaling, Overlay Deadlocks, Remapped Captions, and Open NLE Export"
slug: "hardening-local-ffmpeg-deliver-pipelines-open-nle-ai-thumbnails"
description: "Production debugging lessons from building VideOn's FFmpeg Deliver compiler: replacing invalid spline36 flags, fixing -loop 1 overlay deadlocks, remapping burned .ass subtitles across EDL cuts, custom save folders, and local AI thumbnails."
date: "2026-12-18"
tags: ["FFmpeg", "Video Engineering", "DaVinci Resolve", "OpenTimelineIO", "Local AI", "Testing"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "FFmpeg's libswscale rejects flags=spline36 with exit code 234—use spline for razor-sharp code text or lanczos for general footage, and verify filtergraphs against a real FFmpeg binary in CI."
  - "Passing -loop 1 -i overlay.png with overlay=...:shortest=1 deadlocks indefinitely when a trimmed clip yields zero frames; single-frame input with overlay=0:0:eof_action=repeat eliminates the hang."
  - "Burned .ass captions and .srt/.vtt tracks must be remapped across EDL cuts and shifted by -start_ms for -ss trimmed 9:16 Shorts."
  - "Allowlisted custom export directories require non-destructive manifest generation so existing user files are never deleted or hashed into project manifests."
---

## 1. Why Mocked FFmpeg Tests Hide Real Filtergraph Failures

Unit tests that assert CLI strings (`"scale=1920:1080:flags=spline36" in cmd`) give false confidence when `libswscale`, `libass`, or `concat` behave differently in a real FFmpeg binary. Hardening **VideOn's** Deliver pipeline surfaced four subtle FFmpeg failure modes that only real subprocess media tests (`@pytest.mark.media`) catch reliably.

---

## 2. Four Real FFmpeg Pitfalls and Their Verified Fixes

### Pitfall A: `sws_flags` `"spline36"` Exit 234
Running `code-screen` renders against FFmpeg failed immediately with:

```text
ffmpeg exited with 234: [swscaler] Undefined constant or missing '(' in 'spline36'
Unable to parse "sws_flags" option value "spline36"
```

Unlike VapourSynth or mpv, FFmpeg's `libswscale` accepts `spline` (natural bicubic spline) and `lanczos`, **not** `spline36`. Switching `code-screen` to `flags=spline` keeps crisp IDE typography without ringing while passing every FFmpeg build cleanly.

### Pitfall B: `-loop 1` + `overlay=...:shortest=1` Deadlock
Overlay cards (`SET 01`, code cards, concept cards) originally fed PNGs with `-loop 1 -i overlay.png` and `overlay=0:0:shortest=1:enable='between(t,s,e)'`. Whenever an EDL clip trimmed near EOF produced 0 frames (such as a short source paired with a later timestamp), the infinite `-loop 1` image stream stalled `overlay` forever.

Replacing it with a single-frame PNG input (no `-loop 1`) and `eof_action=repeat`:

```text
[v_graded][1:v]overlay=0:0:eof_action=repeat:enable='between(t,0.50,3.50)'[v_ov_1]
```

completely eliminates the deadlock and avoids redundant 25 fps PNG decoding. Pairing this with `>= 350 ms` clip clamping inside `director.py` guarantees valid non-empty EDL segments on short clips.

### Pitfall C: Unshifted Subtitles & `1080p60` Safe Zones
Two subtitle bugs compound when switching from `1440p` to `1080p60` defaults and EDL cuts:

1. Checking `width >= 2560` placed `1920x1080` masters into the `9:16` Shorts safe-zone branch (`margin_v=280`), lifting captions 26% up the screen. Branching strictly on `height > width` scales `1080p60` cleanly to `font_size=57, margin_v=82`.
2. Cutting silences or trimming a Short with `-ss` resets output PTS to `0.0s`, while raw `.ass` cues still hold uncut timestamps. Pure helpers `remap_cues_to_clips()` and `slice_cues_for_window()` remap both `.srt`/`.vtt`/`.ass` and per-Short word-level karaoke `.ass` files to exact post-cut timecodes.

### Pitfall D: Multi-Track OBS Audio Inside EDL Graphs
OBS MKV recordings carry separate `mic` (`[0:a:0]`) and `game` (`[0:a:1]`) tracks, often with different sample rates. Applying `sidechaincompress` inside **each** EDL segment (after normalizing both streams with `aformat=sample_rates=48000:channel_layouts=stereo`) and synthesizing `anullsrc` for any silent B-roll clip ensures seamless `concat` + EBU R128 `-14 LUFS` mastering.

---

## 3. Non-Destructive Custom Save Folders & Open NLE Exports

Creators want control over where finished masters land—whether in a default `exports/<project_id>` workspace or directly inside an organized YouTube series folder. Supporting `output_dir` safely requires three invariants:

- **Allowlist Enforcement:** Candidate save folders are canonicalized (`resolve()`), checked against `..` traversal, and confined to `VIDEON_EXPORT_DIR`, `VIDEON_EXPORT_ROOTS`, or `VIDEON_MEDIA_ROOTS`.
- **Non-Destructive Custom Directories:** Default per-project folders prune stale artifacts on re-render, whereas custom folders snapshot pre-existing filenames *before* export and exclude them via `ignore_relpaths` in `write_delivery_manifest()`—never deleting or hashing unrelated files.
- **Open NLE Compatibility:** Every export optionally writes OpenTimelineIO (`project.otio`), DaVinci Resolve Free (`project.fcpxml` with `hasVideo="0"` on audio-only BGM assets and Linux `DNxHR HQ + PCM16` mezzanine transcodes), and Kdenlive (`project.mlt`) matching `1080p60` or `1440p60`.

---

## 4. Hybrid Local AI Thumbnail Studio (`1280x720`)

Finally, VideOn pairs local **Ollama** hook/prompt synthesis (`plan_thumbnail`) with three Apache-2.0 backends behind the RTX 3070 VRAM stage lock:

1. **`video_frame` (0 GB VRAM):** Extracts a real frame at any scrubbed percentage from the rendered master or source clip and composites bold TrueType typography + themed scrims.
2. **`sana_sprint` (~3.5 GB VRAM):** Apache-2.0 `Sana_Sprint_0.6B` 2-step diffusion with `enable_model_cpu_offload()`.
3. **`flux_schnell_nf4` (~6.2 GB VRAM):** Apache-2.0 4-bit NF4 `FLUX.1-schnell` 4-step generation after Ollama `keep_alive: 0` eviction.

When optional diffusion packages aren't installed, the backend falls back seamlessly to `video_frame` with a structured `fallback_reason` so Deliver always ships a crisp `1280x720` `thumb_primary.png`.

---

*Verified end-to-end with 43 pytest cases including a 6-case real-FFmpeg 5-archetype Deliver matrix. Read more at [aldeon.app/videon/guide](https://aldeon.app/videon/guide).*

*Follow-up (VideOn v0.2): Continue with [VideOn v0.2: Browser NLE Engine & Social Thumbnail Studio](/blog/videon-browser-nle-mov-hdr-social-thumbnail-studio) and [Scaling VideOn to 8 Declarative AI Edit Recipes](/blog/videon-eight-declarative-recipes-react-music-maintenance).*
