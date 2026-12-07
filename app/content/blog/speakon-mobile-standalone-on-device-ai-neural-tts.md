---
title: "SpeakOn Mobile: Standalone On-Device llama.rn, whisper.rn & Sherpa-ONNX Neural TTS"
slug: "speakon-mobile-standalone-on-device-ai-neural-tts"
description: "How SpeakOn Mobile pivoted to 100% standalone on-device voice AI on Expo SDK 58 with SHA-256 GGUF/Whisper tiers, Sherpa-ONNX Kokoro-82M & Piper neural voice packs, and adaptive Silero VAD."
date: "2026-12-07"
tags: ["React Native", "Local AI", "llama.rn", "Whisper", "Neural TTS", "Offline-First", "Architecture", "Security"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Zero-Server Standalone Pivot: Eliminated desktop LAN/QR pairing, OAuth, and camera permissions on Expo SDK 58 (react-native 0.88.1), storing sessions, 22 roleplays, and FSRS cards locally in expo-sqlite WAL."
  - "3-Tier SHA-256 Verified Model Catalog: Lite (~500.1 MiB), Balanced (~1.10 GiB), and Pro (~1.89 GiB) Apache-2.0/MIT GGUF + Whisper bundles with streaming SHA-256 verification and atomic .part promotion."
  - "On-Device Neural TTS & Voice Packs: Integrated react-native-sherpa-onnx@^0.4.4 with 8 SHA-256-pinned packs (Kokoro-82M Studio + 7 Piper VITS packs), 2-stage sentence pre-synthesis, and Enhanced OS fallback."
  - "Adaptive VAD & Speech Guards: Silero VAD hysteresis (0.50/0.38) with quick/natural/patient presets, 3s post-TTS self-echo suppression, Whisper hallucination filtering, and 44 passing unit tests."
---

## Why We Pivoted SpeakOn Mobile to 100% Standalone On-Device AI

SpeakOn began with a local-first desktop FastAPI orchestrator (`faster-whisper` + `Ollama` + `Kokoro-82M` + `Piper`) paired to mobile devices over Wi-Fi QR or USB `adb reverse`. While that architecture thrives on an RTX 3070 workstation, real language learners practice on commutes, flights, and offline environments where a desktop GPU is unreachable.

With **SpeakOn Mobile** (`speakon/mobile`, `com.aldeon.speakon`, Apache-2.0), we pivoted the mobile client to a **100% standalone on-device voice AI tutor** built on **Expo SDK 58** (`react-native 0.88.1`)—eliminating server pairing, OAuth login, and camera permissions entirely while keeping every conversation, audio clip, and Mandarin Studio FSRS review inside `LocalSpeakOnDb` (`expo-sqlite` WAL + 22 built-in roleplays).

```text
┌────────────────────────────────────────────────────────────────────────────┐
│              SpeakOn Mobile — 100% Standalone On-Device Stack              │
├────────────────────────────────────────────────────────────────────────────┤
│ Mic (16 kHz PCM) ──► Silero VAD v6.2.0 (0.50/0.38 Hysteresis + Presets)   │
│                          │                                                 │
│                          ▼                                                 │
│                  whisper.rn (Tiny / Base / Small Q5_1)                     │
│                          │ + cleanWhisperTranscript & Self-Echo Guard      │
│                          ▼                                                 │
│                  llama.rn (Qwen2.5-0.5B/1.5B or Qwen3-1.7B Q8_0)           │
│                          │ + sanitizeAssistantText & Anti-Repetition Guard │
│                          ▼                                                 │
│                  react-native-sherpa-onnx (Kokoro-82M / 7 Piper VITS)      │
│                  2-Stage Pre-Synthesis ──► expo-audio / Enhanced OS Voice  │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Three-Tier Pinned Model Catalog & Streaming SHA-256 Verification

To fit devices ranging from 3 GB budget Android handsets to 8 GB+ flagships while preserving strict supply-chain integrity, `src/models/catalog.ts` pins **7 immutable Hugging Face artifacts** (exact commit revisions + 64-hex SHA-256 digests) across three hardware tiers:

- **Lite Tier (`minRamGb: 3`, ~500.1 MiB total):** `Qwen2.5 0.5B Instruct (Q4_K_M)` (`491,400,032` bytes, Apache-2.0) paired with `Whisper Tiny Multilingual (Q5_1)` (`32,152,673` bytes, MIT). Devices under 4.5 GB RAM default to sequential memory mode with 4 CPU threads.
- **Balanced Tier (`minRamGb: 5`, ~1.10 GiB total):** `Qwen2.5 1.5B Instruct (Q4_K_M)` (`1,117,320,736` bytes, Apache-2.0) paired with `Whisper Base Multilingual (Q5_1)` (`59,707,625` bytes, MIT).
- **Pro Tier (`minRamGb: 8`, ~1.89 GiB total):** `Qwen3 1.7B (Q8_0 High Precision)` (`1,834,426,016` bytes, Apache-2.0) paired with `Whisper Small Multilingual (Q5_1)` (`190,085,487` bytes, MIT).
- **Shared VAD (~864 KB):** `Silero VAD v6.2.0` (`ggml-silero-v6.2.0.bin`, `885,098` bytes, MIT) shared across all three tiers.

### Zero-OOM Streaming Verification (`streamingSha256.ts` & `modelManager.ts`)

Loading a 1.8 GB GGUF file into JavaScript RAM to hash it triggers immediate out-of-memory crashes. `computeFileSha256Streaming` prefers native background `file.digest("SHA-256")` and falls back to constant-memory async 1 MiB chunked reads via `@noble/hashes/sha2.js` with event-loop yields (`setTimeout(resolve, 0)`) between chunks.

Every download runs a `1.15×` free-space preflight, streams into a `.part` file with pause/resume/cancel support, enters an explicit `"verifying"` phase against the pinned SHA-256 digest (deleting corrupt payloads on mismatch), and atomically promotes `.part` into `Paths.document/speakon-models/`. Local file imports are strictly restricted to catalog-matching SHA-256 hashes.

---

## 2. On-Device Neural TTS & Voice Pack Manager (`react-native-sherpa-onnx`)

OS text-to-speech voices vary wildly across Android OEMs and often sound robotic for Mandarin tones or Spanish prosody. We integrated **`react-native-sherpa-onnx@^0.4.4`** behind a clean engine boundary (`src/engine/neuralTtsEngine.ts`, `src/models/voiceCatalog.ts`, `src/models/voicePackManager.ts`, `src/engine/ttsService.ts`):

- **8 SHA-256-Pinned Voice Packs (`VOICE_PACKS`):**
  - **Kokoro-82M Studio (`kokoro-int8-multi-lang-v1_0`, ~126.2 MB, Apache-2.0):** Multi-speaker English & Mandarin Chinese neural synthesis with 7 curated speakers (`af_heart`, `af_bella`, `am_michael`, `bf_emma`, `zf_xiaobei`, `zf_xiaoni`, `zm_yunjian`).
  - **7 MIT Piper VITS Packs (~67 MB each):** Dedicated single-language packs covering English (`en_US-lessac`), Spanish (`es_ES-davefx`), Mandarin (`zh_CN-huayan`), Brazilian Portuguese (`pt_BR-faber`), German (`de_DE-thorsten`), Italian (`it_IT-paola`), and French (`fr_FR-siwis`).
- **Safe Extraction & Concurrency:** `VoicePackManager` verifies `TurboModuleRegistry.get("SherpaOnnx") != null`, enforces a `2.4×` free-disk preflight for `.tar.bz2` extraction into `Paths.document/speakon-voices/<packId>`, validates `.onnx`, `tokens.txt`, and `.onnx.json`, and calls `unloadIfMatching(packId)` before deleting packs. `NeuralTtsEngine` serializes all native synthesis calls through an internal mutex and writes short-lived 24 kHz PCM16 WAVs into `Paths.cache/speakon-tts/`.
- **2-Stage Sentence Pre-Synthesis & OS Fallback (`OnDeviceTtsService`):** As the LLM streams tokens, `extractReadySentences` feeds complete sentences into a generation-stamped FIFO queue. While `expo-audio` plays the current WAV, the service asynchronously pre-synthesizes the next queued sentence with a 120 ms inter-sentence gap. When no neural pack is installed (or user preference is `os`), `rankOsVoicesForLanguage` selects the highest-scoring Enhanced/Premium/Neural OS voice via `expo-speech` while guarding against Android's `getVoices` NPE until `Speech.getAvailableVoicesAsync()` succeeds.

---

## 3. Adaptive Half-Duplex Silero VAD & Anti-Hallucination Speech Guards

Hands-free voice tutoring fails if the tutor cuts off learners mid-thought or transcribes its own speaker output.

1. **Hysteresis & Adaptive Patience (`vadPure.ts` & `vadSession.ts`):**
   - `OnDeviceVadSession` captures 16 kHz PCM (`4096`-sample / 256 ms windows) with a 12-frame pre-roll, 400 ms minimum utterance floor, and 20 s hard cap.
   - Silero VAD uses dual-threshold hysteresis (`0.50` speech entry / `0.38` continuation, with `0.02` / `0.015` RMS fallback).
   - Learners choose between **`quick`** (`1000 ms` base / `1350 ms` short-fragment), **`natural`** (`1500 ms` / `2100 ms`), and **`patient`** (`2300 ms` / `2800 ms`) presets; `computeEffectiveSilenceMs` linearly interpolates down from the short-fragment ceiling across `1800–4500 ms` of spoken audio so brief pauses while thinking never trigger premature turn commits.
2. **Deterministic Transcript & Reply Guards (`speechGuards.ts`):**
   - `cleanWhisperTranscript` strips bracketed stage cues, music symbols, and 11 known short-clip Whisper hallucinations (`< 1.5s`, e.g., `"Thank you"`, `"谢谢观看"`).
   - `isLikelySelfEcho` suppresses speaker bleed within `0–3000 ms` post-TTS when transcript overlap with the last tutor turn reaches `>= 0.72` (CJK bigrams or Latin words).
   - `sanitizeAssistantText` strips `<think>` blocks and chat control tokens (`<|im_start|>`, `<|eot_id|>`) and recovers `"reply"` fields even from truncated JSON, while `isEchoedTutorReply` (Jaccard `>= 0.85`) and `isRepetitiveTutorReply` (4-turn sliding window) rotate to localized fallbacks across all 7 languages.

---

## 4. Edge-to-Edge Android/iOS Polish, 16 KB ELF & Automated Verification

- **Native Build Compliance:** Configured with `expo-build-properties` (`NDK 27.1.12297006`, `arm64-v8a` Play Store release split) ensuring **16 KB ELF page-size alignment** for `llama.rn`, `whisper.rn`, `react-native-sherpa-onnx`, and `@shopify/react-native-skia`.
- **Keyboard & Tab-Bar Reliability:** Preloaded `Ionicons.font` with `52×30` `tabBarIconStyle` and `tabBarHideOnKeyboard: true` to prevent Android pill clipping, and wrapped Talk, Mandarin Studio, and `session-setup` in `react-native-keyboard-controller@1.25.0` (`KeyboardAwareScrollView`, collapsing Voice Dock, and opaque `AppKeyboardToolbar`).
- **Verification:** `tsc --noEmit` (`0` errors) and `bun test` (**44 passing unit tests across 10 files** covering pure AI pipeline helpers, VAD patience math, voice catalog integrity, TTS queueing, SQLite WAL migrations, Mandarin Studio FSRS/Pinyin, and UI keyboard layout).
