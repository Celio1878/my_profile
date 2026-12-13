---
title: "Inteligência de Conteúdo On-Device: Passes por Plataforma, RAG na Voz do Criador, Crítico Editorial & SmolVLM2 no Expo SDK 58"
slug: "on-device-content-intelligence-rag-critic-mobile-vlm"
description: "Por dentro da IA local do PostHub: orçamentos de tokens por canal, RAG BM25 + 3-gramas na Voz do Criador, Crítico Editorial 0–100, Qwen3-4B e SmolVLM2-500M no Expo SDK 58."
date: "2026-12-13"
tags: ["Local AI", "Content Intelligence", "Editorial Critic", "Mobile", "Expo", "RagOn"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Substituímos prompts únicos de n_predict=900 por passes JSON-Schema dedicados por plataforma (LinkedIn 700–800, X 220–240, Substack 1400–2200 tokens) ancorados no article.summary completo."
  - "RAG Local BM25 + 3-gramas sem dependências externas deduplica notícias RSS/arXiv e injeta os 3 posts anteriores mais próximos como memória de voz do criador."
  - "Um Crítico Editorial determinístico de 0–100 aplica listas de clichês banidos em EN/PT-BR, limites de caracteres, sanitização HTML, 3 ganchos A/B e 1 passe de reparo."
  - "O app autônomo Expo SDK 58 roda 4 níveis GGUF Apache-2.0 até Qwen3-4B além do SmolVLM2-500M offline para Visão-para-Post com validação SHA-256 em streaming."
---

## Por Que Prompts Únicos Multicanal Falham

Os primeiros experimentos com LLMs locais no PostHub tentavam gerar cinco redes sociais — LinkedIn, X, Facebook, Instagram e um artigo completo em HTML para Substack — dentro de uma única chamada JSON de `n_predict=900`, passando apenas o título do artigo. As falhas eram previsíveis:

1. **Inanição de Tokens em Formatos Longos:** Um teto de 900 tokens deixa cerca de 400 tokens para o Substack, produzindo parágrafos rasos em vez de ensaios técnicos estruturados.
2. **Alucinação de Contexto:** Enviar apenas `article.title` sem `article.summary` faz modelos quantizados de 1.5B–9B inventarem comentários genéricos desconectados do artigo original.
3. **Clichês Corporativos de IA:** Sem um filtro determinístico, modelos instrucionais caem em aberturas artificiais (*"Empolgado em compartilhar..."*, *"No cenário digital acelerado de hoje..."*) e perguntas genéricas (*"O que você acha?"*).

O PostHub v2 resolve os três problemas de forma idêntica no Orquestrador Desktop (`posts/services/app/ai/`) e no Mobile autônomo Expo SDK 58 (`posts/mobile/src/engine/`).

---

## 1. Passes JSON-Schema por Plataforma e Orçamentos Dedicados

Em vez de um único JSON monolítico, `OnDeviceLlmEngine` (mobile `llama.rn`) e `OllamaLLMProvider` (desktop) executam chamadas sequenciais com gramática JSON-Schema estrita (`enable_thinking: false`, `reasoning_format: 'none'`, `n_ctx: 4096`) e orçamento dedicado por rede:

| Canal | Orçamento (`n_predict`) | Limite de Caracteres | Saída Estruturada |
| :--- | :--- | :--- | :--- |
| **LinkedIn** | `700–800` | `3.000` | Gancho técnico, trade-offs de arquitetura e CTA específico |
| **X (Twitter)** | `220–240` | `280` | Tese direta + insight central sem excesso de hashtags |
| **Facebook / Instagram** | `450–600` | `5.000` / `2.200` | Legenda narrativa + contexto visual + alt-text acessível |
| **Substack** | `1.400–2.200` | `50.000` | Ensaio HTML estruturado (`h2`, `h3`, `p`, `ul`, `pre`, `code`) |

Cada prompt injeta o `article.summary` completo ao lado dos 3 posts anteriores mais relevantes recuperados localmente da Memória de Voz do Criador, mantendo o tom autoral do engenheiro.

---

## 2. RAG Local Sem Dependências (`BM25 + 3-Gramas` Híbrido)

Reaproveitando o núcleo do [RagOn](/pt/blog/ragon-air-gapped-zero-leak-rag-studio), `posts/services/app/ai/rag.py` e `posts/mobile/src/engine/localRag.ts` realizam recuperação local em `<2ms` sem bancos vetoriais externos:

```python
def tokenize(text: str) -> list[str]:
    """Lowercase alphanumeric tokens excluding EN & PT-BR stopwords."""
    return [tok for tok in _WORD_RE.findall((text or "").lower()) if tok not in _STOPWORDS]

def trigram_jaccard(a: str, b: str) -> float:
    """Compute character 3-gram Jaccard similarity in [0, 1]."""
    ga, gb = char_trigrams(a), char_trigrams(b)
    if not ga or not gb:
        return 0.0
    return len(ga & gb) / len(ga | gb)
```

Esse motor híbrido cumpre dois papéis:
1. **Deduplicação de Pautas:** Normaliza URLs via `url_fingerprint()` determinístico em SHA-256 e compara novos itens RSS/arXiv/GitHub contra o histórico local via BM25 + similaridade de 3-gramas para nunca repetir anúncios já cobertos.
2. **Memória de Voz do Criador:** Indexa posts publicados localmente (com embeddings opcionais do Ollama no desktop) e injeta os 3 exemplos de estilo mais próximos do tópico atual.

---

## 3. Crítico Editorial Híbrido (`Scorecard 0–100`) e Ganchos A/B

Antes que qualquer rascunho entre na fila de aprovação, `editorial_critic.py` (e seu espelho TypeScript `editorialCritic.ts`) aplica uma **Matriz Determinística de Regras Editoriais** em cada canal:

- **Lista Bilíngue de Clichês Banidos (`BANNED_CLICHES`):** Penaliza expressões artificiais em inglês e português (`"thrilled to share"`, `"game-changer"`, `"deep dive"`, `"no cenário digital acelerado de hoje"`, `"divisor de águas"`).
- **Bloqueio de CTAs Genéricos (`GENERIC_CTAS`):** Sinaliza fechamentos vagos como `"o que você acha?"` ou `"what do you think?"`.
- **Escaneabilidade e Limites (`PLATFORM_CHAR_LIMITS`):** Valida tamanho das duas primeiras linhas de gancho, densidade de hashtags e limites rígidos de cada rede.
- **Sanitizador HTML do Substack (`sanitize_substack_html`):** Remove elementos `script`/`iframe`, atributos `on*=` e links `javascript:`, mantendo apenas tags estruturais seguras (`h2`, `h3`, `p`, `ul`, `ol`, `li`, `strong`, `em`, `code`, `pre`, `blockquote`, `a`, `br`).

Se um canal pontuar abaixo do mínimo, o orquestrador executa **no máximo 1 passe de reparo direcionado** apenas no canal reprovado — e sintetiza em separado **3 variantes de gancho A/B** (`curiosity`, `contrarian`, `data_driven`) para troca em um toque.

---

## 4. Mobile Autônomo Expo SDK 58: `Qwen3-4B` & `SmolVLM2-500M`

No Android e iOS (`posts/mobile`, Expo SDK 58, React Native `0.88.1`), o aplicativo opera 100% offline sem servidor desktop com `llama.rn`, `expo-sqlite` WAL, `@shopify/react-native-skia` (Estúdio de Capas de 0 MB), quatro níveis GGUF Apache-2.0 e Visão-para-Post multimodal:

| Nível | RAM Mín. | Artefato do Modelo (Apache-2.0) | Tamanho | Função |
| :--- | :--- | :--- | :--- | :--- |
| `lite` | `3 GB` | `Qwen2.5-0.5B-Instruct-Q4_K_M.gguf` | `491 MB` | Ganchos rápidos e rascunhos curtos (X/IG) |
| `balanced` | `5 GB` | `Qwen2.5-1.5B-Instruct-Q4_K_M.gguf` | `1,12 GB` | Redação diária equilibrada |
| `pro` | `8 GB` | `Qwen3-1.7B-Q8_0.gguf` | `1,83 GB` | Passes JSON multilíngues de alta precisão |
| `ultra` | `12 GB` | `Qwen3-4B-Q4_K_M.gguf` | `2,50 GB` | Ensaios longos no Substack e LinkedIn |
| `vision` | `4 GB` | `SmolVLM2-500M-Video-Instruct-Q8_0` + `mmproj` | `546 MB` | Visão-para-Post offline a partir de imagens |

Para evitar falta de memória ao validar arquivos GGUF multi-gigabyte, `streamingSha256.ts` calcula hashes em blocos de `4 MiB` via `FileHandle.readBytes` + `@noble/hashes/sha2.js` contra revisões e digests SHA-256 travados no catálogo, enquanto `OnDeviceLlmEngine` serializa inferências em um mutex com quantização `q8_0` de KV cache.

---

## Verificação e Portões de Qualidade

- **Mobile (`posts/mobile`):** `47/47` testes unitários validando integridade SHA-256 do catálogo, `localRag.ts`, `editorialCritic.ts`, `prompts.ts`, `oauthPkce.ts`, `substack.ts`, além de `tsc --noEmit` e `gitleaks` limpos.
- **Desktop (`posts/services`):** Paridade validada em `rag.py` e `editorial_critic.py` dentro das `21/21` suítes pytest.
