---
title: "SpeakOn Fase 4: Cliente Mobile Expo 57 em CNG Puro, Cache Offline com expo-sqlite e Pareamento LAN/USB"
slug: "speakon-phase-4-expo-cng-mobile-sqlite-offline-voice"
description: "Construindo o SpeakOn Mobile com Expo SDK 57 em CNG puro (com.aldeon.speakon), plugin CommonJS withLocalNetwork, pós-instalação Skia no Bun, cache offline SQLite WAL e streaming de voz WebSocket a 16 kHz."
date: "2026-12-04"
tags: ["Expo", "React Native", "TypeScript", "SQLite", "Android", "iOS", "SpeakOn", "Mobile"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Geração Nativa Contínua (CNG) Sem Diretórios Nativos no Git

Manter um repositório mobile Expo limpo e reproduzível exige deixar `android/` e `ios/` fora do controle de versão sem abrir mão da validação nativa completa a cada alteração. Na **Fase 4** do **SpeakOn**, implementamos o cliente mobile open-source (`Celio1878/speakon-mobile`, `com.aldeon.speakon`) com **Expo SDK 57**, **Expo Router** e **TypeScript estrito**.

O repositório permanece em CNG puro: o CI valida `npx expo prebuild --clean` para Android e iOS em cada push, enquanto a verificação local no Linux compila o APK nativo de debug completo antes de remover os diretórios gerados.

## Armadilhas Reais do Build Nativo e Rede Local

Três detalhes concretos de tooling moldaram a configuração nativa com Bun e `@expo/config`:

1. **Plugin de Rede Local em CommonJS (`plugins/withLocalNetwork.js` + `.d.ts`):** O `@expo/config` transpila `app.config.ts`, mas carrega módulos locais (`./plugins/...`) diretamente no Node sem suporte nativo a TypeScript. Escrever `withLocalNetwork` em CommonJS `.js` com um `.d.ts` correspondente garante execução perfeita no `tsc --noEmit`, `bun test` e Expo Prebuild—configurando `android:usesCleartextTraffic="true"` no Android e `NSAllowsLocalNetworking`, serviço `_http._tcp` e descrições de microfone/câmera no iOS.
2. **Binários Pré-Compilados do Skia no Bun (`trustedDependencies`):** Como o Bun bloqueia scripts `postinstall` por padrão, `scripts/install-libs.js` de `@shopify/react-native-skia` não copiava `libskia.a`, quebrando o CMake Android. Adicionar `"@shopify/react-native-skia"` em `trustedDependencies` no `package.json` restaurou a biblioteca estática (`24 MB` em `arm64-v8a`) e manteve `bun install --frozen-lockfile` verde com zero dependências bloqueadas.
3. **Arquitetura e Memória no Gradle:** O plugin `expo-build-properties` restringe ABIs Android a `["arm64-v8a", "x86_64"]` e define `org.gradle.workers.max=4`, evitando contenção de RAM em builds nativos locais.

## Cache Offline em `expo-sqlite` Desacoplado para Testes Reais

Importar `expo-sqlite` diretamente em módulos compartilhados puxa `react-native/index.js`, cujo `import typeof *` em Flow quebra o parser do `bun test`. Em vez de depender de mocks frágeis, separamos a camada de dados:

- **`src/storage/offlineCache.ts`:** Contém o schema SQLite em modo WAL e queries (`cached_profile`, `cached_sessions`, `cached_turns`, `cached_analytics`, `sync_meta`) sobre uma interface mínima `SqliteDriver`.
- **`src/storage/sqliteCache.ts` e `src/__tests__/sqliteCache.test.ts`:** O app móvel injeta `expo-sqlite`, enquanto os testes rodam contra `bun:sqlite` real verificando persistência offline e remoção em cascata (`ON DELETE CASCADE`).
- **`src/storage/secureStore.ts`:** Armazena URL do desktop, tokens rotativos e credenciais do dispositivo (`X-SpeakOn-Device`) exclusivamente no cofre criptografado `expo-secure-store`.

## Pareamento QR/LAN/USB, Login Sem Senha e Áudio Bidirecional

- **Descoberta Local (`app/pair.tsx` e `src/lib/serverUrl.ts`):** Aceita leitura de QR (`speakon://pair?u=http://<lan-ip>:8000&c=<code>`), endereços LAN RFC1918 manuais e USB via `adb reverse tcp:8000 tcp:8000` (`http://127.0.0.1:8000`), rejeitando hosts públicos em HTTP sem TLS e medindo latência de `/health`.
- **Autenticação Sem Senha (`app/login.tsx`):** Exibe código OTP de 6 dígitos por e-mail sempre e habilita Apple Sign-In e Google Sign-In dinamicamente conforme capacidades do build e `/api/auth/providers`, sem nenhum campo de senha no código-fonte.
- **Voz Push-to-Talk e Mãos-Livres (`src/audio/voiceTransport.ts`):** Une gravação `.m4a` via `expo-audio`, streaming PCM16 a 16 kHz por WebSocket com `@siteed/audio-studio` e interrupção instantânea (`{ type: "cancel" }`), alternância entre alto-falante e auricular (`shouldRouteThroughEarpiece`), Pinyin colorido por tom e modais de correções gramaticais e pontuação por palavra.

## Verificações, APK Nativo e CI Verde

- **Tipos e Testes:** `tsc --noEmit` concluiu com **0 erros** e `bun test` aprovou **11 / 11 testes (77 asserções)** cobrindo URLs seguras, paridade 100% EN/PT-BR, tons de Pinyin, segurança estática, transformações nativas e cache SQLite real.
- **Prebuild e Build Android:** `npx expo prebuild --platform ios --no-install --clean` e `android --no-install --clean` geraram configurações íntegras; `./android/gradlew -p android assembleDebug` executou **754 tarefas** em 8 minutos gerando um `app-debug.apk` nativo de **189 MB**, seguido pela limpeza dos diretórios nativos.
- **E2E Ao Vivo e CI Público:** Fluxo ponta a ponta validado contra o orquestrador local + Mailpit (login OTP, `parsePairingUri()`, `POST /api/pairing/claim`, `X-SpeakOn-Device` em `/api/sessions` e `/api/analytics/streak`, além de rotação de refresh token). No GitHub (`Celio1878/speakon-mobile` na branch `develop`), **Gitleaks Secret Scan** (`47442115455`) e **CI** (`47442115428`) finalizaram verdes com zero vazamentos.

Na próxima etapa (**Fase 5**), construiremos o backend do **Estúdio de Mandarim** em `speakon/services/app/mandarin/` com datasets verificados por checksum, currículo bilíngue de fundamentos, serviços `jieba`/`pypinyin`/`OpenCC`, motores de IA, agendador FSRS e pacote offline SQLite.
