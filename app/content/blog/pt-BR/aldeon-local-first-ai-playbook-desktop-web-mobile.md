---
title: "O Playbook de IA Local-First da Aldeon: Unificando Desktops RTX 3070, Consoles Web Loopback & Mobile Expo SDK 58"
slug: "aldeon-local-first-ai-playbook-desktop-web-mobile"
description: "Playbook arquitetural extraído do SpeakOn, SwanGo Mobile e PostHub v2: consoles web via loopback PNA, orçamento de 8 GB VRAM, curadoria Apache-2.0 e Expo SDK 58."
date: "2026-12-13"
tags: ["Architecture", "Local AI", "Local-First", "Expo", "Ollama", "FinOps"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Três produtos da Aldeon (SpeakOn, SwanGo Mobile e PostHub v2) convergem para o mesmo padrão local-first: Web Vercel zero-backend + FastAPI Desktop loopback + Expo SDK 58 autônomo."
  - "Encaixar STT, LLM, TTS, Visão e Difusão em uma RTX 3070 de 8 GB exige handoff com keep_alive=0, cache KV q8_0 e zero troca de modelo no meio do lote."
  - "A pureza Apache-2.0 exige auditar cada peso e dependência (rejeitando piper-tts>=1.3 GPL, SDXL-Turbo não comercial e Qwen2.5-3B)."
  - "Clientes mobile validam arquivos GGUF em blocos SHA-256 de 4 MiB via @noble/hashes e isolam dados com SQLite WAL, Privacy Veil ou expo-secure-store."
---

## Três Produtos, Uma Arquitetura Convergente

Entre novembro e dezembro de 2026, três produtos centrais do ecossistema **Aldeon** — [SpeakOn](/pt/ventures/speakon), [SwanGo Mobile](/pt/ventures/swango) e [PostHub v2](/pt/ventures/posthub) — convergiram para uma mesma **Arquitetura de IA Local-First**:

- **SpeakOn** substituiu APIs de voz em nuvem por `faster-whisper` + `Ollama` + `Kokoro-82M`/`Piper` via loopback (`127.0.0.1:8000`) e `llama.rn` + `whisper.rn` + `Sherpa-ONNX` autônomos no celular.
- **SwanGo Mobile** combinou seu data warehouse `dbt-core` + BigQuery de `R$ 0/mês` com **IA Local Dual** (insights determinísticos de `0 MB` via Monte Carlo/MAD + `Qwen3-1.7B` / `SmolVLM2-500M` no dispositivo protegidos por `[PRIVACY_VEILED]`).
- **PostHub v2** aposentou 77 recursos Terraform na AWS e relays na Vercel em favor de um Orquestrador Desktop loopback (`127.0.0.1:8010`), Modo Rascunho Web e Mobile Expo SDK 58 (`Qwen3-4B` + `SmolVLM2-500M`).

Este playbook consolida os invariantes de engenharia que agora reutilizamos em todo produto local-first da Aldeon.

---

## 1. Quando Manter um Warehouse Medallion na Nuvem vs. Ir 100% Zero-Cloud

Nem toda carga pertence ao modo offline. Nossa divisão segue a **gravidade dos dados e as fronteiras de confiança**:

| Padrão de Carga | Camada Cloud? | Referência Aldeon | Motivo |
| :--- | :--- | :--- | :--- |
| **Dados Públicos de Mercado + Revisões Colaborativas** | Sim (`dbt-core` + BigQuery + Postgres RLS) | **SwanGo** | Mais de 1.076 ativos diários da B3/CVM/BCB e revisões compartilhadas SHA-256 exigem ETL centralizado e RLS entre dispositivos. |
| **Prática de Voz, Rascunhos & Tokens Sociais** | Zero Banco / Zero Relays | **SpeakOn** & **PostHub v2** | Áudio de microfone, rascunhos privados e tokens OAuth devem permanecer estritamente no hardware do usuário (OS Keyring / `expo-secure-store`). |

Mesmo em `aldeon.app` (React Router 7 Edge SSR na Vercel `gru1`), o **Invariante Zero-Backend** permanece intacto: o portal nunca hospeda bancos de dados nem armazena tokens do usuário, comunicando-se com daemons locais apenas via loopback `127.0.0.1` tipado com `openapi-typescript`.

---

## 2. O Envelope de 8 GB de VRAM (Playbook NVIDIA RTX 3070)

Uma GPU de `8 GB` executa pipelines completos de IA local — desde que os modelos nunca disputem VRAM simultaneamente:

1. **Áudio Co-Residente + Chat Rápido (`SpeakOn`):** `faster-whisper-small` (`int8_float16`) + `KModel` compartilhado do `Kokoro-82M` + `llama3.1:latest` (`num_ctx=4096`) cabem em `~5,7 GB`, entregando turnos quentes em `1,21s` com `0` transbordo para CPU. Rodar `qwen3.5-fast:9b` (`6,2 GB`) junto com STT+TTS transborda `35%` para RAM (`6,68s`).
2. **Lotes em Duas Vias + Difusão Sequencial (`PostHub v2`):** Mantenha `qwen3.5:9b` (`think: false`, `num_ctx=4096`) aquecido em todo o lote de 5 redes e envie `keep_alive: 0` ao Ollama antes de carregar `Sana_Sprint` (`~3,5 GB`) ou `FLUX.1-schnell` NF4 (`~6,2 GB`) com `enable_model_cpu_offload()` e `torch.cuda.empty_cache()`.
3. **Higiene de Proxy:** Sempre instancie clientes `httpx` locais com `trust_env=False` ao chamar `127.0.0.1:11434` para evitar que variáveis `HTTP_PROXY` bloqueiem o loopback.

---

## 3. Disciplina de Licenças Apache-2.0 e Curadoria de Pesos

IA local open-source exige auditar **cada peso e binário transitivo**, não apenas o arquivo `LICENSE` raiz:

- **Dependências Rejeitadas:** Excluímos `piper-tts>=1.3` (`OHF-Voice/piper1-gpl`, relicenciado para GPL-3.0), `SDXL-Turbo` (licença não comercial) e `Qwen2.5-3B` (`license:other`).
- **Stack Aprovado:** `Qwen2.5-0.5B/1.5B`, `Qwen3-1.7B/4B`, `SmolVLM2-500M`, `Kokoro-82M`, `Sana_Sprint`, `FLUX.1-schnell` (`Apache-2.0`), `faster-whisper`, `Silero VAD` e o binário MIT arquivado do `piper` (`2023.11.14-2` pareado apenas com vozes `.onnx` de codepoint único).

---

## 4. Padrão de Runtime Mobile em Expo SDK 58

Nos repositórios `speakon/mobile`, `swango/mobile` e `posts/mobile`, adotamos cinco regras fixas:

1. **Base Nativa Unificada:** Expo SDK 58 (`React 19.3.0`, `React Native 0.88.1`, `ndkVersion: "27.1.12297006"`, alinhamento ELF de `16 KB`, `workers.max=4` no Gradle).
2. **Verificação SHA-256 em Streaming de `4 MiB`:** Nunca carregue arquivos `.gguf` inteiros na RAM JS (`downloaded.bytes()` causa OOM). Leia blocos de `4 MiB` via `FileHandle.readBytes` + `@noble/hashes/sha2.js` contra revisões travadas.
3. **Contextos `llama.rn` Serializados:** Encapsule `initLlama` (cache KV `q8_0`, `use_mmap: true`, `enable_thinking: false`) atrás de um mutex de Promises para evitar picos simultâneos de memória nativa.
4. **Persistência Local & Isolamento de Chaveiro:** Guarde históricos e índices RAG em `expo-sqlite` WAL (isolado sob uma interface `SqliteDriver` pura para rodar `bun test` sem sintaxe Flow) e proteja segredos no `expo-secure-store` ou atrás de `[PRIVACY_VEILED]`.
5. **Portões de CI Determinísticos:** Exija `tsc --noEmit`, `bun test` e `gitleaks` limpos em todo push.

---

## 5. O Balanço FinOps de `R$ 0/mês` em Tokens de IA

Ao mover inferência, embeddings, voz, visão e geração de capas para GPUs locais, NPUs móveis e algoritmos determinísticos (`BM25 + 3-gramas`, Ciência de Dados `0 MB` e estúdios `Pillow`/`Skia`), a Aldeon opera três plataformas ricas em IA — entre desktop, web e mobile — com **`R$ 0,00/mês` em faturas de tokens na nuvem**, devolvendo soberania total de dados ao usuário.
