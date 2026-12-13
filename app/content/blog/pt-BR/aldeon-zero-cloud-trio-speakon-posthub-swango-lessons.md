---
title: "Um Padrão Loopback, Três Cargas de IA Local: Lições de Engenharia do SpeakOn, PostHub e SwanGo no Ecossistema Aldeon"
slug: "aldeon-zero-cloud-trio-speakon-posthub-swango-lessons"
description: "Retrospectiva arquitetural comparando como SpeakOn (IA de voz), PostHub (publicação multimodal) e SwanGo (DuckDB Medallion & ML) convergiram para um padrão zero-cloud Apache-2.0 ao lado de evoluções em nuvem no BYS, Pack, TATU Design e HandSpeak."
date: "2026-12-13"
tags: ["Local AI", "Architecture", "Ollama", "DuckDB", "React Native", "Open Source"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Padronizamos três domínios distintos — tutoria de idiomas por voz (SpeakOn), publicação editorial em 5 redes (PostHub) e ciência de dados financeiros (SwanGo) — sobre uma arquitetura zero-cloud Apache-2.0 com orquestradores desktop FastAPI + SQLite WAL e clientes web/Expo independentes."
  - "Definimos com precisão onde o zero-cloud local supera serverless gerenciado (áudio privado, tokens OAuth pessoais, extratos bancários e DARF) e onde a nuvem permanece essencial (portarias compartilhadas no Pack, catálogo público no BYS e sinalização WebRTC no HandSpeak)."
  - "Eliminamos dependência de prompts únicos ao combinar modelos quantizados locais com camadas determinísticas: Crítico Numérico CVM Res. 20 (100/100), Crítico Editorial 0–100 e Silero VAD adaptativo com roteamento ciente de VRAM."
  - "Atualizamos os serviços conectados em paralelo: fallback resiliente de proxy no BYS v2.0.2, upgrade para Gemini 3.8 Flash no Pack v1.0.1 e TATU v1.0.1, e persistência de histórico no HandSpeak."
---

## 1. Nem Todo Sistema Pertence à Nuvem — e Nem Todo Produto Deve Ser Apenas Offline

Operar nove produtos especializados dentro da **Aldeon** (`aldeon.app`) impôs uma separação arquitetural prática que raramente aparece em diagramas teóricos: **quais cargas ganham segurança e precisão saindo totalmente da nuvem, e quais precisam de coordenação multiusuário em nuvem?**

Nas entregas recentes do ecossistema, três produtos — **SpeakOn** (tutor de voz IA), **PostHub** (estúdio de publicação em 5 redes) e **SwanGo** (finanças pessoais e engenharia de dados B3) — consolidaram operação **100% gratuita, zero-cloud e Apache-2.0**, enquanto **Pack (`v1.0.1`)**, **TATU Design (`v1.0.1`)**, **Be Your Stories (`v2.0.2`)** e **HandSpeak** receberam upgrades direcionados de confiabilidade e modelos na borda.

```text
Divisão de Cargas no Ecossistema Aldeon
├── Trio Zero-Cloud Local-First (Desktop Loopback 127.0.0.1 + Web Standalone & Mobile Expo)
│   ├── SpeakOn (:8000) -> Voz PCM16 + faster-whisper + Ollama + Kokoro-82M / Piper + FSRS Mandarim
│   ├── PostHub (:8010) -> Cofre OS Keyring Fernet + Ollama Duas Vias + FLUX.1-schnell + 5 Redes
│   └── SwanGo  (:8020) -> dbt-duckdb Embarcado + SQLite WAL + Ollama/WebGPU + scikit-learn ML + #v1=
│
└── Serviços Multi-Tenant em Nuvem & Edge (Auth, Alertas Push, Descoberta Pública, Compartilhamento)
    ├── Pack v1.0.1       -> Triagem condominial multioperador OCR (Gemini 3.8 Flash <1.2s) & EventBridge
    ├── TATU v1.0.1       -> Sincronização de stencils + Gemini 3.8 Flash + AR skin-lock 60 FPS
    ├── BYS v2.0.2        -> Leitura em comunidade, Meilisearch <15ms, PIX Pro & proxy Edge resiliente
    └── HandSpeak         -> WASM 60 FPS local + GCP Cloud Run + Gemini 3.8 Flash + histórico persistente
```

---

## 2. Por Que SpeakOn, PostHub e SwanGo Convergiram para o Mesmo Padrão Loopback

Embora tutoria de idiomas por voz, publicação social e finanças quantitativas quase não compartilhem regras de negócio, os três sofriam dos mesmos atritos em nuvem: **credenciais sensíveis, alto volume de tokens e latência variável**. Resolver isso alinhou os três projetos em quatro invariantes comuns:

### 1. Orquestradores FastAPI por Porta Fixa com PNA + StrictOrigin

Cada serviço sobe um backend Python FastAPI isolado em `127.0.0.1` nas portas `8000`, `8010` e `8020`. Os frontends em React Router 7 conversam direto com o hardware do próprio usuário via `PrivateNetworkAccessMiddleware` e `StrictOriginMiddleware`, com clientes tipados via OpenAPI (`openapi-typescript`) e **zero rotas intermediárias na Vercel**.

### 2. Cofres SQLite WAL com Isolamento Específico de Domínio

- **PostHub:** mantém tokens do LinkedIn, X, Substack, Facebook e Instagram dentro do **OS Keyring + cofre Fernet 0600**, garantindo que o `IndexedDB` guarde apenas rascunhos, com backup criptografado PBKDF2-Fernet.
- **SwanGo:** embarca um **warehouse Medallion `dbt-duckdb` de 20 modelos** protegido por publish-gate no `swango.db` e compartilha resumos em links `#v1=` (`deflate` + `SHA-256`) que validam integridade no navegador sem servidor.
- **SpeakOn:** grava proficiência conversacional, traços de mandarim e intervalos de repetição espaçada **FSRS** em SQLite WAL e `expo-sqlite`.

### 3. Inferência Local Ciente de VRAM + Críticos Determinísticos

Em GPUs desktop de 8 GB (~6,9 GB livres), disparar várias etapas LLM em sequência junto de modelos pesados vaza camadas para a RAM do host (`136s+`). Ler VRAM livre com `pynvml` permite fixar modelos residentes (`llama3.1`, `qwen3.5-fast:9b`, `faster-whisper`) 100% na GPU e validar cada saída com código determinístico:

- **SpeakOn:** turnos guiados por presets adaptativos do **Silero VAD** e vozes neurais verificadas por SHA-256 (**Kokoro-82M** e **Piper**), atingindo `1,21s` por turno no desktop.
- **PostHub:** **Crítico Editorial 0–100** medindo aderência factual ao **RAG BM25 + 3-gramas na Voz do Criador** com geração de 3 variações A/B de gancho.
- **SwanGo:** **Crítico Numérico & CVM Res. 20** (`100/100` em benchmarks) auditando números e impedindo recomendações proibidas ou vazamento de saldos sob o Véu de Privacidade.

### 4. Mobile Expo SDK 58 Autônomo Sem Dependência Obrigatória do PC

As versões mobile embarcam execução direta no aparelho (`llama.rn`, `whisper.rn`, `react-native-sherpa-onnx`, leitura binária `fflate` de XLSX/PDF e gráficos Skia em GPU) com sideloading offline de arquivos `.gguf` e visão multimodal **SmolVLM2-500M** — mantendo o aplicativo mobile do SwanGo em sua versão inicial `1.0.0` antes da publicação nas lojas.

---

## 3. Evoluções Seletivas em Nuvem: BYS v2.0.2, Pack v1.0.1, TATU v1.0.1 e HandSpeak

Ao mesmo tempo, forçar *logística compartilhada de portaria* ou *descoberta pública de histórias* para operação puramente offline quebraria a proposta desses produtos. Neles, focamos em resiliência de borda e modelos mais rápidos:

- **Be Your Stories (`v2.0.2`):** ganhou fallback resiliente de proxy Edge para autenticação via `fetch` nativo, fluxo unificado de checkout PIX Pro e assinatura móvel.
- **Pack (`v1.0.1`) & TATU Design (`v1.0.1`):** migraram serviços compartilhados de OCR multimodal e síntese de decalques para o `gemini-3.8-flash`, modularizaram modais móveis e reduziram o tamanho dos pacotes.
- **HandSpeak:** atualizou a tradução contextual em Libras para `gemini-3.8-flash` e adicionou persistência de histórico de conversas, mantendo o rastreamento 3D a 60 FPS 100% local via WASM sem gravação de câmera.

---

## 4. Lições Práticas de Engenharia para Suítes Multi-Produto

1. **A Gravidade dos Dados Decide Nuvem vs. Local:** quando o fluxo coordena múltiplos atores (portaria e moradores no Pack, autores e leitores no BYS, chamadas P2P no HandSpeak), serviços leves em nuvem são a escolha natural. Quando o dado pertence estritamente ao indivíduo (extratos, voz, chaves OAuth), loopback local elimina exposição e custo variável por token.
2. **Nunca Confie em Saída Bruta de LLM Quantizado:** modelos locais de 4B a 9B superam chamadas únicas na nuvem **somente** quando divididos em passes curtos e auditados por código determinístico (críticos numéricos, gramáticas GBNF e pipelines `scikit-learn`).
3. **Zero Dados Fictícios Força Diagnósticos Honestos:** recusar mocks expõe imediatamente estados iniciais vazios — levando à arquitetura atual de preflights CORS/PNA resilientes, `/health/ready` não bloqueante e hidratação ao vivo sob demanda.
