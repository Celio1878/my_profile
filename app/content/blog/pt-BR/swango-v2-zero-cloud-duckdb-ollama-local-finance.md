---
title: "SwanGo v2: Substituindo IA Paga e BigQuery por dbt-duckdb Embarcado, Ollama e Finanças Locais com GBNF"
slug: "swango-v2-zero-cloud-duckdb-ollama-local-finance"
description: "Como substituímos Gemini, Cloud Run, BigQuery, Supabase, Stripe e 18 rotas de API na Vercel no SwanGo Desktop, Web e Mobile por uma stack Apache-2.0 zero-cloud com dbt-duckdb, Ollama ciente de VRAM, WebGPU e llama.rn."
date: "2026-12-13"
tags: ["Local AI", "DuckDB", "dbt", "Ollama", "Local-First", "Open Source"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Migramos todos os 20 modelos do data warehouse B3/CVM/BCB do BigQuery para dbt-duckdb embarcado (swango.duckdb) + cache quente SQLite WAL, passando 49/49 testes dbt e 9/9 SLAs de frescor localmente."
  - "Substituímos chamadas pagas do Gemini por Ollama local ciente de VRAM com dossiês multi-etapa, simulador NL-para-Monte-Carlo, RAG BM25+3-gramas e Vision OCR CLIP — caindo de 136,9s para 7,40s na RTX 3070 8 GB com nota 100/100 no Crítico Numérico."
  - "Aposentamos todas as 18 rotas /api/swango/* na Vercel, Supabase Auth, Stripe, RevenueCat e TTS/voz em favor de loopback 127.0.0.1:8020 + Modo Navegador Independente (IndexedDB, WebGPU, XLSX/PDF em TS puro e links #v1= sem servidor)."
  - "Projetamos o SwanGo Mobile 1.0.0 (Expo SDK 58 ainda não publicado) para operação 100% independente com feeds HTTPS diretos (BCB/Binance/Yahoo), leitura local de XLSX/PDF via fflate, 4 tiers GGUF Apache-2.0 + SmolVLM2 Vision OCR + sideloading .gguf e JSON estrito GBNF."
---

## Por Que Finanças Pessoais Pertencem 100% ao Hardware Local

Extratos bancários, notas de corretagem, apuração de DARF e orçamento familiar estão entre os dados mais sensíveis de qualquer pessoa. Embora o **SwanGo** (`aldeon.app/swango`) tenha nascido sobre Google Cloud Run, BigQuery, Supabase RLS, Stripe, RevenueCat e Gemini, manter contas em nuvem e intermediários pagos de IA adicionava fronteiras de confiança e custos desnecessários.

Seguindo o mesmo padrão Apache-2.0 zero-cloud consolidado no [SpeakOn](/pt/blog/speakon-phase-2-desktop-orchestrator-sqlite-wal-auth) e no [PostHub v2](/pt/blog/posthub-v2-zero-cloud-local-first-desktop-orchestrator), reconstruímos o **SwanGo v2** nas três frentes (**Desktop Services**, **Console Web** e **Mobile Nativo**) com **zero servidores em nuvem, zero login, zero assinaturas e foco estrito em texto, documentos e gráficos** (aposentando qualquer modelo de voz/TTS).

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Console Web Zero-Cloud (React Router 7 · aldeon.app/swango)             │
│ • 0 rotas /api/swango/* na Vercel • OpenAPI tipado (desktopSchema.d.ts) │
│ • Modo Navegador: IndexedDB + WebGPU sob demanda + XLSX/PDF em TS puro  │
│ • Verificador Sem Servidor: /swango/share#v1=<deflate+b64url>           │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTP Loopback (http://127.0.0.1:8020)
                                │ PrivateNetworkAccessMiddleware + StrictOrigin
┌───────────────────────────────▼─────────────────────────────────────────┐
│ Orquestrador Desktop Local (FastAPI + uv · swango/services)             │
│ • dbt-duckdb embarcado (swango.duckdb: 9 Bronze / 6 Silver / 5 Gold)    │
│ • Cache SQLite WAL com publish-gate & Cofre PBKDF2-Fernet (swango.db)   │
│ • ETL Noturno APScheduler (B3 COTAHIST, CVM, BCB SGS, Cripto, SEC)      │
│ • Ollama Local em Duas Vias + Roteamento VRAM + RAG + Crítico Numérico  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Warehouse Medallion `dbt-duckdb` Embarcado e a Colisão de Catálogo

Em vez de abrir mão da governança de dados em SQL, migramos todos os modelos Bronze, Silver e Gold do BigQuery diretamente para **DuckDB embarcado (`dbt-duckdb`)** em `swango/services/dbt/`:

- **9 Tabelas Bronze Tipadas:** `cotahist_daily`, `b3_index_daily`, `cvm_fundamentals`, `cvm_cad_cia`, `cvm_fii_monthly`, `macro_series`, `tesouro_yields`, `crypto_ohlcv` e `sec_edgar_facts`.
- **6 Modelos Silver e 5 Marts Gold:** deduplicação de reapresentações da CVM (`VERSAO DESC`), reconstrução do 4T isolado (`DFP - ITR 9M`), volatilidade 252d, Beta contra IBOV, Sharpe contra CDI, correlações par-a-par e percentis setoriais.
- **Cache Quente SQLite com Publish-Gate:** `sqlite_hot_cache_sync.py` bloqueia a publicação no `swango.db` sempre que `dbt_tests_failed > 0`.

Na validação local, descobrimos uma armadilha sutil do DuckDB: nomear o arquivo como `swango_market.duckdb` enquanto as tabelas ficam no schema `swango_market` faz o DuckDB atribuir o catálogo padrão `swango_market`, gerando `Binder Error: Ambiguous reference to catalog or schema "swango_market"` em referências de duas partes (`swango_market.cotahist_daily`). Renomear o arquivo para `swango.duckdb` e adicionar uma trava em `open_duckdb_connection()` rejeitando `path.stem == BRONZE_SCHEMA` resolveu o problema definitivamente — com **49/49 testes dbt** e **9/9 SLAs de frescor** aprovados no pytest local.

---

## 2. Superando Modelos em Nuvem de Chamada Única com IA Local Ciente de VRAM

Trocar um prompt único pago na nuvem por uma arquitetura local estruturada permitiu quatro avanços práticos de precisão:

1. **Dossiês de Pesquisa Multi-Etapa:** três passagens focadas (Tese & Qualidade, Valuation & Risco, Macro & Orçamento) executadas com `think: false` e `num_ctx=4096`.
2. **Copiloto What-If (Linguagem Natural para Gráficos):** perguntas em português ou inglês (ex.: *"Posso parcelar um notebook de R$ 6.000 em 12x se a SELIC subir 1%?"*) são compiladas em parâmetros JSON estritos executados no motor determinístico `Posso Comprar?` + Monte Carlo de 1.000 cenários `P10/P50/P90`.
3. **RAG Financeiro Local Sem Dependências:** recuperação híbrida BM25 + 3-gramas sobre SQLite/DuckDB mascarando valores monetários com `[PRIVACY_VEILED]` quando o Véu de Privacidade está ativo.
4. **Ingestão Híbrida Determinística + Vision OCR:** leitura digital de `pypdf`/OOXML primeiro, recorrendo ao CLIP Vision OCR local (`qwen3.5-fast:9b` no desktop / `SmolVLM2-500M` no celular) com reconciliação matemática `quantidade * preço_unitário ~= total`.

### Benchmark Real na RTX 3070 (8 GB) e Auditoria do Crítico Numérico

Em uma GPU desktop de 8 GB (~6,9 GB livres com o compositor gráfico ativo), enviar 3 passagens sequenciais para o `qwen3.5:9b` (~6,6 GB + cache KV) vazava camadas para a RAM da CPU e levava `136,9s`. Ao adicionar telemetria `nvidia-ml-py` (`vram_free_mb < 7200` -> `prefer_low_vram=True`), o roteador passou a manter o `llama3.1:latest` (~4,9 GB) 100% residente na GPU, derrubando a latência com **zero alucinações**:

| Carga Real na RTX 3070 | Modelo | Tempo Quente | Crítico Numérico & CVM | Números Inventados | Vazamentos Véu |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Dossiê 3 Passagens (`WEGE3`)** | `llama3.1:latest` | **7,40 s** | **100 / 100** | **0** | **0** |
| **What-If NL-para-Gráfico (`privacy_veil=True`)** | `llama3.1:latest` | **5,51 s** | **100 / 100** | **0** | **0** |

Cada resposta gerada passa pelo `numeric_critic.py` antes de chegar à tela, validando três invariantes: zero números monetários/percentuais fora do pacote determinístico, zero recomendação imperativa proibida pela Resolução CVM 20 e zero vazamento de `R$` sob o Véu de Privacidade.

---

## 3. Console Web Sem Relays e Links Verificáveis `#v1=` Sem Servidor

No `aldeon/app`, removemos todas as **18 rotas `/api/swango/*` + 2 webhooks `/api/swangle/*` na Vercel**, as 4 páginas de conta/pagamento (`/swango/{pricing,login,subscription,delete-account}` agora redirecionam `308 -> /swango/app`) e todos os botões de áudio/TTS.

- **Loopback Desktop + Modo Navegador Independente:** a interface web conecta a `http://127.0.0.1:8020` via contrato tipado `desktopSchema.d.ts` quando o Orquestrador Desktop está ativo e degrada suavemente para execução 100% no navegador (`IndexedDB`, `@mlc-ai/web-llm` WebGPU sob demanda, leitores `.xlsx`/`.pdf` em TypeScript puro e feed cripto público direto da Binance).
- **Links Sem Servidor `#v1=` (`/swango/share#v1=...`):** resumos mascarados e assinados em SHA-256 são comprimidos com `deflate` + `base64url` no fragmento da URL (`#v1=...`), nunca passando por logs da Vercel nem por bancos na nuvem. Revisores conferem a integridade offline e baixam pareceres assinados `.swango-review.json`.
- **Isolamento de Chunk no Vite:** ao remover a importação de `shared/lib/admin.ts` do SwanGo, restou apenas um importador client-side, fazendo o Vite embuti-lo em outro chunk. Fixar `shared/lib/admin.ts` em `manualChunks` (`'admin'`) manteve o isolamento limpo e segurou `SwanGoLandingPage` em **194,0 KB gz de JS** (41 KB abaixo do orçamento) e **43,7 KB gz de CSS**.

---

## 4. SwanGo Mobile 1.0.0 Independente (Expo SDK 58 + `llama.rn` GBNF)

No iOS e Android (`swango/mobile`), removemos `@supabase/supabase-js`, login Google/Apple, `react-native-purchases` e `expo-speech`, elevando o aplicativo para autonomia local completa:

- **Feeds Públicos HTTPS Diretos:** `publicMarketFeed.ts` busca BCB SGS (`SELIC`, `CDI`, `IPCA`, `PTAX`), OHLCV spot da Binance/Coinbase e cotações `.SA`/EUA direto no `market_cache` SQLite.
- **Leitores Binários e QR `#v1=` no Aparelho:** `fflate` executa leitura local de planilhas `.xlsx` e notas digitais `.pdf` SINACOR (encaminhando PDFs escaneados para o `SmolVLM2-500M` Vision OCR) além de verificar links `#v1=` via câmera offline.
- **4 Tiers GGUF Apache-2.0 + Sideloading Air-Gapped:** commits fixos do Hugging Face + verificação SHA-256 em streaming para `Qwen2.5-0.5B` (Lite), `Qwen2.5-1.5B` (Fast), `Qwen3-1.7B-Q8` (Deep), `Qwen3-4B` (Flagship) e `SmolVLM2-500M` + `mmproj`, recomendação automática por RAM (`expo-device`) e importação de `.gguf` local.
- **JSON Estrito GBNF e Testabilidade Pura:** `localLlmEngine.ts` ativa `response_format: { type: "json_schema", json_schema: { strict: true } }` com `n_ctx: 4096` e `ctx.clearCache(false)`. Injetar `completeJsonSchema` como callback opcional em `nlSimulator.ts` e `multiPassResearch.ts` evitou importações transitivas do `react-native` no Bun, rodando todos os **38/38** testes unitários mobile em `118 ms`.

---

## Matriz de Validação

| Camada | Portões Verificados | Resultado |
| :--- | :--- | :--- |
| **`swango/services`** | `ruff`, `mypy` (50 arquivos), `pytest -m "not gpu"` (incl. 49/49 `dbt-duckdb` + 9/9 frescor), benchmark GPU RTX 3070 | **31/31 CPU + 1/1 GPU PASS** |
| **`aldeon/app`** | `bun run check` (`tsc`, `biome`, `bun test`), `build`, `verify:ssr`, `perf:budget:strict`, `verify:seo` | **205/205 testes · 24/24 SEO · 96/96 sitemap PASS** |
| **`swango/mobile`** | `tsc --noEmit`, `bun test` (incl. guarda estática zero nuvem/OAuth/IAP/voz) | **38/38 testes PASS** |
| **Segurança & Memória** | `on-memory --audit` (`swango/MEMORY.md` 12,3 KB, `app/MEMORY.md` 18,6 KB) + `gitleaks` em todas as fontes | **0 vazamentos PASS** |
