---
title: "PostHub v2: Reconstruindo um Estúdio Social para 5 Redes como Orquestrador Desktop Zero-Cloud"
slug: "posthub-v2-zero-cloud-local-first-desktop-orchestrator"
description: "Como aposentamos 77 recursos AWS e relays na Vercel para reconstruir o PostHub em Apache-2.0 como orquestrador local FastAPI + SQLite WAL com Ollama, FLUX.1-schnell e WebGPU."
date: "2026-12-13"
tags: ["Local AI", "Architecture", "Open Source", "Local-First", "Ollama", "Diffusers"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Aposentamos 77 recursos Terraform na AWS e os 3 relays /api/postshub/* na Vercel em favor de um orquestrador estrito 127.0.0.1:8010 em FastAPI + SQLite WAL."
  - "O roteamento Ollama em duas vias (llama3.1:latest rápido vs qwen3.5:9b profundo + visão CLIP) roda com trust_env=False, think=false e num_ctx=4096 em 8 GB de VRAM."
  - "Modelos Diffusers Apache-2.0 (FLUX.1-schnell NF4 e Sana_Sprint) liberam o Ollama via keep_alive=0 antes da geração e limpam torch.cuda.empty_cache() ao concluir."
  - "O console web React Router 7 conecta por Private Network Access em allowlist ou entra em Modo Rascunho Offline com rascunhos em IndexedDB e WebGPU sob demanda."
---

## Por Que Descomissionamos a Arquitetura em Nuvem

Em outubro de 2026, o **PostHub** (`aldeon.app/postshub`) nasceu como um pipeline serverless na AWS com Step Functions, DynamoDB, KMS e EventBridge. Em dezembro de 2026, o uso real evidenciou dois atritos estruturais para uma ferramenta aberta de publicação:

1. **Atrito Multi-Conta e Imposto de Assinatura:** Qualquer criador que quisesse apenas redigir e publicar artigos técnicos no LinkedIn, X, Substack, Facebook e Instagram herdava bancos em nuvem, telas de login e paywalls.
2. **Complexidade de Fronteira em Relays:** Mesmo um relay SSR intermediário sem estado na Vercel fazia tokens sociais transitarem por uma infraestrutura de terceiros a cada disparo.

Entre 9 e 13 de dezembro de 2026, descomissionamos toda a infraestrutura AWS (`77` recursos Terraform) e os relays `/api/postshub/*` na Vercel, reconstruindo o PostHub sob licença **Apache-2.0** como um **estúdio 100% gratuito, sem login, zero-cloud e local-first**, seguindo o mesmo padrão de loopback do [SpeakOn](/pt/blog/speakon-phase-2-desktop-orchestrator-sqlite-wal-auth).

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Console Web Zero-Cloud (React Router 7 na Vercel · aldeon.app/postshub) │
│ • Zero relays /api/postshub/*   • Cliente OpenAPI tipado (desktopSchema)│
│ • Modo Rascunho Offline (IndexedDB só para rascunhos — ZERO tokens)     │
│ • WebGPU sob demanda (@mlc-ai/web-llm) + Estúdio de Capas <canvas>      │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTP Loopback (http://127.0.0.1:8010)
                                │ PrivateNetworkAccessMiddleware + StrictOrigin
┌───────────────────────────────▼─────────────────────────────────────────┐
│ Orquestrador Desktop (FastAPI + SQLite WAL · posts/services)            │
│ • Cofre OS Keyring + Fernet 0600   • APScheduler (AWAITING_APPROVAL)    │
│ • Ollama em Duas Vias (llama3.1 + qwen3.5:9b + CLIP, trust_env=False)   │
│ • RAG Local BM25 + 3-gramas & Crítico Editorial Híbrido 0–100           │
│ • Capas Pillow 0 MB + FLUX.1-schnell NF4 / Sana_Sprint opcionais em GPU │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Gateway Loopback Estrito (`127.0.0.1:8010`) e Console Sem Relays

Em vez de expor servidores na rede local ou intermediar chamadas sociais pela Vercel, a interface web conversa exclusivamente com `http://127.0.0.1:8010` usando um contrato gerado por `openapi-typescript` (`desktopSchema.d.ts`).

Para evitar bloqueios de Private Network Access (PNA) no Chromium e proteger contra CSRF em localhost ou ataques de *DNS rebinding*, `app/core/middleware.py` combina dois middlewares Starlette dedicados:

```python
class PrivateNetworkAccessMiddleware(BaseHTTPMiddleware):
    """Send Access-Control-Allow-Private-Network: true strictly to allowlisted origins."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        origin = request.headers.get("origin")
        if (
            origin
            and origin in self._allowed_origins
            and request.headers.get("access-control-request-private-network") == "true"
        ):
            response.headers["Access-Control-Allow-Private-Network"] = "true"
        elif "access-control-allow-private-network" in response.headers:
            del response.headers["access-control-allow-private-network"]
        return response
```

Em paralelo, o `StrictOriginMiddleware` bloqueia qualquer `Origin` fora da allowlist (`aldeon.app`, `postshub.aldeon.app`, `localhost`) com erro `403 forbidden_origin` nas rotas `/api/*` (exceto `/api/oauth/callback/`).

Quando alguém acessa `aldeon.app/postshub` sem o orquestrador desktop ativo, a interface entra em **Modo Rascunho Offline**: rascunhos, feeds RSS, RAG Local, pontuação do Crítico Editorial e exportação de capas em `<canvas>` funcionam localmente em `IndexedDB` (com WebGPU opcional via `@mlc-ai/web-llm`), mantendo publicação ao vivo e armazenamento de credenciais desativados até o loopback conectar.

---

## 2. Roteamento Ollama em Duas Vias Dentro de 8 GB de VRAM

Rodar modelos locais em sequência dentro de uma RTX 3070 de 8 GB revelou três regras operacionais críticas:

1. **Sempre configurar `trust_env=False` no `httpx`:** Variáveis `HTTP_PROXY` / `HTTPS_PROXY` do sistema interceptam `127.0.0.1:11434` e falham com `400 Direct IP access is not allowed`.
2. **Passar `"think": false` e `num_ctx=4096` no Qwen3.5:** Sem `"think": false`, o `qwen3.5:9b` emite blocos de raciocínio que quebram JSON Schema, enquanto `num_ctx=8192` vaza KV cache para a RAM do sistema.
3. **Evitar troca de modelos no meio do lote:** Alternar entre `qwen3.5:9b` (`6,6 GB`) e `llama3.1:latest` (`4,9 GB`) dentro de um mesmo lote para 5 redes causa trocas de disco acima de 3 minutos.

Por isso, o `OllamaLLMProvider` divide o fluxo em duas vias:
- **Via Profunda (`qwen3.5:9b` / `qwen3.5-fast:9b`):** Mantém um único modelo aquecido durante todo o lote multicanal (LinkedIn, X, Facebook, Instagram, Substack) e processa Visão-para-Post nativa via CLIP em capturas de tela e diagramas.
- **Via Rápida (`llama3.1:latest`):** Atende refinamentos interativos (`/api/ai/refine`), criação de ganchos A/B, prompts de capa e reparos pontuais do Crítico.

---

## 3. Estúdio Local de Capas e Troca Limpa de VRAM (`FLUX.1-schnell` NF4 & `Sana_Sprint`)

Para manter pureza absoluta de licença **Apache-2.0**, o PostHub rejeita pesos não comerciais como `SDXL-Turbo`. Toda instalação traz o **Estúdio de Capas Pillow de 0 MB** (`16:9` `1024×576`, `1:1` `1024×1024`, `4:5` `896×1120` em 6 temas), além de um extra opcional de GPU (`uv sync --extra ai`):

| ID do Backend | Modelo no Hugging Face | Licença | Passos e Perfil de VRAM |
| :--- | :--- | :--- | :--- |
| `pillow` | Motor nativo de tipografia `DejaVuSans` | Apache-2.0 | `0 MB` VRAM, < 100ms em CPU |
| `sana_sprint` | `Efficient-Large-Model/Sana_Sprint_0.6B_1024px_diffusers` | Apache-2.0 | Difusão rápida em 2 passos (~`3,5 GB` VRAM) |
| `flux_schnell_nf4` | `black-forest-labs/FLUX.1-schnell` (4-bit NF4) | Apache-2.0 | Alta fidelidade em 4 passos (~`6,2 GB` VRAM) |

Como `qwen3.5:9b` e `FLUX.1-schnell` NF4 não cabem juntos em 8 GB de VRAM, o `LocalCoverGenerator` executa uma **liberação determinística de VRAM**:

```python
# Antes de carregar o Diffusers local:
await evict_ollama()  # Envia keep_alive: 0 para /api/generate e /api/chat
# Executa Diffusers com enable_model_cpu_offload()
# Após gerar a imagem:
gc.collect()
torch.cuda.empty_cache()
```

---

## 4. Cron Local com APScheduler e Aprovação Segura

O agendamento automático roda localmente via `LocalScheduleManager` (APScheduler). Em vez de disparar rascunhos diretamente para seguidores, execuções agendadas param por padrão em **`AWAITING_APPROVAL`**. O usuário revisa a nota do Crítico Editorial (`0–100`), escolhe entre 3 ganchos A/B ou habilita publicação automática opcional apenas acima de uma pontuação mínima (`auto_publish_min_score`, desativado por padrão, mínimo `85`).

---

## Verificação e Portões de Qualidade

- **Orquestrador Desktop (`posts/services`):** `21/21` testes CPU + `1/1` teste ao vivo em GPU RTX 3070, `uv run ruff check .`, `uv run mypy app` (`--strict`) e `gitleaks` limpos.
- **Console Web Zero-Cloud (`aldeon/app`):** Zero rotas `/api/postshub/*`, `218/218` testes em `bun test`, `biome lint`, `tsc`, `verify:ssr` (`232` renders SSR), `perf:budget:strict` e `verify:seo` (`24/24`) aprovados.

*Próximo na série: [Inteligência de Conteúdo On-Device: Passes por Plataforma, RAG na Voz do Criador, Crítico Editorial & SmolVLM2](/pt/blog/on-device-content-intelligence-rag-critic-mobile-vlm).*
