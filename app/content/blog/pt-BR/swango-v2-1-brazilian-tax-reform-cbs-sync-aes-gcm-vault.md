---
title: "SwanGo v2.1 e Reforma Tributária: Sync apuracao-cbs v2, Cofre AES-256-GCM e Rebalanceamento Fiscal"
slug: "swango-v2-1-brazilian-tax-reform-cbs-sync-aes-gcm-vault"
description: "Por dentro do SwanGo v2.1/v2.2: sync assíncrono apuracao-cbs v2 da Receita Federal, validador NF-e NT 2025.002-RTC, backups AES-256-GCM e guarda DARF R$ 20k."
date: "2027-01-02"
tags: ["Local AI", "Data Engineering", "FinTech", "Tax Reform", "Security"]
tldr:
  - "Hub completo da Reforma Tributária EC 132/2023 e LC 214/2025 (/swango/tax-reform) e guia de orientação (/swango/tax-reform/guide) direto no SwanGo Web."
  - "Novas rotas /v1/tax-reform/* no swango/services com fluxo assíncrono de 4 etapas para apuracao-cbs v2 e cofre local .cbs_oauth.enc."
  - "Backups .swango.enc atualizados para PBKDF2-SHA256 + AES-256-GCM (swango.backup.v2) e rebalanceamento fiscal com guarda DARF de R$ 20 mil."
lang: "pt-BR"
author: "Célio Vieira"
---

## Por Que a Reforma Tributária Precisa de Uma Arquitetura Zero-Cloud

A **EC 132/2023** e a **LC 214/2025** inauguram a transição para o **IVA Dual** (**CBS** + **IBS** + **IS**) entre 2026 e 2033, com **Split Payment**, **Cashback do CadÚnico** e novos campos XML de **NF-e** sob a **NT 2025.002-RTC**. Em vez de enviar documentos fiscais sensíveis para serviços SaaS em nuvem, o **SwanGo v2.1 / v2.2** executa cada simulação, conferência XML e autenticação OAuth localmente na máquina do usuário.

## Visão Geral da Arquitetura

O orquestrador desktop (`swango/services`, restrito a `127.0.0.1:8020`) agora expõe **53 rotas OpenAPI (57 operações)**, **43 testes pytest** (`42` CPU + `1` GPU) e um warehouse **`dbt-duckdb`** embarcado (`swango.duckdb`, **49 nós dbt**: `9` fontes Bronze, `6` modelos Silver + `5` Gold, `36` testes de dados e `2` testes unitários).

### 1. Sincronização `apuracao-cbs` v2 da Receita Federal (`/v1/tax-reform/*`)

O roteador `src/routers/tax_reform.py` coordena três módulos independentes (`cbs_vault.py`, `cbs_sync.py`, `cbs_utils.py`):

- `GET/PUT/DELETE /v1/tax-reform/cbs/credentials` e `GET /v1/tax-reform/cbs/status` gravam credenciais BYO em cofre local `0o600` (`.cbs_oauth.enc`) com OS Keyring / Fernet.
- `POST /v1/tax-reform/cbs/sync` e `GET /v1/tax-reform/cbs/poll/{ticket}` mantêm o token OAuth2 em memória por 55 minutos (`<= 3300s`) e executam o fluxo assíncrono `apuracao-cbs` v2 em 4 etapas: `POST /token` -> `POST /{op}` -> `GET /situacao/{ticket}` -> `GET /download/{ticket}` -> `GET urlAssinada` (removendo o header `Authorization` ao baixar da URL assinada).
- `GET /v1/tax-reform/rtc/health` testa exclusivamente em loopback uma instância local opcional da Calculadora RTC (`http://127.0.0.1:8080`).
- Dois novos blocos no **RAG Local** (`academy:tax-reform-lc214` e `academy:apuracao-cbs-sync`) ancoram as respostas do copiloto na LC 214/2025.

```python
# Remove o header Authorization antes de baixar da URL assinada
async with httpx.AsyncClient(trust_env=False, timeout=30.0) as client:
    download_resp = await client.get(signed_url, headers={"Accept": "application/json"})
```

### 2. Conferência Local NF-e XML (`NT 2025.002-RTC`) e Guia de Orientação

No console web (`aldeon.app/swango`), duas novas rotas bilíngues operam sem nenhum relay `/api/swango/*`:

- **`/swango/tax-reform`:** simulador IVA Dual 2026–2033, estimador de Cashback familiar e CadÚnico sem dados fictícios (importação em 1 clique), simulador PJ Simples *Por Dentro* vs *Por Fora* e Split Payment, sync CBS v2 integrado com lançamento direto no caixa e validador local de XML NF-e **NT 2025.002-RTC**.
- **`/swango/tax-reform/guide`:** seletor interativo de 6 perfis, tabela Antes vs Depois, cadeia não-cumulativa de R$ 1.000, 8 capítulos pesquisáveis, 3 checklists de transição, 10 FAQs Mito vs Verdade e glossário com 10 termos.

### 3. Cofre `.swango.enc` AES-256-GCM Intercambiável (`swango.backup.v2`)

Para garantir paridade total com a **Web Crypto API** no navegador, `src/core/crypto_gcm.py` elevou os backups criptografados para **PBKDF2-HMAC-SHA256 (`600.000` iterações) + AES-256-GCM (IV de 12 bytes)** no formato **`swango.backup.v2`**, preservando descriptografia compatível com arquivos Fernet legados.

### 4. Rebalanceamento Fiscal Determinístico (`POST /v1/finances/rebalance`)

`src/services/rebalance.py` calcula planos de rebalanceamento nos modos **`contribution_only` (`R$ 0` de DARF)** e **`full`** entre 6 classes de ativos (`STOCK`, `FII`, `ETF`, `BDR`, `CRYPTO`, `US_STOCK`), aplicando a trava de isenção mensal de **`R$ 20.000`** para ações e alertando sobre vendas não isentas em FIIs (`20%`) e ETFs/BDRs (`15%`).

## Evoluções Operacionais do SwanGo v2.1

O guia interativo `/swango/guide` oferece diagnóstico ao vivo em loopback, seletor de instalação OS/Docker, correções PNA e 9 capítulos pesquisáveis. O console principal ganhou deep-links via URL (`/swango/app?tab=&sub=&ticker=`), **Agendador ETL Noturno**, **Inspetor RAG X-Ray**, **Trilha de Auditoria Encadeada** e exportação de **DARF 6015** em CSV/Markdown.
