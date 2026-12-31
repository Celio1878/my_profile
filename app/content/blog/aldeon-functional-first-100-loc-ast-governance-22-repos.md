---
title: "Functional-First, <= 100 LOC, and AST Governance: Standardizing 22 Repositories Under Aldeon Laws 6-8"
slug: "aldeon-functional-first-100-loc-ast-governance-22-repos"
description: "How Aldeon standardized 22 repos on Laws 6-8: functions-over-classes refactors, <= 100 LOC caps, Python/TS AST validators, and 6-step CI delivery."
date: "2026-12-31"
tags: ["Architecture", "Functional Programming", "Code Quality", "Governance", "Security", "Automation", "Open Source"]
tldr:
  - "AI-assisted multi-repo ecosystems drift toward god-files and stateful OOP wrappers unless structural boundaries are enforced mechanically in CI."
  - "Law 7 (Functions Over Classes) drove a 30-file refactor in videon-services converting behavior, middleware, and fake classes into create_* closure factories returning zero-method @dataclass handles typed with Protocol."
  - "Law 8 (Max 100 LOC per authored source file) enforces clean single-responsibility modules with legacy ratchets, verified automatically by Python AST (validate_structure.py) and TypeScript (validate-structure.ts) checks."
  - "Law 6 locks a 6-step delivery lifecycle (Gitleaks -> tests/AST/budgets -> docs/MEMORY.md -> Conventional Commits -> develop -> main) inside $0 5-pillar CI across all 22 repos."
lang: "en"
author: "Célio Vieira"
---

# Functional-First, <= 100 LOC, and AST Governance: Standardizing 22 Repositories Under Aldeon Laws 6-8

AI coding agents accelerate feature delivery by an order of magnitude—and accelerate structural drift at the exact same speed. Left unchecked, a single sprint quietly turns a clean FastAPI orchestrator or React workspace into 1,500-line god-files wrapped in stateful classes that are hard to review, slow to navigate, and risky to test.

In late December 2026 (`d24e3f2`, `7bd1a9c`, `5c718b5`, `5597834`), we codified **Engineering Laws 6–8** across all 22 Aldeon repositories—and mirrored them directly inside `professional_profile`.

```text
Law 6: 6-Step Delivery      Gitleaks → Tests/AST/Budgets → Docs/MEMORY.md → Commit → develop → main
Law 7: Functions > Classes  create_*() closures + zero-method @dataclass/Protocol handles
Law 8: <= 100 LOC Cap       Hard ceiling on new files + no-growth ratchet on legacy files
```

## 1. Law 7: Functions Over Classes in Production (`videon-services` Refactor)

Stateful OOP hierarchies hide dependencies inside `self`, complicate test doubles, and encourage monolithic managers. Commit `7bd1a9c` refactored **30 files** in `videon-services` to a strict functional-first model:

- **Stateless Logic & Builders:** Pure top-level module functions (e.g., `build_master_command`, `build_clip_segment_command`, `build_atempo_filter`).
- **Stateful Services as Closure Factories:** Factories encapsulate locks, caches, and clients inside closures and return zero-method `@dataclass` handle structs whose callable fields are typed via `Protocol`:
  - `create_vram_stage_manager()` → `VRAMStageHandle`
  - `create_durable_job_queue()` → `DurableJobQueueHandle`
  - `create_ollama_director_provider()` → `LLMProviderHandle`
  - `create_pna_middleware()` / `create_strict_origin_middleware()` → FastAPI async middleware
  - `create_fake_media_runner()` → lightweight functional test doubles with optional overrides
- **Narrow Framework Carve-Outs Only:** `class` is permitted strictly where mandated by runtime contracts (`SQLModel`, Pydantic `BaseModel` / `BaseSettings`, `Exception` subclasses, `Protocol`, and zero-method `@dataclass`/`TypedDict`/`NamedTuple` in Python; `extends Error` or React `Component` ErrorBoundaries in TypeScript).

## 2. Law 8: Max 100 Lines Per Authored Source File

Constraints produce better module boundaries than style memos. Every authored source file (`.py`, `.ts`, `.tsx`, `.js`, `.jsx`, `.go`, `.tf`, `.css`, `.sh`) now targets **`<= 100` lines**:

- **Hard Cap on New Files:** No new source file may exceed 100 lines. For example, VideOn's `Thumbnails Studio` extraction broke `ExportDrawerTab` down into 11 crisp UI components and 4 hooks, each single-purpose and immediately readable in one screen.
- **Progressive Ratchet on Legacy Files:** Existing legacy files over 100 LOC are pinned to a ceiling rather than rewritten gratuitously. When touched, logic is extracted outward—never piled in.
- **Explicit Exemptions:** Machine-generated lockfiles, compiled `app/content/generated/` JSONs, `openapi.json`, immutable `LICENSE`/`NOTICE`, and Markdown docs (governed separately by MemOn's `< 20 KB` ceiling).

## 3. Machine-Enforced AST & Structure Gates

Rules in Markdown only work when CI fails loudly on drift. We run two lightweight zero-cost validators:

1. **Python AST Audit (`videon/services/scripts/validate_structure.py`):** Walks `app/` and `tests/` with Python's built-in `ast` module, blocking any non-carve-out `ClassDef`, any behavior method on a dataclass/schema, and any `shell=True` subprocess call.
2. **TypeScript Structure Audit (`professional_profile/scripts/validate-structure.ts`):** Under 100 lines itself, it scans `app/`, `scripts/`, and `tests/`, blocks disallowed `class` declarations, enforces `<= 100` LOC on every new file, and validates legacy files against `scripts/structure-legacy-caps.json`.

Both run directly inside our **$0 5-pillar CI** alongside SHA-256 verified `gitleaks` v8.30.1, `actionlint` v1.7.12, `bun audit` / `pip-audit`, and the MemOn `< 20,000`-byte ceiling.

## 4. Law 6: Mandatory 6-Step Post-Change Lifecycle

Every change across all 22 repositories concludes with the same deterministic sequence:

1. Audit diffs and run `gitleaks detect` + `gitleaks protect --staged`.
2. Pass tests, linters, typechecks, structure/AST validators, build, and perf/SEO/SSR budgets.
3. Sync affected `README.md`, `ARCHITECTURE.md`, API specs, guides, and `MEMORY.md` (`< 20 KB`).
4. Create atomic Conventional Commits on `develop`.
5. Push `origin develop` (running 5-pillar CI).
6. Merge `develop` into `main`, push `origin main` (triggering gated deploys), and return to `develop`.

The payoff is measurable: smaller diffs, faster reviews, predictable test fakes, and zero architectural drift even when multiple repositories evolve in parallel.
