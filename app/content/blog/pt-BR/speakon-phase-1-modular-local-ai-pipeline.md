---
title: "SpeakOn Fase 1: Pipeline Modular de IA Local Abaixo de 1,3s e 6 GB de VRAM na RTX 3070"
slug: "speakon-phase-1-modular-local-ai-pipeline"
description: "Construindo o pipeline modular STT -> LLM -> TTS + VAD do SpeakOn com faster-whisper, Ollama, Kokoro-82M, Piper MIT e Silero VAD dentro de 8 GB de VRAM."
date: "2026-12-04"
tags: ["AI", "Local AI", "FastAPI", "Ollama", "Whisper", "TTS", "SpeakOn", "Reliability"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Medindo Co-Residência Real em 8 GB de VRAM em Vez de Estimar

Executar um pipeline completo de conversação por voz (`faster-whisper -> Ollama -> Kokoro/Piper + Silero VAD`) simultaneamente em uma única **RTX 3070 de 8 GB** parece simples no papel até que medições reais no hardware revelem exatamente onde estão os gargalos de memória e latência.

Na **Fase 1** do **SpeakOn**, estruturamos interfaces `Protocol` limpas em `app/stt/`, `app/llm/`, `app/tts/` e `app/vad/`, fizemos o cache local dos pesos open-source e criamos um benchmark automatizado com NVML e medição ponta a ponta (`scripts/bench_turn.py`) que guiou melhorias concretas na arquitetura.

## Arquitetura: Protocolos Plugáveis, Pesos Compartilhados e Offload em CPU

Cada estágio de IA fica isolado atrás de um protocolo estrito em `app/*/base.py`, com fakes determinísticos em `tests/fakes.py` para que o GitHub Actions execute todos os testes de contrato sem GPU:

1. **STT (`app/stt/faster_whisper.py`):** Decodifica áudio de navegador e mobile (`WAV`, `WebM`, `Opus`, `M4A`) para mono 16 kHz float32 em memória via PyAV (`av`) — eliminando a dependência do binário externo `ffmpeg` — e executa `faster-whisper-small` (`int8_float16`) com timestamps e confiança por palavra.
2. **LLM (`app/llm/`):** Comunica-se com o `ollama serve` do host via `httpx.AsyncClient(trust_env=False)` com schema JSON estrito (`TutorReply`), isolamento da fala do usuário em delimitadores `<user_utterance>`, uma tentativa automática de reparo JSON e validação determinística com `pypinyin` garantindo Pinyin com marcas tonais em todo turno de mandarim.
3. **Roteador TTS Multilíngue (`app/tts/`):** Compartilha uma única instância `KModel` do `Kokoro-82M` entre seis `KPipeline`s de idioma (`en`, `es`, `zh`, `fr`, `it`, `pt`) para evitar duplicar ~0,3 GB por idioma, segmenta pontuação CJK (`。！？`) e latina sem quebrar interjeições curtas, armazena WAVs atomicamente em disco via SHA-256 e usa **Piper** em CPU como primário para alemão (`de`) e fallback sem VRAM.
4. **VAD em Streaming (`app/vad/silero.py`):** Executa `Silero VAD` (`VADIterator`, `16 kHz`, silêncio de `600 ms`) em CPU com thread única (`0` VRAM extra na GPU).

## O Que o Benchmark na RTX 3070 Realmente Revelou

Os primeiros testes expuseram três fatos empíricos em uma workstation Linux ativa (`~0,86–1,21 GB` de VRAM já ocupados pelo desktop e `OLLAMA_MODELS` em HDD SATA):

- **Carga Fria em HDD vs. Turnos Aquecidos:** Carregar blobs GGUF do HDD levou ~50–90 segundos na primeira chamada (estourando um timeout de 45 s), enquanto `keep_alive=30m` manteve os turnos seguintes rápidos. Elevar `SPEAKON_LLM_TIMEOUT_SEC` para `120.0` eliminou timeouts na carga inicial.
- **Co-Residência `qwen3.5-fast:9b` vs. `llama3.1:latest`:** Dividindo a GPU com `faster-whisper-small` e `Kokoro`, o `qwen3.5-fast:9b` (`6,2 GB`) precisou enviar `35%` das camadas para a RAM da CPU, levando o turno a `6,68 s` (`7,27 GB` totais). Já o `llama3.1:latest` (`4,9 GB`, `num_ctx=4096`, `num_predict=180`) permaneceu `88%` na GPU e entregou **latência total sem cache de `1.212,7 ms`** (`stt: 142,3 ms`, `llm: 988,1 ms`, `tts: 82,3 ms`) com **delta de VRAM do SpeakOn de `5,882 GB`** (`7,088 GB` de pico). O SpeakOn adota `llama3.1:latest` como padrão de voz em tempo real e mantém `qwen3.5:9b` e `qwen3.5-fast:9b` para mandarim e análises profundas no Studio.
- **Compatibilidade de Fonemas no Piper MIT `2023.11.14-2`:** Para manter o repositório Apache-2.0 livre do pacote GPL-3.0 `piper-tts >= 1.3`, fixamos o binário standalone MIT arquivado `2023.11.14-2` (verificado por SHA-256) e identificamos que ele aborta (`Phonemes must be one codepoint`) em modelos ONNX mais recentes com ditongos multicaractere. Selecionar vozes MIT de codepoint único em `rhasspy/piper-voices` garantiu síntese estável nos sete idiomas.

## Segurança, Confiabilidade e Verificação

- **Proteção contra Prompt Injection e Resiliência:** Entradas de transcrição são sanitizadas dentro de `<user_utterance>`, validadas contra o schema `TutorReply` e protegidas por circuit breakers (5 falhas / 30 s em `app/core/resilience.py`), timeouts por estágio e retentativas com `tenacity`.
- **Descoberta Segura de CUDA:** `app/core/cuda.py` resolve bibliotecas `nvidia.cublas` e `nvidia.cudnn` do virtualenv via `LD_LIBRARY_PATH` e `RTLD_GLOBAL`, mantendo pesos em `SPEAKON_HF_HOME` e caches fora do Git.
- **Resultados:** `18/18` testes unitários em CPU (`ruff`, `mypy --strict` e checagem OpenAPI) e `9/9` testes de GPU e round-trip sintético nos 7 idiomas (`en`, `es`, `zh`, `pt`, `de`, `it`, `fr`, além de `Silero VAD`) passaram na RTX 3070.
