---
title: "VideOn v0.2: Motor NLE no Navegador, Ingestão Nativa .MOV HDR, Visão Multimodal e Estúdio de Thumbnails para 7 Plataformas"
slug: "videon-browser-nle-mov-hdr-social-thumbnail-studio"
description: "Por dentro do VideOn v0.2: edição NLE real, ingestão QuickTime .MOV HDR para SDR, visão CLIP no qwen3.5:9b, libvidstab e estúdio de thumbnails para 7 plataformas."
date: "2026-12-22"
tags: ["Local AI", "Video Editing", "Architecture", "FFmpeg", "Computer Vision", "Open Source", "Security"]
tldr:
  - "O VideOn v0.2 transforma a timeline do navegador em um NLE não destrutivo real com split, trim, reordenação, velocidade, transições, overlays e CRUD de Shorts via Alembic 0003."
  - "A ingestão nativa de arquivos QuickTime .MOV adiciona tonemapping HDR para SDR, normalização VFR para CFR, auto-rotação por Display Matrix no OpenCV e concatenação segmentada rápida."
  - "Visão CLIP multimodal no qwen3.5:9b, faster-whisper large-v3-turbo e acabamento FFmpeg 0-VRAM (afftdn, adeclick, xfade, libvidstab em 2 passadas) rodam localmente em uma RTX 3070."
  - "O Estúdio de Thumbnails para 7 plataformas e 8 estilos traz seletor inteligente de keyframes, exports <2 MB e endpoints DELETE protegidos por trava 409."
lang: "pt-BR"
author: "Célio Vieira"
---

# VideOn v0.2: Motor NLE no Navegador, Ingestão Nativa .MOV HDR, Visão Multimodal e Estúdio de Thumbnails para 7 Plataformas

Colocar um pipeline inicial de vídeo com IA de pé é simples perto de fazê-lo se comportar como uma ilha de edição real diante de gravações de câmera de verdade. Assim que arquivos QuickTime `.MOV` de smartphone, múltiplos clipes de treino, curvas HDR e ajustes manuais na linha do tempo entraram no VideOn v0.1, gerar apenas um corte bruto deixou de bastar. Criadores precisavam de controle direto sobre cada clipe, geometria confiável em vídeos verticais, percepção multimodal de quadros e thumbnails para múltiplas redes — tudo rodando localmente sob Apache-2.0, sem upload para nuvem.

O VideOn v0.2 (`videon/services` commit `1d90b86` + `aldeon/app` commit `1916077`) evolui quatro pilares centrais sem adicionar nenhuma dependência de backend em `aldeon/app`.

```text
Mídia Allowlisted (.mp4/.mkv/.mov HDR/VFR)
        │
        ▼
[1] ffprobe + Rotação Display Matrix + Metadados Alembic 0002
        │
        ▼
[2] faster-whisper large-v3-turbo + Cortes HSV / OpenCV YuNet
        │
        ▼
[3] Visão Multimodal qwen3.5:9b (imagens CLIP -> Diretor e Capas)
        │
        ▼
[4] Motor NLE EDL Real (Alembic 0003: speed, crossfade, fadeblack)
        │
        ├──▶ Acabamento 0-VRAM (afftdn/adeclick, libvidstab 2-pass, xfade)
        └──▶ Estúdio Social de Thumbnails (7 plataformas × 8 estilos)
```

## 1. Motor NLE EDL Real no Navegador

Muitos editores baseados em texto simulam edição não linear apenas ocultando palavras da transcrição enquanto mantêm a lista de clipes rígida. Na v0.2, promovemos a timeline em SQLite WAL para um motor EDL não destrutivo real via migração Alembic `0003_clip_speed_and_transitions.py` (com sincronização idempotente de colunas no `init_db` para bancos locais existentes).

`TimelineClip` agora persiste `speed` e `transition_type` (`cut`, `crossfade` ou `fadeblack`) por clipe, e a API de edição suporta operações estruturais completas:

- **Reconstrução Real pela Transcrição:** `toggle_cut` e `restore_words` recalculam intervalos contíguos da EDL em vez de alterar apenas sinalizadores visuais.
- **Operações de Clipe:** Corte na agulha (`S`), ajuste de entrada/saída (trim), reordenação, ativar/ocultar, exclusão, controle de velocidade, troca de transições e ajuste de zoom.
- **CRUD de Overlays e Shorts:** Criação, edição e remoção de cards/lower-thirds e candidatos a Shorts `9:16` diretamente no Studio, preservando histórico imutável `TimelineRevision` de undo/redo.

## 2. Ingestão Nativa QuickTime `.MOV` HDR e VFR

Arquivos `.MOV` de celular e câmeras modernas apresentam três falhas clássicas para wrappers ingênuos de FFmpeg: transferências HDR HLG/PQ de 10 bits que saem acinzentadas, taxa de quadros variável (VFR) que dessincroniza o áudio em vídeos longos e metadados de **Display Matrix** ignorados pelo OpenCV.

A migração `0002_media_asset_mov_metadata.py` estende `MediaAsset` com `video_codec`, `pix_fmt`, `color_transfer`, `rotation_deg`, `is_hdr` e `is_vfr`. Durante ingestão e renderização:

1. **Auto-Rotação por Display Matrix no OpenCV:** O ângulo de rotação detectado orienta os quadros antes da detecção facial YuNet, do rastreamento de centroide de movimento e da pontuação de keyframes.
2. **Higiene de Streams e Normalização:** O compilador remove faixas auxiliares (`-dn -sn`), aplica tonemapping HDR para SDR quando `is_hdr` está ativo e converte VFR para taxa constante (CFR) antes de concatenar.
3. **Concatenação Segmentada Rápida:** Projetos multi-clipe extraem cada segmento com `-ss` / `-to` rápidos antes do concat, protegidos por timeout com encerramento forçado de subprocesso para evitar travamento da fila.

## 3. Visão Multimodal e Acabamento 0-VRAM

Toda execução em GPU permanece serializada pelo `RTX3070VRAMStageManager` (`< 6.8 GB` de pico em uma RTX 3070 de 8 GB). A v0.2 evolui tanto percepção quanto acabamento:

- **Visão CLIP Multimodal no `qwen3.5:9b`:** Quadros representativos (`images`) são enviados diretamente ao Ollama durante o planejamento do AI Director e a geração de ganchos de thumbnails, ancorando decisões no que realmente aparece em tela.
- **`faster-whisper` `large-v3-turbo` Configurável:** A transcrição padrão sobe para `large-v3-turbo` (com fallback automático para `small` e STT isolado por clipe), combinada à detecção facial OpenCV YuNet e cortes de cena por histograma HSV.
- **Acabamento FFmpeg 0-VRAM Honesto:** Mesmo sem instalar extras opcionais `[ai]`, o VideOn entrega acabamento profissional via FFmpeg puro: limpeza `afftdn` + `adeclick`, rampas `afade`, transições `xfade` / `acrossfade`, controle `bgm_volume_db` e estabilização em **2 passadas com `libvidstab`**.
- **Diagnóstico de Hardware e Codec:** `/health/ready` expõe `nvenc_detail` e `has_vidstab`, enquanto a aba Deliver libera seleção H.264 / HEVC e presets de CPU `veryfast` / `fast`.

## 4. Estúdio Dinâmico de Thumbnails para 7 Plataformas

Capturas estáticas simples raramente sobrevivem à publicação multi-rede. `app/extras/thumbnails.py` entrega um **Estúdio Social de Thumbnails** completo com:

- **7 Plataformas Alvo:** `youtube` (`1280x720`), `shorts_reels` (`1080x1920`), `linkedin_feed`, `social_square`, `instagram_portrait`, `twitch_vod` e `x_twitter`.
- **8 Estilos Visuais:** `youtube_bold_impact`, `linkedin_editorial`, `twitch_neon_hud`, `x_minimal_punch`, `split_screen_collage`, `magazine_cover`, `dark_duotone_tech` e `clean_photo_first`.
- **Seletor Inteligente de Keyframes:** Pontua quadros candidatos por nitidez (variância do Laplaciano) e exposição, aplica correção automática e permite escolher visualmente o melhor quadro na aba Deliver.
- **Exports Prontos para Publicar:** Gera PNG, JPG (comprimido `< 2 MB`) ou WebP, além de geração em lote **Social Pack** com galeria integrada.

## 5. Guardrails de Segurança e Confiabilidade

Iterar sobre projetos e thumbnails exige exclusão segura. A v0.2 adiciona `DELETE /api/projects/{id}?delete_exports=`, `DELETE /api/projects/{id}/assets/{asset_id}` e `DELETE /api/projects/{id}/thumbnails/{name}` com duas travas obrigatórias:

- **Bloqueio `409 Conflict` em Jobs Ativos:** Projetos ou mídias referenciados por jobs em fila ou execução não podem ser apagados durante o render.
- **Garantia Read-Only na Origem:** Remover um projeto ou mídia apaga registros SQLite, proxies temporários e, se solicitado, exports em raízes allowlisted — gravações originais em `VIDEON_MEDIA_ROOTS` jamais são alteradas ou removidas.

Tudo foi validado com `56/56` testes pytest, `36/36` testes web, `248` renders SSR e teste real em clipes QuickTime `.MOV` (`21.7s` com `vidstab=True`).

---

*Continuação: Veja como o VideOn escalou para 8 receitas declarativas em [Escalando o VideOn para 8 Receitas Declarativas de IA](/pt/blog/videon-eight-declarative-recipes-react-music-maintenance).*
