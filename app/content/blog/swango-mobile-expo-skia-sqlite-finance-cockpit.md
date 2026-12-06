---
title: "SwanGo Mobile: Architecting a Native Expo 58 + Skia + SQLite Finance Telemetry Cockpit"
slug: "swango-mobile-expo-skia-sqlite-finance-cockpit"
description: "How we brought SwanGo's zero-mock financial control, Universal Can I Buy? engine, DARF 6015 math, and shared workspaces to native iOS and Android with Expo SDK 58, Skia GPU charts, SQLite WAL, and biometric hardware isolation."
date: "2026-12-06"
tags: ["React Native", "Expo", "Skia", "SQLite", "FinTech", "Security", "Architecture"]
lang: "en"
author: "Célio Vieira"
---

## Beyond Static Expense Trackers: Designing a Kinetic Telemetry Cockpit

Taking a data-intensive web finance platform like **SwanGo** (`aldeon.app/swango`) to iOS and Android demands more than wrapping browser views in a WebView. Mobile users log expenses on the move, inspect installment cashflow over 12 months with one thumb, scan PIX QR codes or boletos at checkout, and check affordability in two seconds before tapping a credit card.

To make **SwanGo Mobile** lightweight, fast, and resilient offline without diluting analytical depth, we architected a 100% native application on **Expo SDK 58** (`react-native 0.88.1` + React 19 + New Architecture), GPU-accelerated **@shopify/react-native-skia** graphics, and local-first **SQLite WAL** persistence.

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                SwanGo Mobile (iOS & Android Native Shell)                 │
│  4-Tab Pulse Cockpit + Quick-Action Orb • Skia GPU Orb/Scrubber/Radar    │
│  Quick-Log Haptic Numpad • QR/PIX/Boleto Camera • Native OS Speech TTS    │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
┌─────────────────────────────────┐     ┌──────────────────────────────────┐
│  Local-First SQLite WAL Vault   │     │   Dedicated SwanGo Cloud Sync    │
│  `accounts` • `budget_envelopes`│     │   Supabase PostgreSQL (RLS)      │
│  `recurring_bills` • `goals`    │◄───►│   Migration 003 (sa-east-1)      │
│  `cashflow_entries` (install.)  │     │   Cloud Run (`swango-services`)  │
│  Zero-Mock R$ 0.00 Startup      │     │   1,076+ dbt Gold Market Assets  │
└─────────────────────────────────┘     └──────────────────────────────────┘
```

---

## 1. Personal Finance Control Built Around Real Cash & Card Cycles

Instead of burying users under static tables, **SwanGo Mobile** promotes active cashflow telemetry across four synchronized surfaces:

- **3-Ring Skia Financial Pulse Orb (`FinancialPulseOrb`)**: Renders Free Cash coverage, Emergency Reserve ratio (`targetMonths`), and active Credit Card utilization simultaneously on the Skia GPU canvas, switching context smoothly with tactile haptic detents.
- **12-Month Kinetic Runway Scrubber (`RunwayScrubberChart`)**: Projects Net Monthly Surplus alongside future installment commitments (`1x–24x` installments and recurring bills) over the next 12 months. While dragging across months, the scrubber temporarily locks parent `ScrollView` scrolling (`scrollEnabled={!isScrubbing}`) for tear-free frame pacing.
- **Credit Card Invoice Cycles**: Tracks `closing_day` and `due_day` on registered cards to surface utilization bars, days until invoice close, and **Best Purchase Day** (`closing_day + 1`) windows automatically.
- **Budget Envelopes & Recurrence Detection**: Measures category burn pace (`spent_pct` vs elapsed days of the month) on circular Skia burn rings and detects recurring statements across two or more months for one-tap bill tracking.
- **Goals Indexed to Macro Benchmarks**: Simulates savings completion timelines using net CDI (`82.5%` after IR), SELIC, or IPCA+ rates synchronized from the `dbt` Gold macro pipeline.

---

## 2. Deterministic Quantitative Parity Offline and Online

All mathematical engines run identically in TypeScript (`@noble/hashes` synchronous SHA-256) on-device before any network call:

1. **Universal "Can I Buy?" Decision Engine**: Evaluates `consumer_good`, `service_contract`, `vehicle_property`, `b3_asset`, `crypto`, and `us_stock` purchases against revolving debt flags, reserve buffers, and Net Present Value comparing Cash/PIX discounts against installment schedules discounted by net CDI.
2. **Pre-Trade Risk, Tax & Stress Test**: Computes portfolio Volatility/Beta/Sharpe impact, Sector HHI concentration, pairwise correlation alerts, DARF 6015 R$ 20k swing stock exemptions, Lei 14.754 rules, and multi-scenario drawdown tests (plus Lump Sum vs. DCA tranche recommendations).
3. **Verifiable Chained Hashes & `.swango.json` Backups**: Trade proposal votes and external share links maintain chained `SHA-256` signatures (`computeChainedVoteHash`) and LGPD privacy masking (`full_brl`, `percentage_masked`, `scores_only`).

---

## 3. Native Hardware Security, Chunked Keystore & Privacy Veil

Personal financial records demand strong local boundaries:

- **Chunked `expo-secure-store` Adapter**: Apple and Google JWT payloads frequently exceed Android and iOS Keystore single-entry limits (`2,048 bytes`). Our deterministic `1,800-byte` chunking adapter splits, stores, reassembles, and clears multi-part keys transparently without silently dropping sessions.
- **App-Switcher Blur & Biometric Vault Lock**: Subscribing to `AppState` blurs the entire viewport (`BlurView`) when entering background or inactive states (`app-switcher` snapshots never capture net worth), and enforces optional Face ID / Biometric authentication on resume.
- **Instant Privacy Veil**: Tapping the header eye toggle or shaking the device masks all BRL amounts (`R$ •••••`) globally via `MoneyText` and pushes masked snapshots to native iOS/Android Home Screen Widgets via our Expo Config Plugin (`withSwanGoWidget.js`).
- **Lean Permission Surface**: Microphone access (`android.permission.RECORD_AUDIO`) is explicitly stripped in `app.config.ts` so barcode/PIX QR scanning and receipt image compression request only camera/photo access on demand.

---

## 4. Verification Discipline Across Mobile, Backend, and Cloud

Every release candidate runs end-to-end automated verification gates:

- **Strict Type Safety & Unit Suite**: `bun run typecheck` (`strict: true`) and 21 deterministic Bun unit tests covering in-memory `bun:sqlite` vault CRUD, PIX EMV / 47-digit boleto parsing, OFX/CSV/SINACOR ingestion, DARF math, and Skia geometry helpers.
- **16 KB ELF Page-Size Compliance**: Built directly with `npx expo prebuild` and NDK `27.1.12297006` targeting `arm64-v8a` for Android 15 compatibility, verified against store compliance via automated App Store Connect metadata synchronization and zero-leak secret scanning (`gitleaks`).
