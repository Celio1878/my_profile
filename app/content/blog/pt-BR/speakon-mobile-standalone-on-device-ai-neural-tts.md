---
title: "SpeakOn Mobile: llama.rn, whisper.rn & TTS Neural Sherpa-ONNX 100% On-Device"
slug: "speakon-mobile-standalone-on-device-ai-neural-tts"
description: "Como o SpeakOn Mobile migrou para IA de voz 100% autônoma no Expo SDK 58 com níveis GGUF/Whisper verificados por SHA-256, pacotes de voz neurais Kokoro-82M e Piper e Silero VAD adaptativo."
date: "2026-12-07"
tags: ["React Native", "Local AI", "llama.rn", "Whisper", "Neural TTS", "Offline-First", "Architecture", "Security"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Pivot Autônomo Zero-Servidor: Eliminamos pareamento LAN/QR, OAuth e permissões de câmera no Expo SDK 58 (react-native 0.88.1), persistindo sessões, 22 roleplays e cartões FSRS localmente em expo-sqlite WAL."
  - "Catálogo em 3 Níveis com SHA-256: Pacotes Apache-2.0/MIT Lite (~500,1 MiB), Balanced (~1,10 GiB) e Pro (~1,89 GiB) com verificação SHA-256 em streaming e promoção atômica .part."
  - "TTS Neural On-Device: Integração do react-native-sherpa-onnx@^0.4.4 com 8 pacotes de voz fixados por SHA-256 (Kokoro-82M Studio + 7 Piper VITS), pré-síntese em 2 estágios e fallback para vozes Enhanced do sistema."
  - "VAD Adaptativo & Guardrails de Fala: Histerese Silero VAD (0,50/0,38) com presets quick/natural/patient, supressão de eco pós-TTS em 3s, filtro de alucinações curtas e 44 testes unitários aprovados."
---

## Por Que Migramos o SpeakOn Mobile para IA 100% Autônoma no Dispositivo

O SpeakOn nasceu com um orquestrador desktop FastAPI local-first (`faster-whisper` + `Ollama` + `Kokoro-82M` + `Piper`) pareado ao celular via QR Wi-Fi ou USB `adb reverse`. Embora essa arquitetura brilhe em uma workstation RTX 3070, estudantes de idiomas praticam em deslocamentos, voos e ambientes offline onde o desktop não está acessível.

Com o **SpeakOn Mobile** (`speakon/mobile`, `com.aldeon.speakon`, Apache-2.0), transformamos o aplicativo em um **tutor de idiomas por voz 100% autônomo no dispositivo** sobre **Expo SDK 58** (`react-native 0.88.1`)—eliminando pareamento de servidor, login OAuth e permissão de câmera enquanto mantemos conversas, áudios e revisões FSRS do Estúdio de Mandarim dentro do `LocalSpeakOnDb` (`expo-sqlite` WAL + 22 roleplays embutidos).

```text
┌────────────────────────────────────────────────────────────────────────────┐
│             SpeakOn Mobile — Stack 100% Autônoma no Dispositivo            │
├────────────────────────────────────────────────────────────────────────────┤
│ Mic (PCM 16 kHz) ──► Silero VAD v6.2.0 (Histerese 0,50/0,38 + Presets)     │
│                          │                                                 │
│                          ▼                                                 │
│                  whisper.rn (Tiny / Base / Small Q5_1)                     │
│                          │ + cleanWhisperTranscript & Filtro de Eco        │
│                          ▼                                                 │
│                  llama.rn (Qwen2.5-0.5B/1.5B ou Qwen3-1.7B Q8_0)           │
│                          │ + sanitizeAssistantText & Anti-Repetição        │
│                          ▼                                                 │
│                  react-native-sherpa-onnx (Kokoro-82M / 7 Piper VITS)      │
│                  Pré-Síntese 2 Estágios ──► expo-audio / Voz Enhanced OS   │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Catálogo em 3 Níveis & Verificação SHA-256 em Streaming

Para atender desde aparelhos Android de 3 GB até flagships de 8 GB+ mantendo integridade criptográfica de ponta a ponta, `src/models/catalog.ts` fixa **7 artefatos imutáveis no Hugging Face** (revisão de commit + hash SHA-256 de 64 caracteres) em três níveis:

- **Nível Lite (`minRamGb: 3`, ~500,1 MiB):** `Qwen2.5 0.5B Instruct (Q4_K_M)` (`491.400.032` bytes, Apache-2.0) + `Whisper Tiny Multilingual (Q5_1)` (`32.152.673` bytes, MIT). Aparelhos abaixo de 4,5 GB de RAM usam modo sequencial de memória com 4 threads.
- **Nível Balanced (`minRamGb: 5`, ~1,10 GiB):** `Qwen2.5 1.5B Instruct (Q4_K_M)` (`1.117.320.736` bytes, Apache-2.0) + `Whisper Base Multilingual (Q5_1)` (`59.707.625` bytes, MIT).
- **Nível Pro (`minRamGb: 8`, ~1,89 GiB):** `Qwen3 1.7B (Q8_0 High Precision)` (`1.834.426.016` bytes, Apache-2.0) + `Whisper Small Multilingual (Q5_1)` (`190.085.487` bytes, MIT).
- **VAD Compartilhado (~864 KB):** `Silero VAD v6.2.0` (`ggml-silero-v6.2.0.bin`, `885.098` bytes, MIT) compartilhado entre os três níveis.

### Hashing sem OOM (`streamingSha256.ts` & `modelManager.ts`)

Carregar um GGUF de 1,8 GB na RAM do JavaScript para calcular hash causa OOM imediato. `computeFileSha256Streaming` prioriza `file.digest("SHA-256")` nativo em background e recorre a leituras assíncronas em blocos de 1 MiB via `@noble/hashes/sha2.js` cedendo o event loop entre blocos.

Cada download valida `1,15×` de espaço livre em disco, grava em `.part` com suporte a pausa/retomada/cancelamento, executa a fase `"verifying"` contra o SHA-256 fixado (apagando artefatos corrompidos) e promove atomicamente para `Paths.document/speakon-models/`. Importações locais aceitam apenas arquivos cujo SHA-256 coincida com o catálogo.

---

## 2. TTS Neural On-Device & Gerenciador de Pacotes de Voz (`react-native-sherpa-onnx`)

Vozes nativas do sistema variam drasticamente entre fabricantes Android e frequentemente falham em tons do Mandarim ou prosódia do espanhol. Integramos **`react-native-sherpa-onnx@^0.4.4`** atrás de uma fronteira isolada (`src/engine/neuralTtsEngine.ts`, `src/models/voiceCatalog.ts`, `src/models/voicePackManager.ts`, `src/engine/ttsService.ts`):

- **8 Pacotes de Voz Fixados por SHA-256 (`VOICE_PACKS`):**
  - **Kokoro-82M Studio (`kokoro-int8-multi-lang-v1_0`, ~126,2 MB, Apache-2.0):** Síntese neural multilíngue em inglês e mandarim com 7 locutores (`af_heart`, `af_bella`, `am_michael`, `bf_emma`, `zf_xiaobei`, `zf_xiaoni`, `zm_yunjian`).
  - **7 Pacotes MIT Piper VITS (~67 MB cada):** Vozes dedicadas para inglês (`en_US-lessac`), espanhol (`es_ES-davefx`), mandarim (`zh_CN-huayan`), português brasileiro (`pt_BR-faber`), alemão (`de_DE-thorsten`), italiano (`it_IT-paola`) e francês (`fr_FR-siwis`).
- **Extração Segura & Concorrência:** O `VoicePackManager` verifica `TurboModuleRegistry.get("SherpaOnnx") != null`, exige `2,4×` de espaço livre para extrair `.tar.bz2` em `Paths.document/speakon-voices/<packId>`, valida `.onnx`, `tokens.txt` e `.onnx.json`, e descarrega o motor nativo antes de remover qualquer pacote. O `NeuralTtsEngine` serializa chamadas via mutex e gera WAVs temporários PCM16 de 24 kHz em `Paths.cache/speakon-tts/`.
- **Pré-Síntese em 2 Estágios & Fallback OS (`OnDeviceTtsService`):** Conforme o LLM gera tokens, `extractReadySentences` alimenta uma fila FIFO carimbada por geração. Enquanto `expo-audio` reproduz o WAV atual, o serviço pré-sintetiza a próxima frase com intervalo de 120 ms. Sem pacote neural instalado, `rankOsVoicesForLanguage` escolhe a melhor voz Enhanced/Premium/Neural do sistema via `expo-speech` com proteção contra NPE de `getVoices` no Android.

---

## 3. Silero VAD Adaptativo & Guardrails Anti-Alucinação

Conversas em modo Mãos Livres falham quando o tutor interrompe pausas de raciocínio ou transcreve o próprio áudio do alto-falante.

1. **Histerese & Presets de Paciência (`vadPure.ts` & `vadSession.ts`):**
   - `OnDeviceVadSession` captura PCM 16 kHz (janelas de `4096` amostras / 256 ms) com pré-roll de 12 frames, mínimo de 400 ms e teto de 20 s.
   - O Silero VAD aplica histerese dupla (`0,50` para entrada / `0,38` para continuação, com fallback RMS `0,02`/`0,015`).
   - Os presets **`quick`** (`1000 ms` / `1350 ms` curto), **`natural`** (`1500 ms` / `2100 ms`) e **`patient`** (`2300 ms` / `2800 ms`) interpolam linearmente entre `1800–4500 ms` de fala para evitar cortes em frases breves.
2. **Guardrails Determinísticos (`speechGuards.ts`):**
   - `cleanWhisperTranscript` remove marcações e 11 alucinações conhecidas em clipes curtos (`< 1,5s`).
   - `isLikelySelfEcho` bloqueia eco do alto-falante nos `0–3000 ms` após o TTS quando a sobreposição passa de `0,72` (bigramas CJK ou palavras latinas).
   - `sanitizeAssistantText` remove blocos `<think>` e tokens de controle e recupera `"reply"` até de JSON truncado, enquanto `isEchoedTutorReply` (Jaccard `>= 0,85`) e `isRepetitiveTutorReply` (janela de 4 turnos) evitam respostas repetitivas nos 7 idiomas.

---

## 4. Polimento Edge-to-Edge, Alinhamento 16 KB ELF & Verificação

- **Conformidade Nativa:** Configurado com `expo-build-properties` (`NDK 27.1.12297006`, split `arm64-v8a` para Play Store), garantindo alinhamento **16 KB ELF** em `llama.rn`, `whisper.rn`, `react-native-sherpa-onnx` e `@shopify/react-native-skia`.
- **Teclado & Barra de Abas:** Pré-carregamento de `Ionicons.font`, `tabBarIconStyle` `52×30`, `tabBarHideOnKeyboard: true` e `react-native-keyboard-controller@1.25.0` (Dock colapsável e `AppKeyboardToolbar` opaca).
- **Verificação:** `tsc --noEmit` (`0` erros) e `bun test` (**44 testes unitários aprovados em 10 arquivos**).
