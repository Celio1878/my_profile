---
title: "SpeakOn Fase 3: Interface Web Zero-Backend com OpenAPI Tipado, AudioWorklet e Acesso à Rede Local"
slug: "speakon-phase-3-zero-backend-web-ui-audioworklet"
description: "Integrando o SpeakOn ao React Router 7 SSR sem backend ou banco na nuvem: cliente openapi-fetch tipado, Push-to-Talk com MediaRecorder, WebSockets AudioWorklet a 16 kHz com barge-in e Private Network Access."
date: "2026-12-04"
tags: ["React Router", "TypeScript", "WebAudio", "WebSockets", "SpeakOn", "Security", "SSR", "Vercel"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Zero Backend em Nuvem, Imersão Local Completa por Voz

A maioria das aplicações web espelha cada tela em bancos hospedados e APIs tarifadas por uso. Na **Fase 3** do **SpeakOn**, consolidamos todo o ambiente web (`aldeon.app/speakon/*` e `speakon.aldeon.app`) dentro de `aldeon/app` (`develop`) com **zero rotas `api.*.ts`** e **zero requisições de SSR para localhost**.

Todas as rotas renderizam normalmente no servidor para SEO e acessibilidade, enquanto autenticação sem senha, descoberta de modelos no Ollama, turnos de voz, histórico, métricas e pareamento por QR Code conversam diretamente do navegador para o servidor FastAPI local em `127.0.0.1:8000`.

## Cliente Tipado & Hidratação Segura no React Router 7

1. **Geração de Tipos via OpenAPI (`schema.d.ts`):** Executar `openapi-typescript` contra `speakon-services/openapi.json` mantém contratos sincronizados sem DTOs duplicados à mão. Como `aldeon/app` utiliza `typescript@7.0.2`, o script `speakon:types` isola `typescript@5.8.3` sob demanda para gerar `schema.d.ts` enquanto o typecheck segue nativo no TS 7.
2. **Rotação de Sessão e Reprodução WAV Autenticada (`api/client.ts`):** O cliente sobre `openapi-fetch` coordena renovação única de refresh token em respostas `401`, enquanto `fetchAudioBlobUrl()` envia cabeçalho Bearer para reproduzir áudios privados sem expor tokens na URL.
3. **Zero Falhas de Hidratação SSR (`SpeakOnContext.tsx`):** Leituras de `localStorage` jamais ocorrem dentro de `useState(...)`; URLs e tokens locais hidratam exclusivamente dentro de `useEffect`.

## Push-to-Talk & Streaming PCM 16 kHz com AudioWorklet

O estúdio **Conversar & Aprender** oferece dois fluxos de captura de baixa latência:

- **Push-to-Talk (`lib/pttRecorder.ts`):** Captura áudio via `MediaRecorder`, renderiza barras de nível RMS em tempo real via `AnalyserNode` e envia áudio multipart para `POST /api/sessions/{id}/turn`.
- **Mãos Livres via WebSocket (`public/speakon-pcm-worklet.js` e `lib/voiceWs.ts`):** Um `AudioWorkletProcessor` faz o resampling do microfone para PCM16 mono `16000 Hz` em quadros exatos de `512` amostras (`1024` bytes) compatíveis com o Silero VAD no servidor. Os chunks WAV recebidos entram em fila no WebAudio (`WebAudioPlaybackQueue`), e **Interromper / Parar Áudio** dispara `{ type: 'cancel' }` parando a reprodução imediatamente.

## Idiomas em Dois Níveis, Pinyin Tonal & Guardrails de Segurança

- **Seletor Tier 1 & Tier 2:** Destaca **inglês**, **espanhol** e **chinês mandarim** primeiro, agrupa **português**, **alemão**, **italiano** e **francês** sob *Ver Todos os Idiomas* e inclui alternância de exibição de Hanzi e Pinyin colorido por tom além de notas gramaticais retráteis e confiança por palavra.
- **Permissões no Navegador & Roteamento (`vercel.json`):** Adiciona os redirecionamentos permanentes para `speakon.aldeon.app` e libera `Permissions-Policy: camera=(), microphone=(self), geolocation=()` apenas sob `/speakon` e `/speakon/(.*)`.
- **Sem `innerHTML`, Sem Senhas:** QR Codes de pareamento mobile rendem estritamente por meio de um elemento de imagem ligado diretamente à data URI `qr_svg_data_uri`, e `speakon.test.ts` garante ausência total de campos de senha ou rotas `api.*.ts`.

## Verificação, Orçamento de Bundle e Teste Ao Vivo

- **Typecheck, Lint e Testes:** `bun run check` aprovou `react-router typegen && tsc`, `biome lint` em **582** arquivos e **225 / 225** testes no `bun test` (paridade bilíngue AST EN/PT, SEO/GEO e segurança SSR).
- **Smoke SSR & Budget Estrito:** `bun run verify:ssr` validou integridade dos chunks e **218** renderizações SSR; `bun run perf:budget:strict` manteve `SpeakOnLandingPage` em **`188,9 KB` JS gzip** (teto `220 KB`) e **`44,4 KB` CSS gzip** (teto `45 KB`).
- **E2E Ao Vivo & Gate 3 de DNS:** Validamos preflight CORS + Private Network Access (`https://aldeon.app -> http://127.0.0.1:8012`), HTTP 200 nas 7 rotas da aplicação, login OTP sem senha via Mailpit e turnos reais em `en`, `es` e `zh` com áudio WAV e Pinyin tonal — além da resolução wildcard de `speakon.aldeon.app` com registros MX/SPF/DKIM do Resend intactos.

Próximo passo na **Fase 4**: cliente mobile nativo em `speakon/mobile/` com Expo Prebuild (CNG), cache offline em `expo-sqlite`, USB `adb reverse` e pareamento via QR em Wi-Fi local.
