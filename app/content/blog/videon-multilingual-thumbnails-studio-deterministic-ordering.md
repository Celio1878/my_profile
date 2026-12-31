---
title: "VideOn v0.2: Dedicated 7-Language Thumbnails Studio Bay & Deterministic Multi-Video Ordering"
slug: "videon-multilingual-thumbnails-studio-deterministic-ordering"
description: "Inside VideOn's 7th Studio bay for multilingual thumbnails (250ms WebP preview, English-leak repair) and Alembic 0008 natural clip ordering."
date: "2026-12-31"
tags: ["Local AI", "Multilingual AI", "Video Engineering", "Architecture", "Open Source", "Reliability", "Testing"]
tldr:
  - "Social Thumbnails graduated to a dedicated 7th Studio bay (Thumbnails / Capas), slimming ExportDrawerTab by 410 LOC into 11 cohesive <= 100 LOC React components and 4 focused hooks."
  - "Modular app/extras/thumbnail/ renderers and app/llm/thumbnail_*.py eliminate silent auto->en fallbacks, adding language-anchored Ollama copy ideas with English-leak auto-repair, anti-text Diffusers backdrops, 250ms WebP live previews, and set-primary export preservation."
  - "Alembic 0008_media_and_clip_ordering.py introduces natural filename sorting (1, 2, 10), recorded_at_ms, PATCH /api/projects/{id}/assets/reorder, atomic reorder_clips/sort_clips, and revision-safe clip_id_map selection remapping."
  - "Deterministic clip order propagates end-to-end across Drag-and-Drop queues, ClipOrderToolbar, subtitle remaps, and OpenTimelineIO (.otio), FCPXML, and Kdenlive (.mlt) exports (99/99 pytest cases)."
lang: "en"
author: "Célio Vieira"
---

# VideOn v0.2: Dedicated 7-Language Thumbnails Studio Bay & Deterministic Multi-Video Ordering

When creators moved from single-clip edits to real 10-clip shoots and 7-language publishing, two subtle UX defects surfaced immediately: buried thumbnail controls inside the Deliver tab felt cramped and drifted into English copy, and lexicographic or timestamp-only sorting shuffled files named `clip_1.mp4`, `clip_2.mp4`, and `clip_10.mp4` between ingest, timeline revisions, and NLE export.

Commits `675cc25` / `c10deeb` (Thumbnails Studio bay) and `f2bb33c` / `8d208ed` (Alembic `0008` ordering) fixed both at the architectural root.

```text
7-Bay Studio: [1. Media] → [2. Timeline] → [3. Shorts] → [4. PostProd] → [5. Thumbnails] → [6. Deliver] → [7. .otio]
                                │                                              │
             Alembic 0008: order_index + recorded_at_ms       250ms WebP preview + English-leak repair
             PATCH /assets/reorder + clip_id_map              set-primary preserved across POST /export
```

## 1. Promoting Thumbnails to a Dedicated 7th Studio Bay

Packing multilingual copywriting, frame picking, AI backdrop generation, style swatches, and gallery management inside Deliver & Export pushed `ExportDrawerTab.tsx` past maintainability limits. We extracted the entire experience into **Bay 5 — Thumbnails Studio (`Thumbnails / Capas`)**, shrinking `ExportDrawerTab` by **`-410 LOC`** into cohesive `<= 100` LOC components and 4 specialized hooks:

- `useThumbnailStudioState`: tracks active language, style, theme, layout controls, and gallery filters.
- `useThumbnailPreview`: drives stateless **250ms debounced WebP live previews** (`POST /api/projects/{id}/thumbnail/preview`) rendered with `object-contain` and toggleable safe-zone overlays.
- `useThumbnailCopyActions`: decouples AI copy ideas and batch translation overrides from image rendering.
- `useThumbnailRenderActions`: manages single/Social Pack renders, reusable backdrop creation, and `set-primary` pinning.

## 2. Fixing Multilingual Copy & Diffusers Backdrops (`app/extras/thumbnail/`)

Earlier builds had two quiet failure modes: `auto` language silently fell back to `en`, and local LLM hooks frequently mixed English power words into Portuguese, German, or Mandarin titles.

- **Modular Renderers:** The monolithic thumbnail module was split into `app/extras/thumbnail/` (`style_*.py` for all 8 styles, `text_fit.py`, `text_wrap.py`, `localization*.py`, `keyframes.py`, `backdrops.py`, `compositor.py`) with zero hardcoded English chrome.
- **Language-Anchored Copy & Auto-Repair:** `app/llm/thumbnail_anchors.py` and `thumbnail_copy.py` inject strict target-language anchors into `POST /api/projects/{id}/thumbnail/ideas` and run an automated English-leak detector that repairs leaked phrases before returning suggestions.
- **Anti-Text Backdrop Sanitization:** `POST /api/projects/{id}/thumbnail/backdrop` strips typography instructions from Diffusers prompts so reusable AI backgrounds never hallucinate garbled letters behind crisp Pillow/CJK typography.
- **Non-Clobbering Exports & `set-primary`:** Per-language filenames prevent overwriting localized covers, and `POST /api/projects/{id}/thumbnails/{filename}/set-primary` pins a custom cover so subsequent `POST /export` runs preserve it intact.

## 3. Deterministic Multi-Video Ordering (`Alembic 0008`)

Reliable multi-clip assembly requires every layer—explorer, ingest, timeline revisions, subtitle remaps, and NLE exporters—to agree on one canonical order.

Migration `0008_media_and_clip_ordering.py` adds `MediaAsset.order_index`, `MediaAsset.recorded_at_ms`, and `TimelineClip.order_index` with additive `init_db` backfill. Pure sorting helpers live in `app/core/ordering.py` and `app/timeline/ordering.py`:

- **Natural Filename Sort by Default:** Clips sort human-naturally (`clip_1`, `clip_2`, `clip_10`) with explicit `oldest` / `newest` toggles via `recorded_at_ms`.
- **Persisted Reordering API:** `PATCH /api/projects/{id}/assets/reorder` saves explicit drag-and-drop `asset_ids[]` or `sort_by` choices behind the `409` active-job lock.
- **Atomic Timeline Actions & `clip_id_map`:** `POST /api/projects/{id}/timeline/edit` adds atomic `reorder_clips` and `sort_clips` (`asset_order`, `source_name`, `recorded_at`). Because edits clone immutable `TimelineRevision` snapshots, the API now returns `clip_id_map` and `selected_clip_id` so the browser never loses the user's active clip selection.
- **Ordered UI & Exports:** The frontend introduces `SelectedQueueList` / `AssetPoolList` drag-and-drop, `ClipOrderToolbar`, and `#N` + filename badges on Set Cards and V1 pills. Ordered clip lists flow directly into subtitle remaps and `.otio`, `.fcpxml`, and `.mlt` exports—verified across **99/99 pytest cases**.
