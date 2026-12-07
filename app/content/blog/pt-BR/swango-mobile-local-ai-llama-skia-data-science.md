---
title: "SwanGo Mobile Data & AI: llama.rn no Dispositivo, Data Science em Skia GPU e Finanças Privadas a Custo Zero"
slug: "swango-mobile-local-ai-llama-skia-data-science"
description: "Como transformamos o SwanGo Mobile em um cockpit financeiro 100% Dados & IA local e gratuito, combinando motor estatístico de 0 MB, modelos GGUF via llama.rn verificados por SHA-256, OCR multimodal com SmolVLM2, Ollama em LAN e 5 gráficos GPU em Skia v2.14."
date: "2026-12-06"
tags: ["React Native", "Local AI", "llama.rn", "Skia", "Data Science", "FinTech", "Privacy"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Por Que IA Financeira Pessoal Precisa Rodar Localmente a R$ 0,00 de Tokens

Lançar um produto de finanças pessoais focado em IA sobre APIs pagas em nuvem cria dois problemas estruturais imediatos: custo variável por token que corrói planos gratuitos e exposição de saldos, faturas e hábitos de consumo para servidores de terceiros.

No **SwanGo Mobile** (`swango/mobile`, Expo SDK 58 + `react-native 0.88.1`), projetamos um **Cockpit Financeiro 100% Dados & IA** em que projeções estatísticas, detecção de anomalias, auto-categorização, respostas do Copiloto CFO e leitura de cupons fiscais executam **localmente a R$ 0,00/mês em tokens de nuvem** — preservando nosso início limpo em **R$ 0,00 (Zero-Mock)** e o **Véu de Privacidade**.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│          SwanGo Mobile — Pilha Tripla de Dados & IA 100% Local            │
├────────────────────────────────────────────────────────────────────────────┤
│ Camada 1 (0 MB Instant.) : Sankey, Mapa de Calor 35d, Monte Carlo 1.000   │
│                            trajetórias P10/P50/P90, Anomalias MAD, Radar  │
│                            de Assinaturas, Naive Bayes + TF-IDF Online    │
├────────────────────────────────────────────────────────────────────────────┤
│ Camada 2 (llama.rn GGUF) : Qwen3-1.7B-Q8_0 (1,71 GB), Qwen2.5-1.5B (1,04  │
│                            GB), SmolVLM2-500M Vision OCR + mmproj (521 MB)│
│                            — downloads verificados por SHA-256            │
├────────────────────────────────────────────────────────────────────────────┤
│ Camada 3 (Ollama na LAN) : Ponte opcional em rede privada (/api/tags e    │
│                            /api/chat) protegida por withLocalNetworkOllama│
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Camada 1: Data Science Instantâneo (`0 MB`) & ML Auto-Adaptativo

Nenhum usuário deveria esperar o download de gigabytes de pesos neurais para extrair inteligência do próprio orçamento. A cada atualização no SQLite local, `src/engines/dataScience.ts` e `src/engines/autoCategorizer.ts` executam em TypeScript puro sem rede:

- **Simulação Monte Carlo Determinística (`1.000` trajetórias)**: Modela 12 meses de caixa livre sob volatilidade realista de receitas e gastos variáveis, gerando bandas `P10` (estresse), `P50` (mediana) e `P90` (otimista) e probabilidade exata de déficit. No laboratório *What-If*, ajustes de meta de economia recalculam tudo a 60fps.
- **Cascata MoM e Outliers por Z-Score Modificado (`MAD`)**: Mede variações mês contra mês utilizando Desvio Absoluto Mediano (*Median Absolute Deviation*) para evitar que uma compra extraordinária distorça o alerta de deriva orçamentária.
- **Radar de Vazamentos & Resumo Semanal em Áudio**: Identifica cobranças recorrentes, reajustes silenciosos em assinaturas e desvios recorrentes, alimentando o **Playbook Semanal** com leitura em voz nativa (`expo-speech`) direto na tela inicial.
- **Auto-Categorizador Online (Naive Bayes + TF-IDF)**: Tokeniza descrições em PT-BR e EN durante o Lançamento Rápido e na importação de OFX/CSV. Quando o usuário corrige uma categoria sugerida, `learnFromUserFeedback` grava probabilidades atualizadas no SQLite WAL (`merchant_category_priors`), evoluindo com o histórico real da pessoa.

---

## 2. Cinco Novos Dashboards em Skia GPU (`v2.14`) no Insights Data Lab

Na nova aba **Insights** (`app/(tabs)/insights.tsx`), cinco componentes vetoriais renderizados na GPU via `@shopify/react-native-skia` transformam lançamentos em leitura imediata:

1. **`CashflowSankeySkia`**: Fitas Bezier cúbicas (`buildSvgCubicRibbonPath`) conectando renda líquida aos fluxos de Moradia, Essenciais, Estilo de Vida, Contas Fixas, Cartões e Saldo Livre.
2. **`SpendHeatmapSkia`**: Matriz de calor de 35 dias destacando picos de fim de semana e ciclos pós-salário.
3. **`MonteCarloFanSkia`**: Polígonos contínuos de quantis `P10–P90` (`buildSvgBandPolygonPath`) com gesto de varredura tátil que trava o scroll pai (`onScrubStateChange`) durante o arraste.
4. **`VarianceWaterfallSkia`**: Gráfico em cascata isolando categorias que puxaram o orçamento para cima ou para baixo no mês.
5. **`NetWorthAndHealthSkia`**: Velocímetro em 5 fatores de Saúde Financeira (Reserva, Taxa de Poupança, Comprometimento, Cartões e Estabilidade) combinado à curva de patrimônio de 6 meses.

Como o Skia `v2.14` adota instâncias imutáveis de `SkPath` na New Architecture, toda geometria passa por builders SVG puros em `src/components/skia/skiaPath.ts` via `Skia.Path.MakeFromSVGString`.

---

## 3. Camadas 2 e 3: `llama.rn`, Pesos Apache-2.0 com SHA-256, Vision OCR e Véu de Privacidade

Para perguntas abertas e leitura de notas fiscais, o SwanGo combina inferência C++ embarcada via `llama.rn@0.13.0-rc.13` com ponte opcional para Ollama na rede local:

- **Catálogo GGUF Verificado Criptograficamente (`src/ai/modelCatalog.ts`)**: Modelos Apache-2.0 no Hugging Face — `Qwen3-1.7B-Q8_0.gguf` (`1.834.426.016` bytes), alternativa enxuta `Qwen2.5-1.5B-Instruct-Q4_K_M` (`1.117.320.736` bytes) e o par multimodal `SmolVLM2-500M-Video-Instruct-Q8_0.gguf` + `mmproj` (`545.593.888` bytes combinados) — validados via streaming SHA-256 antes do uso, além de importação manual de arquivos `.gguf`/`.mmproj`.
- **OCR Multimodal de Cupons Offline (`app/modals/ai-receipt.tsx`)**: Extrai estabelecimento, valor em R$, data e categoria em JSON a partir de fotos de recibos localmente, preenchendo o Lançamento Rápido e retroalimentando os priors de categorização.
- **Segurança de Rede Restrita para LAN (`plugins/withLocalNetworkOllama.js`)**: Habilita `NSAllowsLocalNetworking` no iOS e `network_security_config.xml` no Android estritamente para HTTPS global mais loopback e hosts `.local` — sem liberar tráfego HTTP aberto em texto claro.
- **Véu de Privacidade no Contexto da IA (`[PRIVACY_VEILED]`)**: Com o Véu (`R$ •••••`) ativo, `buildFinancialGroundingPacket` substitui valores monetários brutos antes de qualquer síntese ou prompt local, mantendo percentuais e saúde estrutural analisáveis sem expor saldos.

---

## 4. Navegação Centrada em Dados & IA, Planos e Validação Automatizada

- **Nova Arquitetura de Abas**: Barra inferior com `Pulse` | `Insights` | `[Orb Central: Toque Lançamento / Pressione Comando IA]` | `Control` | `Markets`, somada a atalhos persistentes no topo para **Perguntar à IA** e **Hub** (`app/hub.tsx`).
- **Camadas Gratuito vs. `swango_pro`**: O plano gratuito já inclui os 5 dashboards do Insights Data Lab, Auto-Categorizador adaptativo, Radar de Vazamentos/Anomalias, síntese de `0 MB` e 5 turnos diários no Copiloto IA Local. O **SwanGo Pro** libera chat ilimitado e resumos em áudio, OCR de cupons offline, Laboratório *What-If* Monte Carlo e importação de GGUF customizado / ponte Ollama na LAN.
- **Portões de Qualidade**: Validado com `tsc --noEmit` (`0` erros), `bun test` (**31 testes / 194 asserções** cobrindo Data Science, Naive Bayes online, catálogo GGUF/SHA-256, redação do Véu e SQLite em memória), sincronização na App Store Connect, verificação de alinhamento ELF de 16 KB para Android 15 via `expo prebuild` e varredura zero-leak (`gitleaks`).
