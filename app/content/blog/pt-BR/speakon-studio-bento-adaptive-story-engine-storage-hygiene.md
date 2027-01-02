---
title: "SpeakOn Studio Bento: Motor Adaptativo de Histórias, Diagnóstico TTS e Higiene de Armazenamento"
slug: "speakon-studio-bento-adaptive-story-engine-storage-hygiene"
description: "Como o SpeakOn evoluiu com Studio Bento, respostas adaptativas, headers X-SpeakOn-Fallback, gestão /api/storage e migrações Alembic 0001-0006 idempotentes."
date: "2027-01-02"
tags: ["Local AI", "Voice AI", "UI/UX", "Open Source", "Python"]
tldr:
  - "Novo layout Studio Bento, Painel de Coaching (/speakon/stats), Debrief Pós-Sessão, Modo Cego de Escuta e guia interativo /speakon/guide."
  - "Orçamentos adaptativos de reply_length (num_ctx=8192), detecção multilíngue de histórias, memória de 14 turnos e guarda Jaccard >= 0,72."
  - "Fim do envenenamento de cache Piper com headers X-SpeakOn-Fallback, gestão /api/storage/* (LRU 150 MB) e Alembic 0001-0006 idempotente."
lang: "pt-BR"
author: "Célio Vieira"
---

## Transformando um Pipeline Local de Voz em um Estúdio Diário de Fluência

Executar `STT -> LLM -> TTS` localmente em baixa latência é só metade do desafio. A prática diária sofre quando o tutor corta histórias no meio, grava áudio de fallback dentro da chave de uma voz de estúdio ou acumula WAVs antigos sem limite. A atualização de **01/01/2027** do **SpeakOn** resolve os três problemas e estreia o visual **Studio Bento**.

## 1. Tamanho de Resposta Adaptativo, Histórias e Memória de 14 Turnos

Em `speakon/services/app/llm/reply_length.py`, o teto fixo `num_predict=180` deu lugar a quatro presets adaptativos (`short`: `450 / 6144`, `natural`: `800 / 8192`, `detailed`: `1150 / 8192`, `story`: `1400 / 8192`):

- **Detecção Multilíngue de Intenção:** classificadores identificam pedidos de histórias e explicações detalhadas em EN, PT, ES, FR, IT, DE e ZH — integrados ao botão **Conte uma História** no Voice Dock.
- **Memória de 14 Turnos:** janela ampliada de `prior_turns[-8:]` para `prior_turns[-14:]` em `app/pipeline/orchestrator.py`.
- **Guarda Anti-Repetição Segura para Histórias:** `app/pipeline/speech_guards.py` calcula similaridade Jaccard (`>= 0.72`) nos últimos 4 turnos, mas isenta pares muito longos vs curtos (`>= 2,2x` de razão de tokens) para nunca descartar narrativas.

## 2. Correção de Envenenamento do Cache Piper e Diagnóstico TTS

Quando uma voz GPU Kokoro caía para CPU Piper em picos de VRAM, o áudio de fallback podia ser salvo na chave de cache da voz Kokoro. A correção em `app/tts/cache.py`, `app/tts/router.py` e `app/sessions/voices_router.py` garante três invariantes:

- Chaves namespaced `v2|{provider}|{lang}|{voice}|{speed:.2f}|{text}`.
- Guarda explícita: `if not chunk.fallback: cache.put(...)` impede que o Piper contamine entradas do Kokoro.
- Headers de diagnóstico expostos via CORS em `POST /api/voices/preview`: `X-SpeakOn-Voice`, `X-SpeakOn-Provider`, **`X-SpeakOn-Fallback`** e `X-SpeakOn-Cache`.

No cliente web (`aldeon.app/speakon`), `useVoicePreviewPlayer.ts` centraliza prévias em uma única `AudioPlaybackQueue` com cancelamento `AbortSignal`, botão Loading/Parar e aviso automático de fallback.

## 3. Higiene Automática de WAVs e `/api/storage/*`

O SpeakOn agora traz `TTSDiskCache` limitado (**teto LRU de `150 MB`**, **TTL de `30` dias**, limpeza de arquivos `v1` legados), remoção de WAVs ao excluir sessões, varredura de órfãos no boot e o comando CLI **`speakon storage`**. Cinco rotas autenticadas alimentam o card **Gestão de Armazenamento** em `/speakon/settings`:

- `GET /api/storage/summary`
- `POST /api/storage/clear-tts-cache`
- `POST /api/storage/sweep-orphans`
- `POST /api/storage/prune-audio` (`older_than_days`, padrão `30`, preservando transcrições e métricas)
- `POST /api/storage/delete-old-sessions` (`older_than_days`, padrão `90`)

A migração Alembic `0006_audio_retention_days` adiciona `user_settings.audio_retention_days` (padrão `0`).

## 4. Alembic `0001`–`0006` Idempotente e `uv run --no-sync`

Todas as seis migrações (`0001` a `0006_audio_retention_days`) passaram a usar helpers cientes de schema em **`alembic_helpers.py`** (`if_not_exists=True`), funcionando tanto em bancos novos quanto em snapshots `init_db()` ou `0004`. O `scripts/export_openapi.py` agora executa `create_app(auto_init_db=False)` para nunca alterar `data/speakon.db`, e os comandos CLI nos guias usam **`uv run --no-sync`** para preservar o extra opcional `[ai]` no `.venv`.

## 5. UX Studio Bento e Modo Cego de Escuta

O workspace web reúne o layout **Studio Bento**, **Painel de Coaching** (`/speakon/stats` com rubrica de 5 eixos, heatmap de 12 semanas e Banco de Exercícios), **Debrief Pós-Sessão** (até 3 dicas do Coach IA), **Modo Cego de Escuta** (desfoque/revelação salvo em `localStorage`) e o guia pesquisável **`/speakon/guide`** — com **69 testes CPU + 9 GPU** no backend e **44+ testes** no app Expo SDK 58.
