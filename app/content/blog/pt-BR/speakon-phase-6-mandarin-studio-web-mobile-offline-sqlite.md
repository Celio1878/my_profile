---
title: "SpeakOn Fase 6: Estúdio de Mandarim na Web e Mobile, Caligrafia Skia e Pacotes SQLite Offline"
slug: "speakon-phase-6-mandarin-studio-web-mobile-offline-sqlite"
description: "Lançando o Estúdio de Mandarim no app Web React Router 7 (6 rotas SSR, hanzi-writer dinâmico, 192,3 KB gz JS) e Mobile Expo (canvas Skia 60fps, instalador SQLite com SHA-256 via expo-crypto e fila offline ts-fsrs)."
date: "2026-12-04"
tags: ["React Router", "TypeScript", "Expo", "Skia", "SQLite", "FSRS", "Mandarin", "SpeakOn"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Dois Clientes, Um Único Currículo Local-First de Mandarim

Na **Fase 6** do **SpeakOn**, entregamos as interfaces de estudo integradas aos motores criados na Fase 5 (`Celio1878/speakon-services`) tanto na **Web** (`Celio1878/aldeon.app`, commit `51c4d5a` em `develop`) quanto no **Mobile** (`Celio1878/speakon-mobile`, commit `3ca90fa` em `develop`)—com explicações bilíngues em **português brasileiro e inglês**, alternância **Simplificado / Tradicional**, Pinyin colorido por tom e ocultação progressiva (**completo -> revelação ao toque -> somente Hanzi**).

Os dois clientes compartilham exatamente o mesmo algoritmo determinístico de DTW (`strokeMatcher.ts`) e máquina de estados de Pinyin (`pinyinFade.ts`), além de integração bidirecional: qualquer turno chinês na aba **Falar** abre direto no **Dissecador** ou na **Escrita**, e qualquer frase estudada volta pronta para prática de voz (`?practice=...`).

## Estúdio Web Sem Backend no React Router 7 (`aldeon/app`)

Mantendo o isolamento estrito sem banco de dados no projeto web da Aldeon, todas as **seis** rotas sob `/speakon/studio*` (`Hub`, `Foundations`, `Write`, `Read`, `Lab` e `Review`) falam exclusivamente com o orquestrador local no desktop do usuário (`http://127.0.0.1:8000`):

- **Orçamento de Bundle Preservado:** Carregando `hanzi-writer@3.7.3` (MIT) de forma dinâmica somente nos componentes de interação e apontando o `charDataLoader` direto para `/api/mandarin/chars/{char}`, mantivemos o bundle inicial da página de entrada em **`192,3 KB gz`** de JS (teto de `220 KB`) e **`44,7 KB gz`** de CSS (teto de `45 KB`).
- **SSR e Suíte de Testes:** Todos os **230** renders de produção em SSR passaram, o Biome validou **592 arquivos** sem alertas e a suíte web chegou a **227 testes aprovados / 0 falhas (`2.311` asserções em 21 arquivos)**.

## Caligrafia Nativa em Skia e Estudo Offline com `expo-sqlite` (`speakon/mobile`)

No celular, o estudo continua funcional mesmo em modo avião:

- **Quadro Tianzige em 60fps com Skia (`SkiaHanziCanvas.tsx`):** Construído com `@shopify/react-native-skia` (`Canvas`, `Path`, `Skia`) e `PanResponder`—travando a rolagem vertical do `ScrollView` durante o traço via `onDrawStateChange`—com modos `guiado`, `fantasma` e `em branco`, feedback tátil em `expo-haptics` e busca à mão livre via DTW.
- **Conexão SQLite WAL Unificada:** Compartilhar uma única instância `createExpoSqliteDriver()` entre `MobileOfflineCache` (`sync_meta`, turnos em cache) e `MandarinOfflineStore` (cartões `ts-fsrs`, logs de revisão, tentativas de escrita, fila de IA e resultados cacheados) evita contenção entre dois escritores no SQLite.
- **Instalador de Pacote SQLite Validado por SHA-256 (`mandarinPack.ts`):** Baixa os pacotes inicial (`~2,7 MB`) ou completo (`~105 MB`) via `File.downloadFileAsync`, valida o hash SHA-256 com `expo-crypto` antes de mover o arquivo para `SQLite.defaultDatabaseDirectory/mandarin_pack.sqlite` e oferece um conjunto inicial embutido em Apache-2.0 enquanto o pacote completo não é baixado.
- **Agenda `ts-fsrs@6.0.1` Local e Sync em Delta:** As notas (`Errei`/`Difícil`/`Bom`/`Fácil`) recalculam intervalos imediatamente offline via `ts-fsrs` (`enable_fuzz: false`), enfileiram revisões, tentativas de caligrafia e pedidos de IA para o desktop e sincronizam de forma idempotente em `POST /api/mandarin/sync` assim que o aparelho reconecta.

## Verificação e Compilação Nativa

No repositório `Celio1878/speakon-mobile`, o `tsc --noEmit` fechou com **0 erros**, os testes em Bun aprovaram **14 / 14 (`131` asserções em 5 suítes com SQLite real via `bun:sqlite`)**, os `expo prebuild --no-install --clean` de iOS e Android encerraram com código `0` e o Gradle gerou o APK Android de depuração completo (**754 tarefas**, **`189 MB`** em `app-debug.apk`) com binários nativos do Skia linkados—mantendo `android/` e `ios/` fora do Git (CNG puro) e com **zero vazamentos** no `gitleaks`.
