---
title: "SwanGo Mobile: Arquitetando um Cockpit Financeiro Nativo com Expo 58, Skia e SQLite"
slug: "swango-mobile-expo-skia-sqlite-finance-cockpit"
description: "Como levamos o controle financeiro zero-mock, o motor universal Posso Comprar?, a apuração DARF 6015 e os workspaces compartilhados do SwanGo para iOS e Android nativos com Expo SDK 58, gráficos GPU em Skia, SQLite WAL e isolamento biométrico."
date: "2026-12-06"
tags: ["React Native", "Expo", "Skia", "SQLite", "FinTech", "Security", "Architecture"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Além de Rastreadores Estáticos: Um Cockpit de Telemetria Cinética

Levar uma plataforma analítica intensa como o **SwanGo** (`aldeon.app/swango`) para iOS e Android exige muito mais do que empacotar telas web em WebView. No celular, o usuário registra despesas em movimento, arrasta o dedo por projeções de 12 meses para enxergar o peso de compras parceladas, lê QR Codes PIX ou boletos na câmera e valida uma compra em dois segundos antes de passar o cartão.

Para tornar o **SwanGo Mobile** leve, responsivo e utilizável offline sem sacrificar rigor quantitativo, construímos uma arquitetura 100% nativa baseada no **Expo SDK 58** (`react-native 0.88.1`, React 19 e New Architecture), renderização vetorial em GPU via **@shopify/react-native-skia** e banco local **SQLite em modo WAL**.

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                SwanGo Mobile (Shell Nativo iOS & Android)                 │
│  Cockpit 4 Abas + Orb Central • Gráficos Skia GPU (Orb/Runway/Radar)      │
│  Teclado Háptico • Câmera PIX/Boleto/Share • Leitura em Áudio TTS         │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
┌─────────────────────────────────┐     ┌──────────────────────────────────┐
│  Cofre Local SQLite (Modo WAL)  │     │    Sync Cloud Dedicado SwanGo    │
│  `accounts` • `budget_envelopes`│     │    Supabase PostgreSQL (RLS)     │
│  `recurring_bills` • `goals`    │◄───►│    Migration 003 (sa-east-1)     │
│  `cashflow_entries` (parcelas)  │     │    Cloud Run (`swango-services`) │
│  Início Limpo R$ 0,00 (ZeroMock)│     │    1.076+ Ativos Gold do dbt     │
└─────────────────────────────────┘     └──────────────────────────────────┘
```

---

## 1. Controle Financeiro Pessoal Centrado em Caixa Real e Ciclos de Cartão

Em vez de esconder dados em tabelas densas, o **SwanGo Mobile** expõe telemetria acionável em quatro pilares sincronizados:

- **Orb de Pulso Financeiro em 3 Anéis (`FinancialPulseOrb`)**: Desenha simultaneamente na GPU em Skia a cobertura de caixa livre, o nível da reserva de emergência e a utilização dos cartões de crédito, alternando modos com resposta háptica.
- **Runway Interativo de 12 Meses (`RunwayScrubberChart`)**: Projeta mês a mês a evolução do caixa livre líquido cruzada com o compromisso de parcelas (`1x–24x`) e contas recorrentes. Durante o gesto de arraste (`onPanResponderGrant` / `Release`), o gráfico trava temporariamente a rolagem do `ScrollView` (`scrollEnabled={!isScrubbing}`) para garantir suavidade absoluta.
- **Ciclos de Fatura & Melhor Dia de Compra**: Calcula automaticamente os dias restantes para fechamento e vencimento com base no `closing_day` e `due_day`, indicando o **Melhor Dia de Compra** (`closing_day + 1`) e o percentual comprometido do limite.
- **Envelopes de Orçamento & Recorrências**: Mede o ritmo de gasto da categoria (`spent_pct` contra percentual decorrido do mês) em anéis Skia individuais e detecta despesas recorrentes ao longo de 2+ meses para cadastro rápido.
- **Metas Indexadas a Macroindicadores**: Projeta prazos e rendimentos mensais de metas financeiras atreladas ao CDI líquido (`82,5%` pós-IR), SELIC ou IPCA+ vindos da camada Gold do pipeline `dbt`.

---

## 2. Paridade Matemática Determinística Offline e Online

Todos os motores executam deterministicamente no dispositivo em TypeScript (com `@noble/hashes` para SHA-256 síncrono em Hermes e Bun):

1. **Motor Universal "Posso Comprar?"**: Analisa compras de bens, serviços, imóveis, ações/FIIs na B3, criptoativos e ações nos EUA contra dívidas no rotativo, reserva protegida e cálculo de Valor Presente Líquido comparando desconto à vista no PIX versus parcelamento descontado pelo CDI líquido.
2. **Risco Pré-Ordem, Impostos e Stress Test**: Calcula impacto em Volatilidade/Beta/Sharpe, concentração setorial (HHI), matriz de correlação, isenção mensal de R$ 20 mil em ações swing (DARF 6015), Lei 14.754 e cenários de choque (SELIC/Dólar/Crash + comparativo Lump Sum vs. DCA).
3. **Integridade Encadeada & Backups `.swango.json`**: Votos em propostas de investimento e links compartilhados usam assinaturas SHA-256 encadeadas (`computeChainedVoteHash`) e máscaras LGPD (`full_brl`, `percentage_masked`, `scores_only`).

---

## 3. Segurança Nativa em Hardware, Keystore Fragmentado e Véu de Privacidade

Dados financeiros pessoais exigem proteção rigorosa na camada do sistema operacional:

- **Adaptador `expo-secure-store` em Blocos**: Tokens JWT gerados pelo Sign in with Apple ou Google Sign-In frequentemente ultrapassam o limite nativo de `2.048 bytes` do Keystore. Nosso adaptador divide, grava, remonta e remove chaves em fatias determinísticas de `1.800 bytes` sem perda silenciosa de sessão.
- **Blindagem no App Switcher & Lock Biométrico**: Ao monitorar transições do `AppState`, o app aplica `BlurView` imediato antes da captura de miniatura do sistema operacional e exige Face ID / Biometria ao retornar quando habilitado pelo usuário.
- **Véu de Privacidade Instantâneo**: Um toque no cabeçalho (ou gesto de agitar o aparelho) oculta valores monetários (`R$ •••••`) globalmente no componente `MoneyText` e sincroniza o estado mascarado diretamente com os widgets nativos de tela inicial via nosso Expo Config Plugin (`withSwanGoWidget.js`).
- **Superfície Mínima de Permissões**: A permissão de microfone (`android.permission.RECORD_AUDIO`) é explicitamente bloqueada no `app.config.ts`, mantendo apenas câmera/galeria sob demanda para QR Codes PIX, boletos e recibos comprimidos.

---

## 4. Disciplina de Validação Multi-Plataforma

Cada versão candidata passa por portões automatizados estritos:

- **Tipagem Estrita & Suíte Unitária**: `bun run typecheck` (`strict: true`) e 21 testes unitários no Bun cobrindo persistência em SQLite em memória (`bun:sqlite`), parsing de BR Code PIX e boletos de 47 dígitos, importação OFX/CSV/SINACOR, cálculo de DARF e primitivas Skia.
- **Conformidade Android 15 (16 KB ELF Page Alignment)**: Compilado nativamente via `npx expo prebuild` e NDK `27.1.12297006` para `arm64-v8a`, acompanhado de varredura `gitleaks` com zero vazamentos e sincronização automatizada de metadados bilíngues e assinaturas na App Store Connect.
