---
title: "VideOn v0.2: Dublagem Local TTS em 7 Idiomas, Set Deck de Treino com CLIP Híbrido e Explorador de Mídia"
slug: "videon-seven-language-local-dubbing-workout-set-deck-explorer"
description: "Como o VideOn adicionou dublagem Kokoro-82M/Piper em 7 idiomas, Set Deck com qwen3.5:9b CLIP, EDL cirúrgico e Explorador de Mídia seguro."
date: "2026-12-31"
tags: ["Local AI", "Multilingual AI", "Video Engineering", "Neural TTS", "FFmpeg", "Open Source", "Security"]
tldr:
  - "Alembic 0005 adiciona pipelines completos em 7 idiomas (en, pt-BR, es, de, zh, fr, it) com tradução Ollama em lotes de 25 legendas, fontes NotoSansCJK e dublagem local isolada (Kokoro-82M + fallback CPU MIT Piper) em 3 modos de mixagem."
  - "Alembic 0006 alimenta o Workout Set Deck: classificação híbrida qwen3.5:9b CLIP + heurísticas em 6 fases, numeração SET 01..N apenas para séries válidas, Monitor Dual-Mode, player inline limitado a 1 decoder e toolkit de corte em 3 vias."
  - "Alembic 0007 traz persistência SavedFolder e app/ingest/explorer.py: Locais Rápidos, busca profunda limitada (max_depth=6, 200 resultados, 4s), seletor nativo shell=False, miniaturas 320px em cache e bloqueio 403 no modo --lan."
  - "Exclusão segura guiada por manifesto com trava 409 em jobs ativos, StudioCoachDrawer retrátil e guia bilíngue de 11 capítulos em /videon/guide completam o fluxo local-first."
lang: "pt-BR"
author: "Célio Vieira"
---

# VideOn v0.2: Dublagem Local TTS em 7 Idiomas, Set Deck de Treino com CLIP Híbrido e Explorador de Mídia

Demonstrar um editor de vídeo com IA local usando um único clipe em inglês dentro de uma pasta fixa é simples. O desafio real surge quando o criador grava vários clipes de treino em português, quer versões dubladas em alemão e mandarim, guarda arquivos brutos em discos diferentes e precisa cortar uma série de aquecimento sem re-renderizar tudo.

Nos commits `55db237`, `3cf59df`, `ef87428` e `6368d91`, o VideOn v0.2 resolveu esses três gargalos em uma única RTX 3070 (`< 6,8 GB` de VRAM sequencial) sem uploads para a nuvem e sem APIs pagas.

```text
app/core/languages.py (en, pt-BR, es, de, zh, fr, it)
        │
        ├──▶ Alembic 0005: Tradução Ollama em lotes de 25 cues + NotoSansCJK
        ├──▶ app/tts/: Kokoro-82M (~0,6 GB VRAM) + MIT Piper (de e fallback CPU 0-VRAM)
        ├──▶ Alembic 0006: Workout Set Deck (CLIP 6 fases) + EDL cirúrgico + overlays vinculados
        └──▶ Alembic 0007: SavedFolder + explorer.py (Locais Rápidos, busca segura, 403 --lan)
```

## 1. Pipeline em 7 Idiomas e Dublagem Local TTS (`Alembic 0005`)

Todas as regras de idioma — códigos ISO-639-2 para faixas de áudio, tokens de preenchimento, quebra CJK e seleção de fontes ASS — vivem centralizadas em `app/core/languages.py`. Em vez de cair silenciosamente para inglês, `app/graphics/typography.py` localiza fontes `NotoSansCJK` TTC SC/JP para renderizar legendas, karaokê, overlays e thumbnails em mandarim com nitidez.

### Tradução em Lotes e Edição Inline
`POST /api/projects/{id}/translate` traduz legendas em lotes de ~25 cues via Ollama local sem reexecutar transcrição ou visão. Qualquer legenda pode ser ajustada inline via `PATCH /api/projects/{id}/cues/{cue_id}`, atualizando tanto o texto queimado quanto a entrada da dublagem ADR.

### Dublagem Local com Dois Motores (`app/tts/`)
- **`Kokoro-82M` + `misaki[zh]`:** Atende `en`, `pt-BR`, `es`, `zh`, `fr` e `it` em estágio isolado de ~0,6 GB de VRAM sob a barreira sequencial de descarregamento.
- **Binário Standalone MIT `Piper`:** Motor principal para `de` e fallback CPU 0-VRAM para todos os 7 idiomas. As vozes ficam isoladas em `videon/services/data/`, gerenciadas via `uv run videon models --check` / `--download`.
- **`atempo` Sincronizado e 3 Modos de Mix:** Cada trecho dublado é ajustado com `atempo` travado entre `0.85x–1.35x` e exportado em `replace_voice`, `voiceover_duck` ou `multi_track` (streams AAC marcados com ISO-639-2), incluindo exportações em lote em `localized/<lang>/`. Modelos ausentes falham rápido com instrução clara de CLI em vez de gerar áudio mudo.

## 2. Workout Set Deck e EDL Cirúrgico (`Alembic 0006`)

Gravações de academia em múltiplos clipes confundem editores baseados apenas em fala porque a câmera continua gravando entre caminhadas, ajustes e descansos. O Workout Set Deck combina visão CLIP do `qwen3.5:9b` com heurísticas léxicas em 7 idiomas em 6 fases:

1. **Alongamento**, **Aquecimento**, **Série Válida (Working Set)**, **PR**, **Volta à Calma** e **Setup / Descanso** (descartado automaticamente).
2. **Numeração Exclusiva para Séries Válidas:** Apenas Working Sets incrementam `SET 01..N` nos cards Athletic HUD coloridos por fase.
3. **Modo Rápido Sem Whisper:** Treinos podem rodar com `skip_stt=true` quando não há narração falada.

### Revisão Inline Limitada e Toolkit de Corte em 3 Vias
No frontend (`TimelineWorkspaceTab.tsx`), cada série é revisada no **Monitor Dual-Mode** (Sequência Editada vs Corte do Clipe Bruto) ou diretamente nos cards com player inline limitado a **1 único decoder ativo por vez**, evitando picos de memória de GPU no navegador.

A migração `Alembic 0006` adiciona `TimelineClip.label` e vínculos de `OverlayElement` (`clip_id`, `clip_offset_ms`, `auto_number`). Toda operação cirúrgica preserva o alinhamento automaticamente:

- **Toolkit em 3 Vias:** `Trim` (`±0,5s`, `[ Set In` / `Set Out ]`), `Split Here` e `Skip` / `Remove` com fusão de vizinhos de `80ms` para preservar consoantes curtas.
- **Ações do Deck:** Renomear exercício inline, `Re-Identify (AI)`, `0.5x PR Replay` (`duplicate_clip`), `Merge Next`, botões em lote separados para **Alongamento** vs **Aquecimento** (`2x`/Skip) e `/translate` preservando fases.

## 3. Explorador de Mídia e Segurança (`Alembic 0007`)

Exigir edição manual de JSON no `.env` a cada nova pasta prejudica a experiência local. `app/ingest/explorer.py` junto com `0007_saved_folders.py` entrega um explorador seguro para localhost:

- **Locais Rápidos e Pastas Fixadas:** Navegue em `Videos`, `Downloads`, `Desktop`, `Home` e discos montados, fixando pastas diretamente na tabela SQLite `SavedFolder` (`media` / `export`).
- **Busca Profunda Limitada:** Pesquisa em `Esta Pasta`, `Biblioteca Salva` ou `Meu Computador` com limites rígidos (`max_depth=6`, `200` resultados, `4s`) e lista de bloqueio de diretórios sensíveis (`/etc`, `/proc`, `/sys`, `.ssh`, `.gnupg`, `.aws`, `.kube`, `.pki`).
- **Seletor Nativo (`shell=False`):** Diálogos `zenity` / `kdialog` / `osascript` / `tkinter` exclusivos de localhost que autorizam a pasta pai sem interpolação de shell.
- **Miniaturas em Cache:** `GET /api/media/preview-thumb` gera JPEGs de `320px` sob demanda (`semaphore=2`) em `scratch/browse_thumbs/`.
- **Bloqueio `--lan`:** Clientes pareados em LAN recebem estritamente `403` em busca global, diálogos nativos e fixação de pastas.

## 4. Exclusão Segura por Manifesto e Guia Interativo

Limpar projetos antigos nunca deve colocar gravações originais em risco. `DELETE /api/projects/{project_id}?delete_exports=` remove linhas do banco, proxies e caches — e opcionalmente apaga apenas os arquivos registrados no manifesto de entrega, preservando arquivos não relacionados e mídias de origem sob trava `409 Conflict` para jobs ativos.

Para fechar o fluxo, o `StudioCoachDrawer` retrátil e o **guia bilíngue de 11 capítulos em `/videon/guide`** oferecem busca instantânea e playbook de correção de detecções de IA sem sair do Studio.
