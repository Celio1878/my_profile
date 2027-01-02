---
title: "SwanGo v2.1 & Brazilian Tax Reform: apuracao-cbs v2 Sync, AES-256-GCM Vault & Tax-Aware Rebalancing"
slug: "swango-v2-1-brazilian-tax-reform-cbs-sync-aes-gcm-vault"
description: "Inside SwanGo v2.1/v2.2: Receita Federal apuracao-cbs v2 async OAuth2 sync, NT 2025.002-RTC XML checks, AES-256-GCM backups, and R$ 20k DARF rebalancing."
date: "2027-01-02"
tags: ["Local AI", "Data Engineering", "FinTech", "Tax Reform", "Security"]
tldr:
  - "Integrated EC 132/2023 & LC 214/2025 Tax Reform hub (/swango/tax-reform) and orientation guide (/swango/tax-reform/guide) directly inside SwanGo Web."
  - "Added /v1/tax-reform/* in swango/services for automated 4-step async Receita Federal apuracao-cbs v2 sync with encrypted .cbs_oauth.enc vaulting."
  - "Upgraded .swango.enc backups to cross-compatible PBKDF2-SHA256 + AES-256-GCM (swango.backup.v2) and shipped deterministic R$ 20k DARF rebalancing."
lang: "en"
author: "Célio Vieira"
---

## Why Tax Reform Belongs Inside a Zero-Cloud Personal Finance Engine

Brazil's **EC 132/2023** and **LC 214/2025** introduce the **IVA Dual** transition (**CBS** + **IBS** + **IS**) spanning 2026–2033 alongside automated **Split Payment**, household **CadÚnico Cashback**, and **NF-e XML** schema updates under **NT 2025.002-RTC**. Instead of pushing sensitive fiscal documents to a SaaS cloud, **SwanGo v2.1 / v2.2** keeps every calculation, XML check, and OAuth token strictly on the user's machine.

## Architecture Overview

SwanGo's local desktop orchestrator (`swango/services`, bound strictly to `127.0.0.1:8020`) now exposes **53 OpenAPI paths (57 operations)** backed by **43 pytest cases** (`42` CPU + `1` GPU) and an embedded **`dbt-duckdb`** warehouse (`swango.duckdb`, **49 dbt build nodes**: `9` Bronze sources, `6` Silver + `5` Gold SQL models, `36` data tests, and `2` unit tests).

### 1. Automated Receita Federal `apuracao-cbs` v2 Sync (`/v1/tax-reform/*`)

The new `src/routers/tax_reform.py` router coordinates three cohesive modules (`cbs_vault.py`, `cbs_sync.py`, `cbs_utils.py`):

- `GET/PUT/DELETE /v1/tax-reform/cbs/credentials` & `GET /v1/tax-reform/cbs/status` store BYO credentials in a `0o600` encrypted local vault (`.cbs_oauth.enc`) using OS Keyring / Fernet.
- `POST /v1/tax-reform/cbs/sync` & `GET /v1/tax-reform/cbs/poll/{ticket}` cache the OAuth2 Bearer token in memory for 55 minutes (`<= 3300s`) and run the 4-step async `apuracao-cbs` v2 flow: `POST /token` -> `POST /{op}` -> `GET /situacao/{ticket}` -> `GET /download/{ticket}` -> unsigned `GET urlAssinada` (explicitly stripping the `Authorization` header before downloading from the signed URL).
- `GET /v1/tax-reform/rtc/health` performs a loopback-only probe against an optional local RTC Calculator instance (`http://127.0.0.1:8080`).
- Two new **Local RAG** knowledge chunks (`academy:tax-reform-lc214` and `academy:apuracao-cbs-sync`) ground copilot explanations in LC 214/2025 terminology.

```python
# Strip Authorization header before fetching the signed download URL
async with httpx.AsyncClient(trust_env=False, timeout=30.0) as client:
    download_resp = await client.get(signed_url, headers={"Accept": "application/json"})
```

### 2. Client-Side `NT 2025.002-RTC` NF-e XML Checker & Orientation Guide

On the Web Console (`aldeon.app/swango`), two new bilingual routes ship with zero `/api/swango/*` server relays:

- **`/swango/tax-reform`:** 2026–2033 IVA Dual simulator, zero-mock Household & CadÚnico Cashback estimator with 1-click workspace import, PJ Simples *Por Dentro* vs *Por Fora* & Split Payment cash-gap simulator, integrated CBS v2 sync with 1-click cashflow posting, and an entirely browser-local **NT 2025.002-RTC** NF-e XML checker.
- **`/swango/tax-reform/guide`:** 6-profile interactive matcher, Before vs After comparison table, worked R$ 1,000 non-cumulative chain, 8 searchable chapters, 3 transition checklists, 10 Myth-Busters FAQs, and a 10-term glossary.

### 3. Cross-Compatible AES-256-GCM `.swango.enc` Vault (`swango.backup.v2`)

To achieve full **Web Crypto API** parity between the browser Console and Python Desktop Orchestrator, `src/core/crypto_gcm.py` upgrades encrypted backups to **PBKDF2-HMAC-SHA256 (`600,000` iterations) + AES-256-GCM (12-byte IV)** under format identifier **`swango.backup.v2`**, while retaining seamless decryption of legacy Fernet `.swango.enc` archives.

### 4. Deterministic Tax-Aware Rebalancing (`POST /v1/finances/rebalance`)

`src/services/rebalance.py` computes both **`contribution_only` (`R$ 0` DARF)** and **`full`** rebalance plans across six asset classes (`STOCK`, `FII`, `ETF`, `BDR`, `CRYPTO`, `US_STOCK`). It explicitly enforces Brazil's **`R$ 20,000/month`** stock DARF exemption guardrail and flags non-exempt FII (`20%`) and ETF/BDR (`15%`) sales before any trade is simulated.

## Operational Upgrades in SwanGo v2.1

Alongside Tax Reform and cryptographic backup parity, `/swango/guide` delivers a live loopback readiness probe, OS/Docker install switcher, PNA troubleshooting, and 9 searchable chapters. The main console adds URL deep-linking (`/swango/app?tab=&sub=&ticker=`), a **Nightly ETL Scheduler** UI, a **Local RAG X-Ray Inspector**, a **Chained Audit Trail**, and CSV/Markdown **DARF 6015** exports.
