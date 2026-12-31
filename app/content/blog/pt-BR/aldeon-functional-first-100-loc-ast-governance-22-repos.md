---
title: "Functional-First, <= 100 LOC e Governança AST: Padronizando 22 Repositórios nas Leis 6-8 da Aldeon"
slug: "aldeon-functional-first-100-loc-ast-governance-22-repos"
description: "Como a Aldeon padronizou 22 repos nas Leis 6-8: refatoração funcional, teto de 100 linhas, validadores AST Python/TS e CI em 6 passos."
date: "2026-12-31"
tags: ["Architecture", "Functional Programming", "Code Quality", "Governance", "Security", "Automation", "Open Source"]
tldr:
  - "Ecossistemas multi-repo assistidos por IA derivam para arquivos gigantes e wrappers OOP com estado se os limites não forem validados automaticamente no CI."
  - "A Lei 7 (Funções Acima de Classes) guiou a refatoração de 30 arquivos no videon-services convertendo serviços, middlewares e fakes em fábricas create_* com handles @dataclass sem métodos tipados via Protocol."
  - "A Lei 8 (Máximo de 100 LOC por arquivo de código) garante módulos coesos com catraca de legado, validados por AST em Python (validate_structure.py) e TypeScript (validate-structure.ts)."
  - "A Lei 6 trava o ciclo de entrega em 6 passos (Gitleaks -> testes/AST/budgets -> docs/MEMORY.md -> Conventional Commits -> develop -> main) no CI $0 de 5 pilares em 22 repositórios."
lang: "pt-BR"
author: "Célio Vieira"
---

# Functional-First, <= 100 LOC e Governança AST: Padronizando 22 Repositórios nas Leis 6-8 da Aldeon

Agentes de IA aceleram a entrega de recursos em uma ordem de grandeza — e aceleram a degradação estrutural na mesma velocidade. Sem travas automáticas, uma única semana transforma um orquestrador FastAPI limpo ou um workspace React em arquivos de 1.500 linhas cheios de classes com estado difíceis de revisar e testar.

No final de dezembro de 2026 (`d24e3f2`, `7bd1a9c`, `5c718b5`, `5597834`), codificamos as **Leis de Engenharia 6–8** nos 22 repositórios da Aldeon — e as espelhamos diretamente no `professional_profile`.

```text
Lei 6: Entrega em 6 Passos  Gitleaks → Testes/AST/Budgets → Docs/MEMORY.md → Commit → develop → main
Lei 7: Funções > Classes    Closures create_*() + handles @dataclass/Protocol sem métodos
Lei 8: Teto <= 100 LOC      Limite rígido em arquivos novos + catraca no legado
```

## 1. Lei 7: Funções Acima de Classes em Produção (Refatoração `videon-services`)

Hierarquias OOP escondem dependências em `self`, dificultam dublês de teste e estimulam gerenciadores monolíticos. O commit `7bd1a9c` refatorou **30 arquivos** no `videon-services` para um modelo estritamente funcional:

- **Lógica Sem Estado e Builders:** Funções puras de módulo (ex.: `build_master_command`, `build_clip_segment_command`, `build_atempo_filter`).
- **Serviços com Estado como Closure Factories:** Fábricas encapsulam locks, caches e clientes em closures e retornam structs `@dataclass` sem métodos com campos tipados via `Protocol`:
  - `create_vram_stage_manager()` → `VRAMStageHandle`
  - `create_durable_job_queue()` → `DurableJobQueueHandle`
  - `create_ollama_director_provider()` → `LLMProviderHandle`
  - `create_pna_middleware()` / `create_strict_origin_middleware()` → middlewares async FastAPI
  - `create_fake_media_runner()` → fakes funcionais leves com overrides opcionais
- **Exceções Estritas de Framework:** `class` só é permitida onde exigida pelo runtime (`SQLModel`, Pydantic `BaseModel` / `BaseSettings`, subclasses de `Exception`, `Protocol` e `@dataclass`/`TypedDict`/`NamedTuple` sem métodos em Python; `extends Error` ou ErrorBoundary `Component` em TypeScript).

## 2. Lei 8: Máximo de 100 Linhas por Arquivo de Código

Restrições claras criam fronteiras modulares melhores que guias de estilo. Todo arquivo autoral (`.py`, `.ts`, `.tsx`, `.js`, `.jsx`, `.go`, `.tf`, `.css`, `.sh`) passa a respeitar **`<= 100` linhas**:

- **Teto Rígido em Novos Arquivos:** Nenhum novo arquivo de código pode ultrapassar 100 linhas. A extração da baía `Thumbnails Studio` no VideOn dividiu o `ExportDrawerTab` em 11 componentes enxutos e 4 hooks, cada um legível em uma única tela.
- **Catraca Progressiva no Legado:** Arquivos antigos acima de 100 LOC recebem um teto travado para impedir crescimento, sendo divididos progressivamente quando alterados.
- **Isenções Explícitas:** Lockfiles, JSONs gerados (`app/content/generated/`), `openapi.json`, `LICENSE`/`NOTICE` e documentação Markdown (governada pelo limite `< 20 KB` do MemOn).

## 3. Validadores Automáticos de AST e Estrutura

Regras em Markdown só funcionam quando o CI falha de forma explícita. Mantemos dois validadores rápidos e gratuitos:

1. **Auditoria AST Python (`videon/services/scripts/validate_structure.py`):** Percorre `app/` e `tests/` com o módulo `ast` nativo, bloqueando qualquer `ClassDef` fora das exceções, métodos em schemas/dataclasses e chamadas `shell=True`.
2. **Auditoria Estrutural TypeScript (`professional_profile/scripts/validate-structure.ts`):** Com menos de 100 linhas, varre `app/`, `scripts/` e `tests/`, barra classes proibidas, exige `<= 100` LOC em arquivos novos e trava o legado via `scripts/structure-legacy-caps.json`.

Ambos rodam dentro do **CI de 5 pilares a $0** ao lado de `gitleaks` v8.30.1 (SHA-256), `actionlint` v1.7.12, `bun audit` / `pip-audit` e do teto `< 20.000` bytes do MemOn.

## 4. Lei 6: Ciclo Obrigatório de Entrega em 6 Passos

Toda alteração nos 22 repositórios segue exatamente a mesma sequência determinística:

1. Auditar diffs e rodar `gitleaks detect` + `gitleaks protect --staged`.
2. Passar testes, linters, typechecks, validadores AST/estrutura, build e budgets de perf/SEO/SSR.
3. Atualizar `README.md`, `ARCHITECTURE.md`, specs de API, guias e `MEMORY.md` (`< 20 KB`).
4. Criar Conventional Commits atômicos em `develop`.
5. Enviar `origin develop` (executando o CI de 5 pilares).
6. Fazer merge de `develop` em `main`, enviar `origin main` (disparando deploys protegidos) e retornar a `develop`.

O retorno é concreto: diffs menores, revisões rápidas, fakes previsíveis e zero deriva arquitetural mesmo com múltiplos repositórios evoluindo em paralelo.
