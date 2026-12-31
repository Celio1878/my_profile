---
title: "VideOn v0.2: Baía Dedicada de Thumbnails em 7 Idiomas e Ordenação Determinística Multi-Vídeo"
slug: "videon-multilingual-thumbnails-studio-deterministic-ordering"
description: "Por dentro da 7ª baía do VideOn para thumbnails multilíngues (preview WebP 250ms, reparo de vazamento em inglês) e ordenação natural Alembic 0008."
date: "2026-12-31"
tags: ["Local AI", "Multilingual AI", "Video Engineering", "Architecture", "Open Source", "Reliability", "Testing"]
tldr:
  - "Thumbnails Sociais ganharam a 7ª baía dedicada do Studio (Thumbnails / Capas), reduzindo ExportDrawerTab em 410 LOC com 11 componentes <= 100 LOC e 4 hooks focados."
  - "Renderizadores modulares em app/extras/thumbnail/ e app/llm/thumbnail_*.py eliminam fallbacks silenciosos auto->en, adicionam ideias ancoradas no idioma com reparo automático de vazamento em inglês, fundos Diffusers anti-texto, preview WebP 250ms e preservação set-primary."
  - "Alembic 0008_media_and_clip_ordering.py traz ordenação natural de nomes (1, 2, 10), recorded_at_ms, PATCH /api/projects/{id}/assets/reorder, ações atômicas reorder_clips/sort_clips e remapeamento seguro clip_id_map."
  - "A ordem determinística se propaga de ponta a ponta em filas Drag-and-Drop, ClipOrderToolbar, remapeamento de legendas e exports OpenTimelineIO (.otio), FCPXML e Kdenlive (.mlt) com 99/99 testes pytest."
lang: "pt-BR"
author: "Célio Vieira"
---

# VideOn v0.2: Baía Dedicada de Thumbnails em 7 Idiomas e Ordenação Determinística Multi-Vídeo

Quando os fluxos saíram de clipes únicos para gravações reais com 10+ arquivos e publicação em 7 idiomas, dois defeitos sutis de UX ficaram evidentes: controles de thumbnail comprimidos dentro da aba de entrega frequentemente vazavam texto em inglês, e ordenações puramente lexicográficas embaralhavam arquivos `clip_1.mp4`, `clip_2.mp4` e `clip_10.mp4` entre ingestão, timeline e exportação NLE.

Os commits `675cc25` / `c10deeb` (baía Thumbnails Studio) e `f2bb33c` / `8d208ed` (ordenação Alembic `0008`) corrigiram ambos na raiz arquitetural.

```text
Studio 7 Baías: [1. Mídia] → [2. Timeline] → [3. Shorts] → [4. Pós-Prod] → [5. Thumbnails] → [6. Entrega] → [7. .otio]
                                  │                                               │
            Alembic 0008: order_index + recorded_at_ms       Preview WebP 250ms + reparo de inglês
            PATCH /assets/reorder + clip_id_map              set-primary preservado no POST /export
```

## 1. Promovendo Thumbnails para a 7ª Baía Dedicada

Manter copywriting multilíngue, seletor de frames, fundos de IA, paletas e galeria dentro da aba Entrega inflou o `ExportDrawerTab.tsx`. Extraímos tudo para a **Baía 5 — Thumbnails Studio (`Thumbnails / Capas`)**, encolhendo o `ExportDrawerTab` em **`-410 LOC`** com componentes `<= 100` LOC e 4 hooks especializados:

- `useThumbnailStudioState`: controla idioma ativo, estilo, tema, layout e filtros da galeria.
- `useThumbnailPreview`: alimenta **previews WebP ao vivo com debounce de 250ms** (`POST /api/projects/{id}/thumbnail/preview`) com `object-contain` e guias de zona segura.
- `useThumbnailCopyActions`: desacopla ideias de texto por IA e traduções em lote da renderização.
- `useThumbnailRenderActions`: gerencia geração individual/Social Pack, fundos reutilizáveis e fixação `set-primary`.

## 2. Corrigindo Copy Multilíngue e Fundos Diffusers (`app/extras/thumbnail/`)

Versões anteriores tinham duas falhas silenciosas: o modo `auto` caía em `en`, e LLMs locais misturavam termos em inglês em títulos em português, alemão ou mandarim.

- **Renderizadores Modulares:** O módulo monolítico deu lugar ao pacote `app/extras/thumbnail/` (`style_*.py` para os 8 estilos, `text_fit.py`, `text_wrap.py`, `localization*.py`, `keyframes.py`, `backdrops.py`, `compositor.py`) sem rótulos fixos em inglês.
- **Ideias Ancoradas e Auto-Reparo:** `app/llm/thumbnail_anchors.py` e `thumbnail_copy.py` injetam âncoras estritas de idioma em `POST /api/projects/{id}/thumbnail/ideas` e detectam/reparam vazamentos em inglês automaticamente.
- **Sanitização Anti-Texto:** `POST /api/projects/{id}/thumbnail/backdrop` remove instruções tipográficas dos prompts Diffusers para que fundos reutilizáveis nunca gerem letras deformadas atrás da tipografia nítida em Pillow/CJK.
- **Arquivos Não Destrutivos e `set-primary`:** Nomes por idioma evitam sobrescrita, e `POST /api/projects/{id}/thumbnails/{filename}/set-primary` fixa uma capa personalizada para que futuras execuções de `POST /export` a preservem.

## 3. Ordenação Determinística Multi-Vídeo (`Alembic 0008`)

Montagens confiáveis exigem que explorador, ingestão, revisões da timeline, legendas e exportadores NLE concordem em uma única ordem canônica.

A migração `0008_media_and_clip_ordering.py` adiciona `MediaAsset.order_index`, `MediaAsset.recorded_at_ms` e `TimelineClip.order_index` com backfill aditivo em `init_db`. Funções puras ficam em `app/core/ordering.py` e `app/timeline/ordering.py`:

- **Ordem Natural por Padrão:** Clipes são ordenados naturalmente (`clip_1`, `clip_2`, `clip_10`) com opções explícitas `oldest` / `newest` via `recorded_at_ms`.
- **API de Reordenação Persistida:** `PATCH /api/projects/{id}/assets/reorder` salva filas drag-and-drop (`asset_ids[]`) ou `sort_by` sob trava `409` de jobs ativos.
- **Ações Atômicas e `clip_id_map`:** `POST /api/projects/{id}/timeline/edit` ganha `reorder_clips` e `sort_clips` (`asset_order`, `source_name`, `recorded_at`). Como edições clonam snapshots imutáveis de `TimelineRevision`, a API retorna `clip_id_map` e `selected_clip_id` para preservar a seleção ativa no navegador.
- **UI e Exportações Ordenadas:** O frontend adiciona `SelectedQueueList` / `AssetPoolList` com drag-and-drop, `ClipOrderToolbar` e badges `#N` + nome do arquivo. A ordem exata segue para legendas e exports `.otio`, `.fcpxml` e `.mlt` — validado em **99/99 testes pytest**.
