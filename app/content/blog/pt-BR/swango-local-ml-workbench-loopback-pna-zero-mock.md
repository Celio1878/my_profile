---
title: "ML Walk-Forward Local e Resiliência Loopback PNA: Por Dentro da Bancada Quantitativa Zero-Mock do SwanGo"
slug: "swango-local-ml-workbench-loopback-pna-zero-mock"
description: "Como projetamos a bancada de Machine Learning do SwanGo em scikit-learn e TypeScript puro, eliminamos vazamento de escala cronológica, corrigimos preflights CORS/Private Network Access e hidratamos séries reais de 90 dias sem dados fictícios."
date: "2026-12-13"
tags: ["Local AI", "Machine Learning", "DuckDB", "Data Engineering", "TypeScript", "Security"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Construímos uma bancada dupla de ML local (scikit-learn sobre DuckDB + SQLite no Desktop 127.0.0.1:8020 e paridade em TypeScript puro no Modo Navegador) com previsão walk-forward, clustering K-Means + PCA, anomalias IsolationForest e atribuição por permutação."
  - "Garantimos split cronológico estrito (75%/25%) dentro de Pipelines scikit-learn ANTES do ajuste do StandardScaler para zerar vazamento futuro em séries financeiras."
  - "Resolvemos falhas sutis entre navegador e localhost colocando PrivateNetworkAccessMiddleware por fora do CORSMiddleware, adicionando regex dinâmica de origens locais/Aldeon e tornando DuckDB/Ollama não bloqueantes no /health/ready."
  - "Corrigimos a hidratação real zero-mock preservando 90 candles diários da Binance com métricas reais de volatilidade/drawdown/Sharpe, expandindo o universo standalone para 6 ativos líquidos e permitindo auto-hidratação ao vivo sob demanda no Desktop."
---

## 1. Machine Learning Local em Duas Frentes Sem Computação na Nuvem

A maioria dos produtos financeiros trata "recursos de IA" como o envio de carteiras para uma API remota ou gráficos ilustrativos sem validação fora da amostra. No **SwanGo** (`aldeon.app/swango`), o laboratório de Engenharia de Dados, Visualização, IA & ML opera como uma bancada quantitativa auditável — **sem servidores na nuvem e sem preços sintéticos ou mockados**:

- **Motor Desktop (`127.0.0.1:8020`):** Python `scikit-learn` + `numpy` consumindo séries tratadas no `dbt-duckdb` (`swango.duckdb`) e no cache SQLite WAL (`swango.db`), acompanhado de SQL Workbench read-only e reload Medallion via SSE.
- **Motor no Navegador:** algoritmos equivalentes em TypeScript puro (`localMl.ts`: regressão linear `Ridge` fechada, `K-Means++` + PCA 2D via autovalores de Jacobi, anomalias MAD Z-Score e importância por permutação) rodando direto sobre IndexedDB e feeds públicos com CORS aberto.

Cada tela respeita transparência estatística e as regras da Resolução CVM 20 — exibindo erros fora da amostra (`MAE`, `RMSE`, `R²` e acurácia direcional frente ao baseline Naive Random Walk) em vez de recomendações imperativas de compra ou venda.

---

## 2. Eliminando Vazamento Cronológico em Séries Temporais Financeiras

Um erro frequente em protótipos de séries temporais é normalizar toda a série (`StandardScaler().fit_transform(X)`) *antes* de fatiar treino e teste. Isso vaza volatilidade e tendência futuras para o passado, inflando métricas de backtest.

Em `swango/services/src/ml/forecasting.py`, todo treinamento divide estritamente no tempo antes de qualquer padronização tocar nos dados:

```python
# Divisão cronológica estrita ANTES do fit de scalers ou regressores
split_idx = max(3, min(len(y) - 2, int(len(y) * 0.75)))
X_train, X_test = X[:split_idx], X[split_idx:]
y_train, y_test = y[:split_idx], y[split_idx:]

models = {
    "naive_random_walk": None,
    "ridge_ar": Pipeline([("scaler", StandardScaler()), ("model", Ridge(alpha=2.5))]),
    "gradient_boosting": Pipeline([
        ("scaler", StandardScaler()),
        ("model", GradientBoostingRegressor(n_estimators=60, max_depth=2, learning_rate=0.06, random_state=42)),
    ]),
}
```

O mesmo rigor governa os demais modelos da bancada:

1. **Regimes de Risco (`KMeans + PCA 2D`):** padroniza retorno, volatilidade, dividend yield, P/L limitado, Beta vs. IBOV e drawdown máximo, busca o melhor `k = 2..6` por Silhouette e projeta fronteiras em PC1/PC2.
2. **Detecção de Anomalias (`IsolationForest + MAD Z-Score`):** analisa choques de retorno em mercado e lançamentos fora de curva no fluxo de caixa pessoal (mantendo `amount_brl` como `None` quando o Véu de Privacidade está ligado).
3. **Atribuição de Fatores (`RandomForest + Permutation Importance`):** executa validação cruzada K-Fold e 12 repetições de permutação sobre Sharpe vs. CDI para ranquear quais métricas explicam a dispersão da carteira.

---

## 3. Depurando o Loopback Real: CORS, Preflights PNA e Health Probes Bloqueantes

Conectar origens HTTPS (`https://aldeon.app`) ou portas dinâmicas do Vite (`http://localhost:5174`) ao orquestrador local FastAPI (`http://127.0.0.1:8020`) expôs três falhas operacionais reais que exibiam incorretamente *"O Orquestrador Desktop ainda não respondeu nesta URL"* mesmo com o servidor conectado:

### A. A Ordem dos Middlewares Define a Segurança no Private Network Access (PNA)

A especificação Private Network Access envia um preflight `OPTIONS` com `Access-Control-Request-Private-Network: true` antes de liberar chamadas de páginas web para `127.0.0.1`:

- Listas fixas de portas (`localhost:5173`) quebravam sempre que o Vite subia na `5174`, `4173` ou via `www.aldeon.app`. Unificamos a validação em regex (`^http://(localhost|127\.0\.0\.1)(:\d+)?$|^https://([a-z0-9-]+\.)?aldeon\.app$`) compartilhada entre `CORSMiddleware`, `PrivateNetworkAccessMiddleware` e `StrictOriginMiddleware`.
- No Starlette, o **último** middleware adicionado é o **mais externo**. Quando `CORSMiddleware` ficava por fora do `PrivateNetworkAccessMiddleware`, preflights `OPTIONS` rejeitados com `400` retornavam antes de passar pelo nosso filtro, vazando cabeçalhos PNA. Posicionar `PrivateNetworkAccessMiddleware` por **fora** do `CORSMiddleware` garante `200 + PNA: true` apenas para origens autorizadas.

### B. `/health/ready` Sem Trava de Escrita no DuckDB e Probe Curto no Ollama

Abrir `duckdb.connect()` em modo escrita e rodar tentativas de 10s no Ollama dentro do `/health/ready` causava disputa de lock durante ETLs e estouro do timeout de 4s no frontend sempre que o Ollama estava parado. Tornar `check_duckdb_ready()` estritamente `read_only=True` (sem criar arquivo vazio) e limitar o `/api/tags` do `/health/ready` a uma tentativa de `2.0s` manteve a checagem rápida e determinística.

### C. Desacoplando `/health` de `/health/ready` na UI do Cockpit

Em `LocalServerCockpitBar.tsx`, condicionar a exibição a `desktopOnline && desktopDiagnostics` fazia o painel cair na mensagem *"não respondeu nesta URL"* mesmo quando `/health` já retornava conectado. Separar os estados **Conectado + Carregando Telemetria**, **Conectado + Tentar Diagnóstico Novamente** e **Offline com Motivo Exato (`timeout` / `cors_or_network` / `wrong_service`)** eliminou a contradição de vez.

---

## 4. Hidratação Real Zero-Mock: Corrigindo Histórico de 1 Ponto e Universo de 3 Ativos

Mesmo conectado, abrir a bancada ML sem ETL prévio disparava erros de amostra mínima (`Need at least 4 valid price points for BTC` e `4 assets`). Investigando os fluxos de dados encontramos três causas exatas:

1. **Descarte dos 90 Candles Diários:** o cliente navegador buscava 30 candles reais da Binance e descartava 29 deles, salvando apenas `[{ date: YYYY-MM, price }]` (**1 ponto**). Preservar todos os **90 pontos diários** e calcular volatilidade, drawdown máximo e Sharpe direto dos retornos resolveu a previsão no navegador na hora.
2. **Universo Standalone de 3 para 6 Ativos:** a recarga avulsa usava 3 ativos por padrão (`['BTC', 'ETH', 'SOL']`), abaixo dos `>= 4` exigidos por K-Means e Fatores. Expandir o padrão standalone para **6 pares líquidos** (`BTC, ETH, SOL, BNB, XRP, LINK`) e atualizar o backend para preservar **90 dias cripto + 52 semanas Yahoo** resolveu clustering e fatores sem depender de carga prévia.
3. **Auto-Hidratação Sob Demanda no Desktop:** antes do `uv run swango etl` inicial, `/v1/ml/*` retornava HTTP `422`. Agora, quando o DuckDB/SQLite ainda está vazio (e ignorando payloads antigos de 1 ponto vindos do cliente), as rotas `/v1/ml/*` hidratam cotações reais ao vivo em paralelo para o SQLite — zero dados mockados e funcionamento imediato.

Todo o pipeline passa automaticamente por **36 testes Python CPU** (`ruff` + `mypy` limpos) e **210 testes Bun** no console web com auditoria de i18n, SSR e orçamentos de bundle.
