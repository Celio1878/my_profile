---
title: "Escalando o VideOn para 8 Receitas Declarativas de IA: PiP em React, Masterização Musical Full-Spectrum e Timelapses 4x"
slug: "videon-eight-declarative-recipes-react-music-maintenance"
description: "Como o VideOn escalou de 5 para 8 receitas declarativas com RECIPE_REGISTRY, isolamento Alembic 0004, masterização musical full-spectrum e timelapses 4x."
date: "2026-12-22"
tags: ["Local AI", "Video Engineering", "Architecture", "Audio Engineering", "FFmpeg", "Open Source", "Reliability"]
tldr:
  - "Um RECIPE_REGISTRY centralizado em app/recipes/registry.py alimenta GET /api/recipes para que defaults, LUTs, cadeias de áudio e tipos TypeScript nunca divirjam."
  - "A migração Alembic 0004 adiciona CutDecision.media_asset_id com FK nullify ao excluir mídia, isolando STT e cortes em projetos com múltiplas câmeras."
  - "Três novas receitas entregam pipelines dedicados: React (PiP duplo + sidechain ducking), Music (HPF 30 Hz, zero afftdn, LUT stage_warm) e Maintenance (timelapse 2x-4x via atempo encadeado + LUT bench_crisp)."
  - "Correções transversais sincronizam legendas por velocidade, ducking universal de BGM, paridade HDR/HEVC em Shorts e metadados de speed em .otio/.fcpxml/.mlt com 64/64 testes pytest."
lang: "pt-BR"
author: "Célio Vieira"
---

# Escalando o VideOn para 8 Receitas Declarativas de IA: PiP em React, Masterização Musical Full-Spectrum e Timelapses 4x

Cada formato de vídeo quebra padrões genéricos de edição de uma maneira diferente. Filtros de remoção de ruído que deixam um tutorial de código cristalino destroem o timbre de um violão. Cortadores de silêncio perfeitos para vlogs decepam pausas dramáticas no meio de uma música. E deixar vinte minutos de manutenção de hardware ou solda em velocidade `1x` derruba a retenção se os trechos silenciosos de bancada não acelerarem com suavidade.

Quando o VideOn evoluiu de 5 para 8 Receitas de Edição (`videon/services` commit `e6c3f98` + `aldeon/app` commit `d6d230a`), eliminamos ramificações espalhadas entre backend, OpenAPI e Studio introduzindo um registro declarativo único e três pipelines especializados.

```text
app/recipes/registry.py (RECIPE_REGISTRY)
        │
        ├──▶ GET /api/recipes ──▶ openapi.json ──▶ schema.d.ts (Studio UI)
        ├──▶ build_default_postprod_dict(recipe_id)
        │        ├── react       ──▶ react_pop   (PiP + sidechain ducking)
        │        ├── music       ──▶ stage_warm  (HPF 30 Hz, zero afftdn)
        │        └── maintenance ──▶ bench_crisp (fala 1x + atempo 2x-4x)
        └──▶ Alembic 0004: CutDecision.media_asset_id (isolamento multi-clipe)
```

## 1. `RECIPE_REGISTRY` Centralizado e Paridade OpenAPI

Antes da v0.2, adicionar uma receita exigia alterar heurísticas do diretor, defaults de pós-produção, seletores de LUT, temas de thumbnail e traduções em paralelo. `app/recipes/registry.py` consolida cada receita em entradas tipadas `RecipeSpec` dentro de `RECIPE_REGISTRY` cobrindo os 8 formatos: `gaming`, `code-screen`, `talking-head`, `idea-pitch`, `gym-workout`, `react`, `music` e `maintenance`.

- **Fonte Única da Verdade:** `build_default_postprod_dict()` deriva flags de áudio, LUFS alvo, política de denoise, LUT `.cube` padrão, tema de thumbnail e estratégia de escala FFmpeg diretamente do registro.
- **Descoberta Tipada:** `GET /api/recipes` expõe o catálogo canônico para o Studio no navegador, mantendo seletores, LUTs e temas sincronizados via `openapi.json` e `schema.d.ts`.

## 2. Isolamento Multi-Clipe com Alembic `0004`

Gravações React com duas câmeras e manutenções em múltiplos clipes expuseram um bug relacional sutil: armazenar cortes de transcrição sem chave estrangeira para o arquivo de origem permitia colisão de timestamps entre clipes ao restaurar palavras.

A migração `0004_cut_decision_media_asset.py` adiciona `CutDecision.media_asset_id` apontando para `MediaAsset.id` com nullify seguro de FK ao excluir a mídia. Cada clipe isola seus próprios segmentos de STT, intervalos de silêncio e decisões de corte.

## 3. Três Novas Receitas e LUTs Dedicadas (`app/color/grading.py`)

### `react` — PiP com Duas Câmeras e Split-Screen (`react_pop`)
Suporta gravações únicas do OBS ou pares `screen` + `webcam`. O novo **seletor de papel por arquivo** no Studio (`main`, `screen`, `webcam`, `mic`, `bgm`) mapeia cada faixa explicitamente. A receita aplica sidechain ducking do comentário sobre o conteúdo reagido, gera Shorts `9:16` em tela dividida e aplica a LUT vibrante `react_pop`.

### `music` — Masterização Full-Spectrum de Palco e Violão (`stage_warm`)
Processadores de voz padrão (`afftdn`, cortes de grave agressivos e trimmers de silêncio) arruínam música ao vivo. A receita `music` usa `build_music_master_filter`:

- **Filtro High-Pass em 30 Hz** removendo ruído sub-audível enquanto preserva bumbo, baixo e corpo de instrumentos acústicos.
- **Zero `afftdn` / `denoise_enabled=False`** para manter harmônicos, pratos e ambiência natural.
- **`alimiter` Transparente** preservando dinâmica musical sem efeito de bombeamento.
- **Preservação de Pausas Musicais:** Corta apenas silêncio morto no início e no fim, nunca decepando pausas intencionais no meio da música, combinado à LUT `stage_warm`.

### `maintenance` — Fala em `1x` e Timelapse de Bancada `2x–4x` (`bench_crisp`)
Vídeos de reparo, hardware e bancada alternam explicações faladas com longos trechos de trabalho manual. `maintenance` mantém a fala em `1x`, detecta trechos silenciosos automaticamente e acelera para `2x–4x` via `build_atempo_filter` (encadeando estágios `atempo` do FFmpeg porque um único filtro é limitado a `2.0x`):

```python
# Encadeamento conceitual em build_atempo_filter(speed)
# 4.0x -> "atempo=2.0,atempo=2.0"
# 3.0x -> "atempo=2.0,atempo=1.5"
```

O visual combina lower-thirds `STEP 01 / STEP 02`, nitidez `spline` segura para leitura de placas e componentes, filtro para ruído de ventoinha/hum e a LUT `bench_crisp`.

## 4. Invariantes Transversais e Polimento no Studio

Adicionar timelapses de velocidade variável e papéis multi-faixa exigiu invariantes consistentes em todo o compilador:

1. **Legendas Sincronizadas por Velocidade (`remap_cues_to_clips`):** Legendas `.ass` queimadas e exports `.srt`/`.vtt` acompanham variações de `0.5x–4x` sem deriva.
2. **Ducking Universal de BGM (`build_bgm_mix_chains`):** Sidechain ducking consistente em qualquer receita que utilize trilha de fundo.
3. **Paridade HDR/HEVC em Shorts e Metadados NLE:** Shorts `9:16` herdam tonemapping HDR para SDR e opções HEVC, enquanto exports `.otio`, `.fcpxml` e `.mlt` preservam metadados de velocidade para DaVinci Resolve Free e Kdenlive.
4. **Melhorias no Studio:** `/api/media/browse` recursivo exibe caminhos relativos aninhados junto ao seletor de papel por arquivo, seletor `3x`/`4x` e tema de thumbnail sincronizado automaticamente.

Todas as mudanças passaram em `64/64` testes pytest, `ruff` + `mypy`, `openapi.json` sincronizado, `36/36` testes web, `248` renders SSR e CSS em `44.8 KB gz` dentro do orçamento estrito de `45.0 KB`.

---

*Leitura relacionada: Combine esta arquitetura de receitas com o mergulho profundo na v0.2 em [VideOn v0.2: Motor NLE no Navegador e Estúdio de Thumbnails](/pt/blog/videon-browser-nle-mov-hdr-social-thumbnail-studio).*
