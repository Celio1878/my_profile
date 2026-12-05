---
title: "SpeakOn Fase 7: Testes de Falha, Proteção contra Prompt Injection e Gates da Aldeon"
slug: "speakon-phase-7-reliability-drills-security-hardening-aldeon-gates"
description: "Endurecendo o SpeakOn com drills de SIGKILL em SQLite WAL, fallback HTTP 503 estruturado para IA, sanitização de prompts, permissões 0600/0700, benchmark de 1,92 s na RTX 3070 e Gates 1–4 da Aldeon."
date: "2026-12-04"
tags: ["Security", "SQLite", "FastAPI", "Reliability", "CUDA", "Testing", "Open Source", "SpeakOn"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Defesa em Profundidade para um Tutor de IA Local-First

Colocar um tutor local de voz e mandarim em produção exige blindar tanto os fluxos tradicionais web/mobile quanto falhas reais de infraestrutura de IA. Na **Fase 7** do **SpeakOn** (`Celio1878/speakon-services`, commit `a2fc8a7` em `develop`), combinamos simulacros automatizados de falha, sanitização contra *prompt injection*, permissões restritas no sistema de arquivos e auditoria completa dos Gates da Aldeon.

## Fallback Estruturado `503` e Sanitização contra Injeção de Prompt

Duas falhas clássicas em apps de LLM local são vazar erro `500` quando o Ollama cai no meio da sessão e misturar texto do usuário sem delimitadores dentro de prompts JSON:

- **Zero Erros `500` não Tratados (`app/main.py`):** Tratadores globais no FastAPI capturam `ProviderError`, `httpx.HTTPError` e `TimeoutError`, respondendo `503 Service Unavailable` com `{"detail": ..., "error_code": "provider_unavailable"}` em `/api/sessions/{id}/turn` e `/api/mandarin/*`.
- **Delimitação de Entrada Não Confiável (`app/mandarin/ai_engines.py`, `app/mandarin/router.py`):** `sanitize_untrusted_input` remove caracteres de controle ASCII, spoofing invisível (`\u200b-\u200f`, `\ufeff`) e tentativas de fechar tags XML antes de isolar o texto em `<untrusted_learner_input>...</untrusted_learner_input>` nos 4 motores de IA, somado a limite de `30 req/min` por usuário, teto de `5.000` caracteres em análise linguística e limites de lote (`<= 500` logs/tentativas, `<= 20` pedidos de IA por sync).
- **Menor Privilégio em Disco (`app/core/db.py`, `app/cli/backup.py`):** Diretório de dados com permissão `0o700` e bancos SQLite WAL, backups e manifestos SHA-256 em `0o600`.

## Cinco Simulacros Automatizados de Confiabilidade (`run_reliability_drills.py`)

Cada simulacro roda isolado em diretório temporário e falha o build em caso de regressão:

1. **Sobrevivência a `kill -9` em SQLite WAL (`571,4 ms`):** Um subprocesso real grava em WAL e sofre `SIGKILL` no meio da carga; ao reabrir, `check_db_integrity` confirma `sqlite:wal:ok` com sessões preservadas.
2. **Backup Online -> Trava `server.lock` -> Wipe -> Restore (`49,4 ms`):** Confirma bloqueio de restore com servidor ativo, apaga o banco e `-wal`/`-shm`, restaura via manifesto SHA-256 e valida `PRAGMA integrity_check`.
3. **Ollama Parado no Meio do Turno -> `503` (`1.064,2 ms`):** Injeta `ProviderError` e `CircuitOpenError` nos endpoints de voz e mandarim, garantindo HTTP `503` estruturado em todos.
4. **OOM de GPU -> Fallback para CPU Piper (`4,7 ms`):** Simula `CUDA out of memory` no Kokoro e comprova troca automática para MIT Piper com áudio WAV válido.
5. **Checksum de Pacote SQLite e Sync Idempotente (`231,5 ms`):** Gera o pacote inicial HSK 1–2 (`integrity: "ok"`), confere SHA-256 e reenvia o mesmo lote FSRS em `POST /api/mandarin/sync` duas vezes (`0` duplicatas na segunda).

## Benchmark na RTX 3070 e Aprovação nos Gates da Aldeon

Com `en-core-web-sm` e modelos locais aquecidos, o benchmark na **RTX 3070 8 GB** com `llama3.1:latest` atingiu **`1.922,9 ms`** de latência ponta a ponta (`158,3 ms` STT + `1.664,4 ms` LLM + `100,3 ms` primeiro chunk TTS; teto `3.000 ms`) e delta de **`5,501 GB`** de VRAM (teto `6,5 GB`).

Todos os **55 / 55** testes no backend (`46` CPU incluindo `test_phase7_hardening.py` + `9` GPU com roundtrip sintético nas 7 línguas e Silero VAD), `mypy` (**62 arquivos**), `uvx pip-audit` (**0 vulnerabilidades**), Web Gates 1–2 (`227` testes, `230` renders SSR, `192,3 KB gz` JS), Mobile Gate 2 (`14` testes e prebuilds iOS/Android CNG), DNS Gate 3 (`MX`/`TXT` SPF/`CNAME`) e `gitleaks` (`0` vazamentos no histórico de `speakon-services` e `speakon-mobile`) passaram na branch `develop`.
