---
title: "SwanGo Mobile Data & AI: On-Device llama.rn, GPU Skia Data Science & Zero-Token Private Finance"
slug: "swango-mobile-local-ai-llama-skia-data-science"
description: "How SwanGo Mobile runs a 100% local & free Data & AI Personal Finance Cockpit powered by a 0 MB statistical/ML engine, SHA-256 verified Apache-2.0 GGUF weights via llama.rn, SmolVLM2 receipt Vision OCR, and 5 GPU Skia v2.14 charts."
date: "2026-12-06"
tags: ["React Native", "Local AI", "llama.rn", "Skia", "Data Science", "FinTech", "Privacy"]
lang: "en"
author: "Célio Vieira"
---

## Why Personal Finance AI Must Run Locally at $0.00 Token Cost

Shipping an AI-native personal finance application with third-party cloud LLM APIs introduces two structural defects: ongoing per-token marginal costs that erode freemium unit economics, and sensitive bank balances, merchants, and recurring expenses leaving the user's device.

With **SwanGo Mobile** (`swango/mobile`, Expo SDK 58 + `react-native 0.88.1`), we engineered a **100% Data & AI Personal Finance Cockpit** where every statistical forecast, anomaly alert, auto-categorization, conversational AI turn, and receipt scan executes **locally at $0.00/month in cloud AI tokens** — while preserving strict **Zero-Mock `R$ 0,00` Startup** and **Privacy Mode** guarantees.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│             SwanGo Mobile — Dual Local & Free Data & AI Stack             │
├────────────────────────────────────────────────────────────────────────────┤
│ Layer 1 (0 MB Instant) : Cashflow Sankey, 35d Heatmap, Seeded 1,000-Path  │
│                          Balance Forecast P10/P50/P90, MAD Anomalies, Leak │
│                          Radar, Online Naive Bayes + TF-IDF Auto-Cat       │
├────────────────────────────────────────────────────────────────────────────┤
│ Layer 2 (llama.rn GGUF): On-device Qwen3-1.7B-Q8_0 (1.71 GB), Qwen2.5-     │
│                          1.5B-Instruct (1.04 GB), SmolVLM2-500M Vision OCR │
│                          + mmproj (521 MB) — SHA-256 verified downloads    │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Layer 1: Zero-Download (`0 MB`) On-Device Data Science & Self-Learning ML

Users should never wait for a multi-gigabyte download just to get intelligence from their ledger. On every vault state update, `src/engines/dataScience.ts` and `src/engines/autoCategorizer.ts` execute purely in TypeScript/SQLite with zero network calls:

- **1,000-Path Seeded Monte Carlo Simulation (`runMonteCarloRunway`)**: Models 12-month liquidity trajectories under stochastic income/expense volatility, producing deterministic `P10` (stress), `P50` (median), and `P90` (upside) bands alongside real-time breach probability. A touch-interactive What-If Lab adjusts savings targets and discretionary cuts at 60fps.
- **Modified Z-Score (`MAD`) Anomaly & Variance Waterfall**: Compares month-over-month category deltas using Median Absolute Deviation rather than brittle arithmetic means so a single outlier purchase does not mask recurring budget drift.
- **Money Leak & Subscription Creep Radar**: Flags multi-month repeating charges, rising ticket amounts across consecutive billing cycles, and silent discretionary leaks—feeding directly into a synthesized **Weekly Financial Summary** on the Pulse home screen.
- **Self-Learning Online Naive Bayes + TF-IDF Categorizer**: Tokenizes normalized Portuguese and English merchant strings on every keystroke inside Quick-Log and during OFX/CSV imports. Whenever a user overrides a predicted category, `learnFromUserFeedback` persists updated token log-odds in SQLite WAL (`merchant_category_priors`) so accuracy compounds locally over time.

---

## 2. Five Interactive GPU Skia v2.14 Data Lab Visualizations

To turn raw transactions into immediate intuition on the new **Insights** tab (`app/(tabs)/insights.tsx`), we added five native Canvas components backed by `@shopify/react-native-skia`:

1. **`CashflowSankeySkia`**: Cubic Bezier SVG ribbons (`buildSvgCubicRibbonPath`) mapping net income into Housing, Essentials, Discretionary, Fixed Bills, Cards, and Net Surplus.
2. **`SpendHeatmapSkia`**: 35-day activity intensity matrix highlighting weekend spikes and salary paydays.
3. **`MonteCarloFanSkia`**: Multi-band `P10–P90` quantile polygons (`buildSvgBandPolygonPath`) with gesture-driven month scrubbing that locks parent scroll (`onScrubStateChange`) to prevent vertical jitter.
4. **`VarianceWaterfallSkia`**: Cumulative MoM waterfall bars isolating positive vs. negative category drivers.
5. **`NetWorthAndHealthSkia`**: Composite 5-Factor Financial Health arc gauge (Reserve Coverage, Savings Rate, Debt Service, Credit Utilization, Stability) paired with a 6-month Net Worth trajectory.

Because `@shopify/react-native-skia` v2.14 uses immutable `SkPath` instances in React Native's New Architecture, all geometry compiles cleanly through `Skia.Path.MakeFromSVGString` helpers (`src/components/skia/skiaPath.ts`).

---

## 3. Layer 2: `llama.rn`, Verified Apache-2.0 Weights, Vision OCR & Privacy Mode

When users want natural-language reasoning or receipt scanning, SwanGo layers native C++ LLM inference via `llama.rn@0.13.0-rc.13` with three selectable backend modes (`auto`, `on_device`, `statistical` — labeled **Auto**, **On-Device AI**, and **Instant AI**):

- **Cryptographically Verified GGUF Catalog (`src/ai/modelCatalog.ts`)**: Three curated Apache-2.0 artifacts on Hugging Face — **SwanGo Pro AI** (`Qwen3-1.7B-Q8_0.gguf`, `1,834,426,016` bytes), **SwanGo Fast AI** (`qwen2.5-1.5b-instruct-q4_k_m.gguf`, `1,117,320,736` bytes), and **SwanGo Receipt Scanner** (`SmolVLM2-500M-Video-Instruct-Q8_0.gguf` + `mmproj`, `545,593,888` bytes combined) — each validated through streaming SHA-256 verification before activation.
- **Offline Multimodal Receipt Vision OCR (`app/modals/ai-receipt.tsx`)**: Extracts merchant, BRL amount, date, and category JSON from receipt photos on-device (`llama.rn` multimodal context) and routes directly into Quick-Log with learned priors.
- **Privacy Mode in AI Prompts (`[PRIVACY_VEILED]`)**: If Privacy Mode (`R$ •••••`) is toggled on, `buildFinancialGroundingPacket` redacts all raw BRL numbers from every prompt sent to Layer 1 or Layer 2, keeping percentages, ratios, and qualitative category insights intact without exposing balances.

---

## 4. Plain-Language Consumer UX, Tiering, and Automated Verification

- **Navigation & Plain-Language Polish**: The bottom bar foregrounds `Pulse` | `Insights` | `[Center Quick-Log / Long-Press AI Command Orb]` | `Control` | `Markets`, with persistent top-right **Ask AI** and **Hub** actions (`app/hub.tsx`). All user-facing screens use plain consumer finance terminology (`Smart Insights`, `12-Month Balance Forecast`, `Health Score`, `AI Assistants`, `Privacy Mode`).
- **Freemium Boundaries (`swango_pro`)**: Free unlocks the complete 5-chart Smart Insights lab, Auto-Categorizer, Anomaly/Leak Radar, 0 MB Instant AI synthesis, and 5 On-Device AI turns/day. `SwanGo Pro` unlocks unlimited On-Device AI Assistant turns, Offline Receipt Vision OCR, and the deep 12-Month Balance Forecast What-If Lab.
- **Verification Discipline**: Validated via `tsc --noEmit` (`0` errors), `bun test` (**30 passing tests across 9 files** covering Data Science math, Online Naive Bayes learning, GGUF SHA-256 catalog & grounding redaction, and in-memory `bun:sqlite` schema migrations), automated App Store Connect metadata synchronization, Android 15 16 KB ELF page-size checks via `expo prebuild`, and zero-leak secret scanning (`gitleaks`).
