---
title: "SpeakOn Fase 2: Orquestrador Desktop com SQLite WAL, OTP sem Senha e Voz via WebSocket com Barge-In"
slug: "speakon-phase-2-desktop-orchestrator-sqlite-wal-auth"
description: "Construindo o orquestrador FastAPI da Fase 2 do SpeakOn: SQLite WAL + Alembic, autenticação sem senha via Mailpit e OAuth JWKS, pareamento LAN X-SpeakOn-Device, voz em tempo real e backups atômicos."
date: "2026-12-04"
tags: ["FastAPI", "SQLite", "Security", "Auth", "WebSockets", "SpeakOn", "Reliability", "Docker"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Transformando um Pipeline de IA em um Servidor Local-First de Produção

Um pipeline de voz só deixa de ser protótipo quando persiste sessões com segurança, autentica clientes sem armazenar senhas, isola dispositivos da rede local e sobrevive a quedas ou restaurações sem perder integridade.

Na **Fase 2** do **SpeakOn**, implementamos o orquestrador FastAPI completo em `speakon-services` (`develop`), unindo SQLite em modo WAL, migrações Alembic, três métodos de autenticação sem senha, endpoints REST e WebSocket de voz, métricas de aprendizado e CLI de backup/restauração.

## Persistência & Schema: SQLite WAL, Chaves Estrangeiras e Alembic

Todos os dados do estudante permanecem localmente na máquina sem exigir banco em nuvem:

1. **Pragmas WAL e Integridade (`app/core/db.py`):** Toda conexão SQLite aplica `PRAGMA journal_mode=WAL`, `PRAGMA foreign_keys=ON`, `PRAGMA busy_timeout=5000` e `PRAGMA synchronous=NORMAL`, garantindo permissão `0700` no diretório de dados.
2. **Schema SQLModel & Alembic (`alembic/versions/0001_phase2_initial_schema.py`):** Modelagem completa para `User`, `AuthIdentity`, `EmailOtpCode`, `AuthSession`, `PairedDevice`, `ConversationSession`, `MessageTurn`, `GrammarCorrection`, `PronunciationScore`, `RoleplayPreset` e `UserSettings`, com exclusão em cascata (`DELETE /api/me`) apagando registros e arquivos de áudio.
3. **Catalog Seeder Determinístico (`app/sessions/seeds.py`):** O comando `speakon seed` carrega **22** cenários de roleplay idempotentes para os idiomas Tier 1 (`en`, `es`, `zh`) e Tier 2 (`pt`, `de`, `it`, `fr`).

## Autenticação sem Senha e Isolamento de Dispositivos na LAN

Não existe campo de senha em nenhum modelo, rota ou log do SpeakOn:

- **E-mail + Código OTP de 6 Dígitos (`app/auth/`):** Códigos gerados com `secrets`, protegidos com HMAC-SHA256 derivado de `SPEAKON_SECRET_KEY`, limite de 5 tentativas por código e rate limiting por IP e e-mail. Por padrão, `docker compose up -d mailpit` sobe o Mailpit (`127.0.0.1:1025` / `8025`) para replicação local a custo zero, com envio opcional via Resend quando configurado.
- **Sign in with Apple e Google guiados por `.env` (`app/auth/oauth.py`):** Configurar `SPEAKON_APPLE_CLIENT_ID` ou `SPEAKON_GOOGLE_CLIENT_IDS` ativa os provedores dinamicamente em `GET /api/auth/providers`, validando tokens via JWKS.
- **Rotação de Refresh Token com Revogação de Família:** Cada renovação invalida o refresh token anterior; qualquer tentativa de reuso revoga toda a família de sessões.
- **Guarda de Rede Local (`LANDeviceAuthMiddleware`):** Chamadas em loopback funcionam diretamente para a interface web local, enquanto qualquer acesso via LAN (`speakon run --lan`) exige um segredo pareado `X-SpeakOn-Device` emitido via `POST /api/pairing/devices` (com QR Code no terminal para Wi-Fi local ou `adb reverse`).

## Pipeline de Voz, Pronúncia e Barge-In

Tanto `POST /api/sessions/{id}/turn` quanto `/ws/sessions/{id}/voice` executam o fluxo completo localmente:

- Uploads de áudio são lidos em streaming até o limite configurado em `SPEAKON_MAX_AUDIO_BYTES` (`413 Payload Too Large` se exceder), passam por `STTProvider`, cálculo heurístico de pronúncia (`app/pipeline/pronunciation.py`), `LLMProvider`, síntese fatiada por sentença no `TTSProvider` e gravação atômica em `SPEAKON_DATA_DIR/audio/`.
- `GET /api/audio/{turn_id}` valida propriedade do usuário e suporta requisições HTTP `206 Partial Content` (`Range`) para reprodução contínua no navegador e no mobile.
- No WebSocket, o servidor emite eventos ordenados (`stt.final`, `llm.reply`, metadados `tts.chunk` seguidos de frames binários WAV e `turn.done`), enquanto um frame `barge_in` interrompe a geração em andamento instantaneamente.

## Quatro Armadilhas Reais Encontradas na Validação

1. **Validação estrita de fuso horário no `sqlmodel==0.0.50`:** Passar `datetime.utcnow()` sem timezone para colunas `UTCDateTime()` gera `ValueError: Datetime values must have timezone information`. Padronizar `utc_now()` com `datetime.now(UTC)` resolveu o erro em toda a base.
2. **Instância ORM desanexada em middleware ASGI:** Ler `device.id` após fechar o bloco `with Session(engine) as db:` gerava `DetachedInstanceError`. Extrair o ID escalar ainda dentro da sessão eliminou a falha.
3. **Pool de conexões SQLite após `os.replace` no restore:** Mesmo usando backup atômico `sqlite3.Connection.backup()` + `os.replace`, conexões antigas no pool continuam apontando para o inode anterior substituído. Executar `engine.dispose()` após a restauração força a reabertura imediata do arquivo restaurado.
4. **Interpolação global de variáveis no Docker Compose:** Definir `${SPEAKON_POSTGRES_PASSWORD:?...}` em um serviço marcado com `profiles: ["postgres"]` fazia `docker compose up -d mailpit` falhar mesmo sem subir o Postgres. Usar `${SPEAKON_POSTGRES_PASSWORD:-}` libera o fluxo SQLite + Mailpit sem atrito e mantém a falha rápida caso o container do Postgres seja iniciado sem senha.

## Verificação e Critérios de Qualidade

- **Análise Estática e Contrato OpenAPI:** `ruff check`, `ruff format --check` e `mypy app` (`54` arquivos) passaram sem erros; `scripts/export_openapi.py --check` confirmou sincronia exata com o `openapi.json`.
- **Suíte de Testes:** `uv run pytest -m "not gpu" -v` aprovou **30 / 30** testes de contrato em CPU, autenticação/segurança, WebSocket com barge-in, métricas e backup/restauração (`9` testes de GPU desselecionados na execução em CPU).
- **Ciclo Real de CLI e E2E ao Vivo:** Migração idempotente (`alembic upgrade head`), `speakon seed` (22 cenários), `speakon backup` com manifesto SHA-256 + `speakon restore`, e servidor `uvicorn` real (`/health/ready` `200` com RTX 3070 + Ollama + SQLite WAL) entregando um código OTP de 6 dígitos no Mailpit e autenticando `/api/me`.
- **Varredura de Segredos e CI:** `gitleaks protect --staged`, `gitleaks detect` em todo o histórico e GitHub Actions (`CI` e `Gitleaks Secret Scan` em `develop`) aprovados.

Próximo passo na **Fase 3**: construir a interface web consolidada em `aldeon/app/src/routes/speakon/` com zero código de backend na camada web.
