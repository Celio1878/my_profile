---
title: "Endurecendo Pipelines Locais de Entrega FFmpeg: Escala Spline, Deadlocks de Overlay, Legendas Remapeadas e NLE Aberto"
slug: "hardening-local-ffmpeg-deliver-pipelines-open-nle-ai-thumbnails"
description: "Lições de depuração em produção no compilador Deliver do VideOn: substituição de spline36 inválido, eliminação de deadlocks em overlays -loop 1, remapeamento de legendas .ass em cortes EDL, pastas customizadas e thumbnails com IA local."
date: "2026-12-18"
tags: ["FFmpeg", "Video Engineering", "DaVinci Resolve", "OpenTimelineIO", "Local AI", "Testing"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "A biblioteca libswscale do FFmpeg rejeita flags=spline36 com código 234—use spline para texto de código nítido ou lanczos para vídeo geral e valide filtergraphs contra um binário FFmpeg real no CI."
  - "Passar -loop 1 -i overlay.png com overlay=...:shortest=1 trava indefinidamente quando um clipe cortado gera zero frames; entrada de frame único com overlay=0:0:eof_action=repeat elimina o travamento."
  - "Legendas queimadas .ass e trilhas .srt/.vtt devem ser remapeadas após cortes EDL e deslocadas por -start_ms nos Shorts 9:16 cortados com -ss."
  - "Pastas de destino customizadas exigem geração não destrutiva de manifesto para que arquivos existentes do usuário jamais sejam apagados ou misturados."
---

## 1. Por Que Testes Mockados Escondem Falhas Reais de Filtergraph

Testes unitários que apenas verificam strings de CLI (`"scale=1920:1080:flags=spline36" in cmd`) geram falsa segurança quando `libswscale`, `libass` ou `concat` se comportam de forma distinta no binário real do FFmpeg. Ao endurecer o pipeline Deliver do **VideOn**, identificamos quatro falhas reais que só aparecem em testes de mídia com subprocesso real (`@pytest.mark.media`).

---

## 2. Quatro Armadilhas Reais do FFmpeg e Suas Soluções

### Armadilha A: Erro 234 com `sws_flags` `"spline36"`
Exportações `code-screen` no FFmpeg real falhavam imediatamente com:

```text
ffmpeg exited with 234: [swscaler] Undefined constant or missing '(' in 'spline36'
Unable to parse "sws_flags" option value "spline36"
```

Diferente do VapourSynth ou mpv, a `libswscale` do FFmpeg aceita `spline` (natural bicubic spline) e `lanczos`, **não** `spline36`. Adotar `flags=spline` para `code-screen` mantém fontes de IDE nítidas sem ringing e compila em qualquer build FFmpeg.

### Armadilha B: Deadlock entre `-loop 1` e `overlay=...:shortest=1`
Cartões de overlay (`SET 01`, cards de código) recebiam `-loop 1 -i overlay.png` com `overlay=0:0:shortest=1:enable='between(t,s,e)'`. Sempre que um corte EDL próximo ao fim do arquivo produzia 0 quadros, o stream infinito `-loop 1` travava o filtro `overlay` indefinidamente.

Substituir por entrada PNG de quadro único (sem `-loop 1`) e `eof_action=repeat`:

```text
[v_graded][1:v]overlay=0:0:eof_action=repeat:enable='between(t,0.50,3.50)'[v_ov_1]
```

elimina o deadlock e evita decodificação redundante a 25 fps, enquanto o clamp mínimo de `350 ms` no `director.py` garante clipes válidos mesmo em vídeos curtos.

### Armadilha C: Legendas Deslocadas e Zona Segura em `1080p60`
Dois bugs afetavam legendas ao alternar para `1080p60` e aplicar cortes EDL:

1. Checar `width >= 2560` jogava masters `1920x1080` no ramo de Shorts `9:16` (`margin_v=280`), subindo a legenda para 26% da tela. Diferenciar por `height > width` escala `1080p60` para `font_size=57, margin_v=82`.
2. Cortes de silêncio e `-ss` nos Shorts reiniciam o PTS em `0,0s`. Os helpers `remap_cues_to_clips()` e `slice_cues_for_window()` ajustam `.srt`, `.vtt`, `.ass` e karaokês palavra a palavra para o tempo exato pós-corte.

### Armadilha D: Áudio Multipista do OBS Dentro de Grafos EDL
Gravações MKV do OBS trazem faixas separadas de microfone (`[0:a:0]`) e jogo (`[0:a:1]`), às vezes em taxas de amostragem diferentes. Normalizar ambos com `aformat=sample_rates=48000:channel_layouts=stereo` antes do `sidechaincompress` em **cada** segmento EDL e sintetizar `anullsrc` para clipes sem áudio garante `concat` e masterização `-14 LUFS` sem falhas.

---

## 3. Pastas Customizadas Não Destrutivas e NLE Aberto

Para controlar onde os vídeos processados são salvos sem comprometer segurança ou arquivos existentes:

- **Confinamento por Allowlist:** Caminhos `output_dir` rejeitam `..` e precisam estar contidos em `VIDEON_EXPORT_DIR`, `VIDEON_EXPORT_ROOTS` ou `VIDEON_MEDIA_ROOTS`.
- **Preservação em Pastas do Usuário:** Pastas padrão por projeto limpam artefatos antigos antes de reexportar; pastas customizadas registram arquivos pré-existentes e os ignoram via `ignore_relpaths` em `write_delivery_manifest()`.
- **Interoperabilidade NLE:** Cada entrega exporta `.otio`, `.fcpxml` (DaVinci Resolve Free + transcodificação opcional `DNxHR HQ + PCM16` no Linux) e `.mlt` (Kdenlive).

---

## 4. Estúdio Híbrido de Thumbnails por IA Local (`1280x720`)

O VideOn combina síntese de gancho e prompt no **Ollama** (`plan_thumbnail`) com três backends Apache-2.0 atrás da trava sequencial da RTX 3070:

1. **`video_frame` (0 GB VRAM):** Extrai um frame real no percentual escolhido e aplica scrim + tipografia TrueType.
2. **`sana_sprint` (~3,5 GB VRAM):** Difusão rápida em 2 passos (`Sana_Sprint_0.6B`) com `enable_model_cpu_offload()`.
3. **`flux_schnell_nf4` (~6,2 GB VRAM):** Geração em 4 passos NF4 4-bit após evicção do Ollama (`keep_alive: 0`).

Sem pacotes de difusão instalados, o endpoint realiza fallback limpo para `video_frame` garantindo sempre uma capa `1280x720` pronta para publicação.

---

*Validado ponta a ponta com 43 testes incluindo matriz real FFmpeg nas 5 receitas. Leia o guia completo em [aldeon.app/videon/guide](https://aldeon.app/videon/guide).*

*Continuação (VideOn v0.2): Continue com [VideOn v0.2: Motor NLE no Navegador e Estúdio de Thumbnails](/pt/blog/videon-browser-nle-mov-hdr-social-thumbnail-studio) e [Escalando o VideOn para 8 Receitas Declarativas de IA](/pt/blog/videon-eight-declarative-recipes-react-music-maintenance).*
