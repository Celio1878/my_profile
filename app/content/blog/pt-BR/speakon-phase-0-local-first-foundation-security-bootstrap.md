---
title: "Bootstrap do SpeakOn: Arquitetura Local-First, Segurança Open-Source e CI Custo Zero"
slug: "speakon-phase-0-local-first-foundation-security-bootstrap"
description: "Como estruturamos a Fase 0 do SpeakOn com repositórios públicos Apache-2.0, middleware de Private Network Access em loopback, governança com gitleaks/Terraform e CI Python em CPU."
date: "2026-12-04"
tags: ["Architecture", "Security", "Reliability", "FastAPI", "Expo", "Open Source", "SpeakOn", "Terraform"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Por que um Projeto Local-First Open-Source Exige Governança na Fase 0

Construir um tutor de idiomas por voz com IA (`STT -> LLM -> TTS`) e um Mandarin Studio totalmente gratuitos e open-source traz um paradoxo de engenharia: o produto final precisa rodar com folga em uma única GPU de desktop, enquanto os repositórios públicos (`speakon-services` e `speakon-mobile`) exigem higiene estrita contra vazamento de segredos, conformidade de licenças OSI e CI determinístico desde o primeiro commit.

Na **Fase 0**, antes de escrever uma única linha de inferência de voz ou tela de interface, estabelecemos a **Fundação Compartilhada Aldeon** (`CHILD_BOOTSTRAP_STANDARD.md` e `SERVICE_BLUEPRINT.md`) e inicializamos ambos os repositórios públicos sob Apache-2.0 com governança automatizada.

## Arquitetura: Web em Loopback, Mobile Pareado em LAN e Zero Backend na Web

O SpeakOn separa responsabilidades entre três superfícies sem duplicar estado nem violar a regra de zero backend dentro de `aldeon/app`:

1. **Portal Web Consolidado (`aldeon/app/src/routes/speakon/`):** Servido via HTTPS na Vercel, mantém zero conexões com bancos de dados ou rotas de backend. O navegador fala exclusivamente com `http://127.0.0.1:8000` (isento de bloqueio de conteúdo misto), evitando endereços IP arbitrários da rede local.
2. **Orquestrador FastAPI Desktop (`Celio1878/speakon-services`):** Escuta em `127.0.0.1:8000` por padrão e isola dependências pesadas de IA (`faster-whisper`, `kokoro`, `silero-vad`, PyTorch cu128) no extra opcional `[project.optional-dependencies].ai`. Assim, o ambiente base permanece enxuto e o GitHub Actions executa lint, `mypy --strict`, `pytest` e verificação de contrato OpenAPI em cerca de 20 segundos em runners CPU.
3. **Cliente Mobile Nativo Expo Prebuild (`Celio1878/speakon-mobile`):** Configurado com TypeScript estrito (`"strict": true`), ABIs Android de 64 bits (`arm64-v8a`, `x86_64`) e throttling de workers do Gradle (`workers.max=4`) para evitar quedas por OOM no Linux, validando a geração nativa `expo prebuild` de Android e iOS no CI.

## Segurança: Private Network Access, Portões Zero-Leak e Higiene de Licenças

Publicar repositórios abertos a partir de uma workstation com múltiplos produtos expõe armadilhas sutis de segurança e licenciamento que mitigamos logo na Fase 0:

- **Chrome Private Network Access (PNA) + Starlette 1.10+:** Quando uma página HTTPS chama `http://127.0.0.1:8000`, o Chromium envia um preflight CORS com `Access-Control-Request-Private-Network: true`. O Starlette `1.10.0` bloqueia isso por padrão com `400 Disallowed CORS private-network` se `allow_private_network=True` não estiver habilitado — e ainda envia o cabeçalho PNA mesmo para origens rejeitadas se não houver proteção externa. Combinamos `CORSMiddleware(allow_private_network=True)` com um `PrivateNetworkAccessMiddleware` externo que valida nossa allowlist de origens antes de responder `Access-Control-Allow-Private-Network: true`.
- **Varredura de Segredos e Privacidade Pré-Publicação:** Antes de rodar `gh repo create --public`, ambos os repositórios passaram pelo `gitleaks detect` (usando binário oficial verificado por SHA-256 no CI, sem actions comerciais) e por buscas de privacidade garantindo ausência de caminhos pessoais, e-mails, arquivos `.env` ou keystores no código-fonte.
- **Guardrails de Licença:** Como `piper-tts >= 1.3` (`piper1-gpl`) adotou GPL-3.0, o SpeakOn o substitui pelo binário standalone arquivado MIT `piper` `2023.11.14-2` verificado por SHA-256 (`scripts/check_models.py`), junto ao `Kokoro-82M` (Apache-2.0) e `rhasspy/piper-voices` (MIT).
- **Governança de Repositórios via Terraform:** `infra/terraform/` importa os dois repositórios no GitHub e aplica proteção de branches em `main` e `develop` (exigindo checks `ci` e `gitleaks`), alertas de vulnerabilidade e proteção contra push de segredos.

## Confiabilidade: Diagnósticos, Fixação de Dependências e Contratos OpenAPI

Operar IA local com confiabilidade começa com diagnóstico rápido do ambiente e builds reproduzíveis:

- **Diagnóstico `speakon doctor` e Bypass de Proxy:** `uv run speakon doctor` valida `uv`, `bun`, `docker`, `terraform`, `gh`, `eas`, `gddy`, `gitleaks`, `espeak-ng`, disponibilidade CUDA, escrita em `HF_HOME` e tags no Ollama via `/api/tags` sem disparar pulls automáticos. Nos testes, descobrimos que variáveis `HTTP_PROXY` do host interceptam chamadas `httpx` para `127.0.0.1:11434` (`400 Direct IP access is not allowed`), exigindo `trust_env=False` nos clientes locais do Ollama.
- **Fixação do FastAPI + OpenTelemetry:** O intervalo aberto `fastapi>=0.115.0` instalou `0.165.1` com `opentelemetry-api 1.46.0`, quebrando o `TestClient` com `TypeError` na inicialização da telemetria nativa. Fixar `fastapi>=0.115.0,<0.135.0` em `pyproject.toml` e `uv.lock` resolveu o conflito de forma determinística.
- **Detecção de Drift OpenAPI:** `scripts/export_openapi.py --check` garante no CI que `openapi.json` permaneça sincronizado antes da geração dos clientes TypeScript para web e mobile.

## Próximos Passos

Com os repositórios públicos, pipelines de CI e módulos Terraform da Fase 0 ativos e verdes, a **Fase 1** implementará o pipeline modular local (`app/stt`, `app/llm`, `app/tts`, `app/vad`) e validará o orçamento de VRAM e latência na RTX 3070.
