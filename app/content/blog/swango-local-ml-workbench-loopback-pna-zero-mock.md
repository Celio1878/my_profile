---
title: "Walk-Forward Local ML & Loopback PNA Resilience: Inside SwanGo's Zero-Mock Quantitative Workbench"
slug: "swango-local-ml-workbench-loopback-pna-zero-mock"
description: "How we engineered SwanGo's scikit-learn and pure-TypeScript ML Workbench, eliminated chronological scaler leakage, fixed dynamic localhost CORS/Private Network Access preflight bugs, and hydrated 90-day live Binance/Yahoo feeds without mocked data."
date: "2026-12-13"
tags: ["Local AI", "Machine Learning", "DuckDB", "Data Engineering", "TypeScript", "Security"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Added a dual-runtime Local ML Workbench (scikit-learn over DuckDB + SQLite on Desktop 127.0.0.1:8020, and pure-TypeScript parity in Standalone Browser Mode) covering walk-forward forecasting, K-Means + PCA clustering, IsolationForest anomalies, and permutation factor attribution."
  - "Enforced strict chronological train/test splitting (75%/25%) inside scikit-learn Pipelines BEFORE StandardScaler fitting to eliminate look-ahead leakage in financial time series."
  - "Resolved subtle browser-to-localhost connection bugs by ordering PrivateNetworkAccessMiddleware outside Starlette CORSMiddleware, adding dynamic localhost/domain origin regex matching, and converting DuckDB/Ollama readiness checks to non-locking read-only + 2.0s probes."
  - "Fixed zero-mock live hydration so Binance daily klines retain all 90 real candles with volatility/drawdown/Sharpe metrics, standalone crypto universes default to 6 assets (BTC, ETH, SOL, BNB, XRP, LINK), and Desktop ML routes auto-hydrate unseeded databases on demand."
---

## 1. Dual-Runtime Local Machine Learning Without Cloud Compute

Most consumer fintech products confuse "AI features" with sending user portfolio data to a cloud endpoint or returning decorative forecasts with zero out-of-sample evaluation. Inside **SwanGo** (`aldeon.app/swango`), our Data Engineering, Visualization, Local AI & ML Workbench treats personal finance and B3/crypto analytics like an auditable quantitative lab—**with zero cloud servers and zero synthetic/mock prices**:

- **Desktop Runtime (`127.0.0.1:8020`):** Python `scikit-learn` + `numpy` reading curated `dbt-duckdb` Silver/Gold series (`swango.duckdb`) and SQLite WAL cache (`swango.db`), paired with a read-only SQL Workbench and SSE Medallion ETL reload.
- **Standalone Browser Runtime:** Zero-dependency TypeScript equivalents in `localMl.ts` (`Ridge` closed-form linear regression, `K-Means++` + 2D PCA via Jacobi eigendecomposition, Robust MAD Z-Score anomalies, and leave-one-out permutation attribution) running directly over IndexedDB and CORS-open live feeds.

Every ML screen enforces statistical transparency and CVM Resolution 20 guardrails—presenting walk-forward error metrics (`MAE`, `RMSE`, `R²`, and directional accuracy against a Naive Random Walk baseline) rather than imperative buy/sell signals.

---

## 2. Eliminating Look-Ahead Leakage in Financial Time Series

A common bug in quick ML prototypes is normalizing an entire price or return series (`StandardScaler().fit_transform(X)`) *before* slicing into training and test windows. That leaks future volatility and drift statistics backward into the training fold, inflating backtest metrics.

In `swango/services/src/ml/forecasting.py`, every walk-forward forecast splits strictly chronologically before any scaler touches the data:

```python
# Strict chronological split BEFORE fitting scalers or regressors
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

We apply the exact same discipline across the remaining three ML engines:

1. **Regime Clustering (`KMeans + 2D PCA`):** Standardizes observed return, volatility, dividend yield, capped P/L, Beta vs. IBOV, and max drawdown, sweeps `k = 2..6` by Silhouette score, and projects cluster boundaries onto PC1/PC2.
2. **Anomaly Detection (`IsolationForest + MAD Z-Score`):** Audits both market return shocks and personal cashflow outliers (strictly respecting Privacy Veil so `amount_brl` stays `None` when masked).
3. **Cross-Sectional Factor Attribution (`RandomForest + Permutation Importance`):** Runs K-Fold cross-validation and 12-repeat permutation scoring over Sharpe vs. CDI proxies to rank which risk and valuation factors drive dispersion.

---

## 3. Debugging Real Loopback Pitfalls: CORS, PNA Preflights & Blocking Health Probes

Bridging a public HTTPS origin (`https://aldeon.app` or local Vite `http://localhost:5174`) to a local FastAPI orchestrator (`http://127.0.0.1:8020`) revealed three subtle operational failure modes that initially surfaced a misleading *"Desktop Orchestrator is not reachable on this URL yet"* banner even while `127.0.0.1:8020` was alive:

### A. Middleware Execution Order Matters for Private Network Access (PNA)

Chrome's Private Network Access specification sends an `OPTIONS` preflight with `Access-Control-Request-Private-Network: true` before allowing a public web origin to fetch `127.0.0.1`. Two subtleties broke dynamic origins and security tests:

- Hardcoding exact ports (`http://localhost:5173`) failed whenever Vite incremented to `5174`, `4173`, or `www.aldeon.app`. We replaced static matching with a unified helper sharing `^http://(localhost|127\.0\.0\.1)(:\d+)?$|^https://([a-z0-9-]+\.)?aldeon\.app$` across `CORSMiddleware`, `PrivateNetworkAccessMiddleware`, and `StrictOriginMiddleware`.
- In Starlette, the **last** registered middleware is **outermost**. Putting `CORSMiddleware` outside `PrivateNetworkAccessMiddleware` caused Starlette's `CORSMiddleware` to short-circuit untrusted origins with a `400` response that still carried `Access-Control-Allow-Private-Network: true`. Reordering `PrivateNetworkAccessMiddleware` **outside** `CORSMiddleware` ensures valid origins get `200 + PNA: true` while rejected preflights never leak PNA headers.

### B. Non-Blocking `/health/ready` Under DuckDB Writes & Stopped Ollama

Calling write-mode `duckdb.connect()` and multi-retry 10s Ollama health checks inside `/health/ready` caused two bugs: write lock contention during active ETL runs, and 4s frontend `/health/ready` timeouts whenever Ollama was stopped or warming up. Switching `check_duckdb_ready()` to `read_only=True` (without creating empty database files) and capping `/health/ready` Ollama `/api/tags` inspection to a single `2.0s` probe keeps readiness responses sub-second on idle machines and bounded under failure.

### C. Decoupling `/health` Reachability from `/health/ready` Telemetry

In `LocalServerCockpitBar.tsx`, gating telemetry display on `desktopOnline && desktopDiagnostics` fell through to the same `"not reachable"` fallback even when `/health` succeeded (`desktopOnline === true`)! Separating **Connected + Telemetry Loading**, **Connected + Diagnostics Retry**, and **Offline with Exact Reason (`timeout` / `cors_or_network` / `wrong_service`)** eliminated the contradictory status indicator permanently.

---

## 4. Zero-Mock Live Data Hydration: Fixing the 1-Point Crypto & 3-Asset Universe Bugs

Even when connected, newly opened ML workbenches threw minimum-sample errors (`Need at least 4 valid price points for BTC` and `Need at least 4 assets in market catalog`). Root-cause inspection uncovered three real pipeline mismatches:

1. **Discarded 90-Day Candles:** The browser Binance kline helper fetched 30 real daily candles and discarded 29 of them into a single `[{ date: YYYY-MM, price }]` point—leaving ML forecasting with `1` observation. Keeping all **90 daily** candles and computing real annualized volatility, max drawdown, and Sharpe from returns fixed Browser Forecast immediately.
2. **3 vs. 4 Minimum Assets:** Standalone market reload defaulted to 3 tokens (`['BTC', 'ETH', 'SOL']`), below K-Means and Factor Attribution's `>= 4` requirement. Expanding the standalone universe to **6 real liquid pairs** (`BTC, ETH, SOL, BNB, XRP, LINK`) and upgrading Desktop feeds from monthly buckets to **90-day daily crypto + 52-week Yahoo closes** solved standalone clustering and attribution cleanly.
3. **On-Demand Desktop Auto-Hydration:** On a fresh `swango/services` boot before `uv run swango etl`, `/v1/ml/*` routes previously returned `422`. Now, if DuckDB/SQLite is unseeded (and ignoring `< 8`-point client payloads), `/v1/ml/*` concurrently hydrates real live public quotes into SQLite on demand—Zero mock data, zero manual setup friction.

Every piece of this pipeline is verified automatically across **36 Python CPU pytest cases** (`ruff` + `mypy` clean) and **210 Bun web tests** (`tsc` + `biome` + strict SSR/SEO/bundle gates).
