---
title: "SpeakOn Fase 5: Backend do Estúdio de Mandarim, Datasets Abertos, FSRS e Pacotes SQLite"
slug: "speakon-phase-5-mandarin-studio-backend-fsrs-offline-packs"
description: "Construindo o backend do Estúdio de Mandarim em speakon-services: lockfile SHA-256 para datasets, currículo bilíngue em YAML, serviços jieba/pypinyin/OpenCC/DTW, motores Ollama em cache, replay py-fsrs e pacotes SQLite de até 5 MB."
date: "2026-12-04"
tags: ["Python", "FastAPI", "SQLite", "Mandarin", "FSRS", "Ollama", "Open Source", "SpeakOn"]
lang: "pt-BR"
author: "Célio Vieira"
---

## Isolando Datasets Copyleft do Código Apache-2.0

Os melhores recursos abertos de mandarim usam licenças heterogêneas: o Make Me a Hanzi separa definições em LGPL-3.0 (`dictionary.txt`) de traços sob a Arphic Public License (`graphics.txt`), o CC-CEDICT segue CC BY-SA 4.0 e o `complete-hsk-vocabulary` usa MIT. Na **Fase 5** do **SpeakOn** (`Celio1878/speakon-services`, branch `develop`), mantivemos `datasets/` e `data/` fora do controle de versão.

O repositório versiona apenas `datasets.lock.json` (commits e hashes SHA-256 pinados), `scripts/fetch_datasets.py`, atribuições no `NOTICE` e o currículo original bilíngue em Apache-2.0 sob `app/mandarin/content/`. O comando `speakon seed-mandarin` ingere e indexa **9.574 caracteres Hanzi** e **124.818 verbetes** (`112.195` entradas CC-CEDICT combinadas ao ranking HSK 1–6) em lotes SQLite `ON CONFLICT DO UPDATE`.

## Schema de 11 Tabelas e Currículo Bilíngue de Fundamentos

A migração `0002_phase5_mandarin_studio` adiciona 11 tabelas SQLModel ligadas a `users.id`: `HanziCharacter`, `DictionaryEntry`, `RadicalComponent`, `GrammarRule`, `GradedPassage`, `NuancePair`, `MandarinStudyItem`, `FSRSReviewLog`, `WritingAttempt`, `CompositionFeedback` e `SentenceAnalysisCache`.

Arquivos YAML originais em inglês e português (`pt-BR`) alimentam automaticamente **32 radicais Kangxi**, **19 regras gramaticais HSK 1–6** (`把/被`, `了/过/着`, `的/得/地`), **8 pares de nuances** e **4 textos graduados iniciais**, além do guia completo *Como o Mandarim Funciona* (tons, regras de sandhi, ordem dos traços e sintaxe).

## Linguística Offline, Armadilha de Sandhi e Reconhecimento DTW

Todos os serviços linguísticos em `app/mandarin/` rodam 100% offline:

- **Tons Originais Antes do Sandhi (`app/mandarin/linguistics.py`):** Ao integrar `jieba`, `OpenCC` (`opencc-python-reimplemented`, wheel puro Python sem compilação C++ no Python 3.12) e `pypinyin`, os testes revelaram um detalhe crucial: o dicionário frasal do `pypinyin` já devolve `bú` em `不是`, ocultando o 4º tom de citação antes do cálculo de sandhi. Forçar os tons base de citação para `不` (`bù`) e `一` (`yī`) antes de aplicar sandhi garante comparação precisa entre pronúncia escrita e falada.
- **Normalização Top-Down de Traços (`app/mandarin/strokes.py`):** As medianas do Make Me a Hanzi usam eixo Y invertido de fonte (`[0, 1024]`). Inverter verticalmente (`900 - y`), normalizar proporcionalmente para `[0, 1]` e reamostrar 16 pontos equidistantes alinha o índice exatamente com telas touch para busca livre por Dynamic Time Warping (DTW) e validação de direção.

## Motores Locais no Ollama e Filtro Estrito de Vocabulário HSK

Estendemos `OllamaLLMProvider.chat_json` (validação por schema + 1 retentativa automática com `trust_env=False`) para sustentar quatro ferramentas em cache no SQLite (`qwen3.5:9b` para raciocínio profundo e `llama3.1:latest` para dicas rápidas): **Dissecador Sintático**, **Comparador de Nuances**, **Coach de Redação** e **Gerador de Histórias HSK**. O gerador calcula `out_of_level_ratio` contra o vocabulário do nível alvo e reenvia correções ao modelo caso ultrapasse `5%`.

## Replay Determinístico no `fsrs` 6.x e Pacotes Offline de `2,69 MiB`

No `fsrs` 6.3.4 não há `State.New` nem contadores internos `reps`/`lapses` no objeto `Card`. Por isso, `app/mandarin/fsrs_service.py` fixa `Card(card_id=1)` e `Scheduler(enable_fuzzing=False)`, ordena logs imutáveis por `(reviewed_at, id)` e reproduz cada revisão no carimbo UTC exato. O endpoint `POST /api/mandarin/sync` garante idempotência por UUID de cliente mesmo após reenvios em lote.

Já `scripts/build_starter_pack.py` gera pacotes SQLite compactados com `VACUUM`, `PRAGMA integrity_check == "ok"` e suporte a `ETag` / `304 Not Modified`:

- **Pacote Inicial HSK 1–2:** **2.822.144 bytes (2,69 MiB)** (`486` caracteres e `1.084` verbetes), abaixo do limite de `5 MB` para embutir no app móvel.
- **Pacote Completo:** **105.574.400 bytes (100,68 MiB)** com os `9.574` caracteres e `124.818` verbetes completos.

## Verificação e CI Público Verde

`ruff check`, `ruff format --check`, `mypy app` estrito em **62 arquivos**, `export_openapi.py --check`, `uvx pip-audit` (**0 vulnerabilidades**), invariantes de propriedade com `Hypothesis` e **42 / 42 testes de CPU** passaram na íntegra—com **CI** (`47451381599`) e **Gitleaks Secret Scan** (`47451381623`) aprovados em `Celio1878/speakon-services` (`3498bcb`).

Na próxima etapa (**Fase 6**), levaremos todo o **Estúdio de Mandarim** para a interface web em React Router 7 (`aldeon/app`) e para telas nativas Skia + SQLite no cliente mobile (`speakon-mobile`).
