---
title: "RagOn v2: Bancada RAG Air-Gapped Dinâmica, Suíte Eval de 12 Sondas e Kit ZIP Zero-Dependência"
date: "2027-01-02"
lang: "pt-BR"
description: "Como evoluímos a stack RAG air-gapped de custo $0 da Aldeon com uma Bancada em 4 abas lazy-loaded, calibração BM25 por TF real, suíte red-team de 12 sondas, Privacy Veil e kit ZIP sem dependências."
tags: ["AI", "RAG", "RagOn", "Security", "Architecture", "TypeScript"]
tldr:
  - "RagStudioWorkbench unifica Raio-X & Diff, Lab de Chunking, Suíte Eval & Red-Team de 12 sondas e Auditor + FNV-1a sobre um único corpus ativo compartilhado."
  - "O Web RAG v2 dinâmico separa lexicalScore de scopePrior com BM25 de frequência real, tolerância a erros de digitação, histórico multi-turno e comparações estruturadas."
  - "O Starter Kit corrigido em 5 stacks entrega rotas Hono reais, modo en-only puro, adaptador híbrido Local Ollama e gerador createZipBlob CRC32 em TypeScript puro."
---

## Por Que o RAG Air-Gapped Precisava da Versão v2

Demos estáticas de RAG baseadas em palavras-chave ficam defasadas rapidamente quando um ecossistema cresce. Nos **10 produtos ativos da Aldeon**, a primeira geração do chatbot do portal e do estúdio `/rag-on` tinha três lacunas estruturais:

1. **Ferramentas desconectadas:** Era possível auditar um corpus JSON no Pilar 3, mas não carregá-lo diretamente no Laboratório Raio-X nem rodar testes automáticos de recall e segurança sobre ele.
2. **Confiança inflada:** Somar um bônus fixo de escopo diretamente no score total fazia perguntas não suportadas sobre um produto real passarem pela trava de grounding com 99% de confiança.
3. **Divergências no Starter Kit:** O preset `edge-hono-api` caía em uma rota React Router, o modo `en-only` mantinha regexes em português e o teste gerado de sanitização de script divergia do sanitizador.

O **RagOn v2** resolve os três pontos mantendo **100% air-gapped, custo $0 em runtime e orçamentos estritos de bundle** (`45.0 KB gz` CSS e `223.0 KB gz` JS em `/rag-on`, abaixo dos `226.6 KB gz` anteriores).

---

## Bancada Unificada em 4 Abas (`RagStudioWorkbench`)

Para manter o carregamento inicial leve, o `RagStudioWorkbench` faz `React.lazy()` de cada laboratório e compartilha o mesmo buffer de corpus ativo entre as quatro abas:

1. **Raio-X & Diff (`RagXrayDiffTab`):** Inspeciona o pipeline de 6 etapas sobre o demo OrbitDesk ou qualquer corpus customizado, exibe os sinais `languageTrace.signals`, `intentCategories`, `followUps` e `redactionsApplied`, e adiciona comparação lado a lado **Config A vs Config B** (`hybrid`, `bm25`, `trigram` e limiar `MIN_RAG_SCORE` `3.0–6.0`).
2. **Lab de Chunking (`RagChunkingLabTab`):** Compara **Tamanho Fixo (com overlap)**, **Heading-Aware Markdown** e **Janela de Sentenças** em memória, calcula estatísticas de tokens e palavras-chave TF e envia os blocos direto para o Raio-X.
3. **Suíte Eval & Red-Team (`RagEvalSuiteTab`):** Executa `runRagEvalSuite` sobre **12 sondas determinísticas** cobrindo recall grounded, consultas mistas PT/EN (`AP-RAG-07`), erros de digitação, injeções de prompt em EN e PT acentuado, dumps de segredos, sondas externas de internet e armadilhas fora de escopo. Exibe Taxa de Aprovação, Bloqueio de Segurança (`100%`), Precisão@1, MRR, Alucinação (`0%`) e latência média em ms.
4. **Auditor + FNV-1a & Privacy Veil (`RagAuditorToolsTab`):** Lista todas as ocorrências via `matchAll`, oferece o botão **Carregar no Raio-X** para JSONs limpos, gera conjuntos `RESTRICTED_TOKEN_HASHES` em TypeScript e Python com hash FNV-1a 32-bit e demonstra o mascaramento pré-índice **Privacy Veil** (`AP-RAG-09`).

---

## Motor Web RAG v2 Dinâmico (Assistente do Portal)

Dentro de `aldeon.app`, o assistente Ald opera sobre módulos funcionais `<= 100` LOC:

- **`ragProductFacts.ts`:** Deriva metadados vivos dos 10 produtos diretamente de `ecosystemData.ts` e `openSourceCatalog.ts`.
- **`ragTextUtils.ts`:** Adiciona stemmer bilíngue leve, sinônimos expandidos (SpeakOn, VideOn, Reforma Tributária CBS/IBS, Estúdio de Mandarim, dublagem, open-source) e recuperação de erro de digitação (`spikon` → `speakon`).
- **`ragIntentRouter.ts`:** Roteia intenções `compare`, `attribute_filter`, `pricing`, `install`, `privacy`, `support`, `overview` e `feature_qa` com resolução de pronomes multi-turno.
- **`ragScorer.ts`:** Substitui conjuntos binários por mapas reais de frequência de termo (`Map<string, number>`), expande sinônimos apenas na consulta (`0.65x`) e separa **`lexicalScore` de `scopePrior`**. Perguntas sem respaldo léxico em um produto válido retornam `PARTIAL_SCOPE_BOUNDARY` com confiança calibrada (`0.42–0.58`) em vez de `0.99`.
- **`ChatXrayPeek.tsx`:** Painel retrátil de Raio-X dentro de cada resposta exibindo intenção, idioma detectado, BM25 vs 3-gramas, barra de confiança calibrada, latência e IDs dos chunks.

---

## Starter Kit Corrigido em 5 Stacks & `createZipBlob`

O gerador atualizado corrige todos os achados de auditoria em **React Router 8**, **Next.js App Router**, **Hono real (`new Hono()`)**, **FastAPI + `uv`** e **Expo offline-first**:

- Respeita `en-only` vs `bilingual-en-pt` em todos os 7 artefatos.
- Entrega BM25 real com IDF (`k1=1.4`, `b=0.65`), `fnv1a32Hex`, shield de 10 regras, rate limiter sliding-window e `Cache-Control: private, no-store, max-age=0`.
- Corrige o teste de remoção de tag de script para esperar `'clean'`.
- Adiciona adaptador híbrido plugável para **Local Ollama (`127.0.0.1:11434/api/chat`)** com isolamento XML em `guarded-hybrid-llm`.
- Empacota os 7 arquivos no navegador via `createZipBlob` (CRC32 Store ZIP sem dependências) ao lado do CLI `init-rag-on.mjs --target ./src/rag --dry-run`.

---

## Novos Anti-Padrões de Produção (`AP-RAG-09` & `AP-RAG-10`)

- **`AP-RAG-09` (Privacy Veil Pré-Índice):** Aplique `applyPrivacyVeil()` antes de tokenizar para que valores em `R$`, CPFs e e-mails nunca entrem no índice de recuperação.
- **`AP-RAG-10` (Normalização BM25 por `avgdl`):** Normalize frequências pelo tamanho médio do documento e combine priors de qualidade em corpora heterogêneos.

Teste a bancada ao vivo em [`aldeon.app/rag-on`](https://aldeon.app/rag-on) e explore os 7 repositórios Apache-2.0 em [`aldeon.app/open-source`](https://aldeon.app/open-source).
