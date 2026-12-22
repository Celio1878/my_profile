---
title: "Construindo o VideOn: Edição de Vídeo com IA Local-First, Cinco Receitas e Masterização Sequencial < 6,8 GB na RTX 3070"
slug: "videon-local-first-ai-video-editing-rtx3070-studio"
description: "Blueprint arquitetural do VideOn, editor de vídeo com IA 100% gratuito Apache-2.0 unindo ingestão somente leitura, sincronia FFT em NumPy, cinco receitas de edição, barreiras sequenciais < 6,8 GB na RTX 3070 e Ilha de Edição web sem backend."
date: "2026-12-18"
tags: ["Local AI", "Video Editing", "FastAPI", "FFmpeg", "RTX 3070", "Architecture", "Open Source"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "O VideOn transforma gravações 1080p do OBS e clipes de câmera em masters padrão rápidos de 1080p 60fps (com upscale opcional para 1440p 60fps), Shorts 9:16 e timelines NLE abertas 100% localmente."
  - "Um gerenciador RTX3070VRAMStageManager serializa faster-whisper, OpenCV/RapidOCR, Ollama (descarregamento keep_alive: 0), Diffusers e NVENC abaixo de 6,8 GB de VRAM."
  - "Cinco receitas de edição (gaming, code-screen, talking-head, idea-pitch e gym-workout) montam EDLs não destrutivas com undo/redo e telemetria ao vivo via WebSocket."
  - "A Ilha de Edição React Router 7 opera sem backend via loopback (127.0.0.1:8030) com headers Chrome PNA, bloqueio de navegação durante o processamento e inspetor .otio offline."
---

## 1. Por Que Pós-Produção Local Exige Governança Rígida de Recursos

Editores em nuvem cobram assinaturas recorrentes, exigem upload de gigabytes em `1080p` e aprisionam timelines em formatos fechados. Porém, executar pipelines locais de IA em uma GPU de **8 GB (RTX 3070)** traz outro desafio: manter transcrição, visão computacional, um LLM diretor de 9B parâmetros e modelos de geração de imagem residentes ao mesmo tempo causa `CUDA out of memory` imediato.

O **VideOn** (`videon-services`, licença Apache-2.0) resolve os dois problemas unindo um **Orquestrador Desktop FastAPI + SQLite WAL (`127.0.0.1:8030`)** a uma **Ilha de Edição web sem backend (`aldeon.app/videon/studio`)**. Os arquivos em `VIDEON_MEDIA_ROOTS` são lidos estritamente em modo somente leitura—sem duplicação ou mutação—enquanto toda carga de GPU passa por barreiras sequenciais de VRAM.

---

## 2. Ingestão Somente Leitura, Rotação e Sincronia FFT em NumPy Puro

Todo projeto começa pela indexação não destrutiva (`POST /api/projects/{id}/scan`):

- **Leitura de Fluxos e Rotação:** O `ffprobe` extrai resolução, `avg_frame_rate`, metadados de rotação (garantindo que vídeos verticais de celular mantenham proporção correta) e múltiplas faixas de áudio do OBS (`mic`, `game`, `desktop`, `bgm`).
- **Proxies 720p e Formas de Onda RMS:** Um cache LRU com cota configurável (`VIDEON_SCRATCH_MAX_GB`) gera proxies `720p` H.264 e picos RMS de 200 amostras servidos com streaming HTTP `206 Range`.
- **Sincronia Sub-Frame (< 10 ms):** O VideOn extrai áudio mono `16 kHz` e executa correlação cruzada via FFT em NumPy (`compute_audio_lag_ms`), alinhando múltiplas câmeras e microfones sem depender de bibliotecas C++ pesadas.

---

## 3. Barreira Sequencial de VRAM na RTX 3070 (`< 6,8 GB`)

Todas as etapas pesadas de `POST /api/projects/{id}/direct` e `/export` executam dentro do `RTX3070VRAMStageManager` protegido por `asyncio.Lock` e descarregamento explícito:

```python
async with vram.stage("stt_bilingual", estimated_vram_gb=1.6, unload_cb=stt_provider.unload):
    stt_res = await stt_provider.transcribe(primary_asset.source_path)

async with vram.stage("vision_roi", estimated_vram_gb=1.1, unload_cb=vision_analyzer.unload):
    vision_res = await vision_analyzer.analyze(primary_asset.source_path, archetype=archetype_val)

async with vram.stage("ollama_director", estimated_vram_gb=5.8, unload_cb=llm_provider.unload):
    plan = await llm_provider.plan_edit(...)
```

Entre cada estágio, `keep_alive: 0` remove os pesos do Ollama da GPU e `torch.cuda.empty_cache()` libera a memória fragmentada. Caso os extras opcionais `[ai]` não estejam instalados, fallbacks baseados em `silencedetect` e `scdet` do FFmpeg mantêm todo o fluxo operacional.

---

## 4. Cinco Receitas de Edição e Padrão Rápido `1080p60`

Em vez de cortes genéricos por silêncio, o VideOn adapta montagem EDL, LUTs `.cube`, áudio e Shorts `9:16` para cinco perfis de conteúdo:

1. **`gaming`:** Picos de energia sonora e movimento, auto-ducking do áudio do jogo sob o microfone e Shorts `9:16` em tela dividida.
2. **`code-screen`:** Auto-zoom via `RapidOCR` + diff de quadros, PiP dinâmico evitando cobrir o código, cards de código e nitidez `Spline + cas` (preservando fontes monoespaçadas sem artefatos de Real-ESRGAN).
3. **`talking-head`:** Cortes de silêncio e vícios com `Silero VAD` + `faster-whisper`, punch-in zooms de ênfase e LUT quente para tons de pele.
4. **`idea-pitch`:** Estruturação gancho -> problema -> insight -> conclusão com cards conceituais SVG/PNG nativos.
5. **`gym-workout`:** Detecção contínua de séries ativas (com fallback rawvideo em escala de cinza no FFmpeg), remoção automática de caminhadas e pausas de descanso, montagem multiclipe, cama sonora de academia em `-12 dB` + BGM opcional em loop, LUT `gym_grit` e Shorts `9:16` com rastreamento por centroide de movimento.

A saída padrão é **`1080p 60fps`** para renderização ágil 1:1 com a fonte, mantendo **`1440p 60fps`** como opção para tiers superiores de bitrate VP9/AV1 no YouTube.

---

## 5. UX na Ilha de Edição: Telemetria ao Vivo e Proteção de Rota

Processamentos locais de vídeo e IA podem levar dezenas de segundos. A Ilha de Edição React Router 7 protege o estado do usuário com três camadas:

- **WebSocket Pré-Estágio:** `DurableJobQueue.start_stage()` publica cada etapa via `/ws/jobs` antes de iniciar a execução, alimentando o banner global `ProcessingProgressBanner` com cronômetro, VRAM e botão de cancelamento real do subprocesso FFmpeg.
- **Bloqueio de Abas e Navegação:** A troca de abas do estúdio é bloqueada durante jobs ativos, e `useBlocker` + `beforeunload` evitam saídas acidentais da página.
- **Handshake de Capacidades:** `/health/ready` expõe `supported_archetypes`, `supported_luts` e `default_resolution` para alertar imediatamente se o navegador estiver conectado a um servidor desatualizado.

---

*Explore o VideOn em [aldeon.app/videon](https://aldeon.app/videon) ou consulte o código Apache-2.0 em [github.com/Celio1878/videon-services](https://github.com/Celio1878/videon-services).*

*Continuação (VideOn v0.2): Veja o motor NLE no navegador, ingestão `.MOV` HDR e o Estúdio Social de Thumbnails em [VideOn v0.2: Motor NLE no Navegador e Estúdio de Thumbnails](/pt/blog/videon-browser-nle-mov-hdr-social-thumbnail-studio), e as 8 receitas declarativas em [Escalando o VideOn para 8 Receitas Declarativas de IA](/pt/blog/videon-eight-declarative-recipes-react-music-maintenance).*
