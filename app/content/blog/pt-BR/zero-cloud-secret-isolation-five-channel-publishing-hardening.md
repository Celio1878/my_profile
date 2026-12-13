---
title: "Isolamento de Segredos Zero-Cloud & Endurecimento em 5 Canais: OS Keyring, Substack ProseMirror & OAuth PKCE Loopback"
slug: "zero-cloud-secret-isolation-five-channel-publishing-hardening"
description: "Segurança local-first na prática: cofres OS Keyring Fernet, zero segredos no IndexedDB, backups PBKDF2, ProseMirror JSON no Substack e guardas ASCII em headers HTTP."
date: "2026-12-13"
tags: ["Security", "Local-First", "OAuth", "Privacy", "Architecture"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Eliminamos completamente segredos do IndexedDB no navegador; credenciais ativas vivem apenas no OS Keyring + Fernet 0600 no Desktop ou expo-secure-store no Mobile."
  - "Corrigimos erros 400 draft_body do Substack serializando o ProseMirror AST como string JSON com draft_bylines e chamadas silenciosas a /reauthenticate/start."
  - "Impedimos que máscaras de UI (bolinhas U+25CF) quebrem headers HTTP ASCII via _resolve_override_secret e assert_valid_ascii_secret nos 5 canais."
  - "Adicionamos OAuth 2.0 PKCE local via loopback, CLI posthub connect/doctor, tokens permanentes de Página Meta, polling FINISHED no Instagram e backups PBKDF2-Fernet."
---

## Por Que Local-First Ainda Exige Defesa em Profundidade

Abandonar bancos de dados na nuvem não torna uma aplicação segura por si só. Em protótipos web local-first iniciais, gravar tokens OAuth no `IndexedDB` do navegador deixava credenciais expostas a extensões ou scripts na mesma origem, enquanto formulários reenviando strings mascaradas da interface quebravam cabeçalhos HTTP ASCII nos cinco canais de publicação.

No **PostHub v2** (`posts/services`, `posts/mobile` e `aldeon.app/postshub`), aplicamos **Segurança Local Máxima** em armazenamento, backups, fluxos OAuth e adaptadores HTTP.

---

## 1. Zero Segredos no `IndexedDB`, Cofre OS Keyring & Backups PBKDF2

A primeira regra arquitetural no navegador é absoluta: **o `IndexedDB` armazena apenas rascunhos e agendamentos — jamais tokens, cookies ou chaves de API.**

Na publicação ao vivo no desktop (`127.0.0.1:8010`), a classe `LocalSecretVault` em `app/core/crypto.py` cifra cada credencial com Fernet (`AES-128-CBC + HMAC-SHA256`) usando uma chave mestra resolvida em ordem estrita:

1. Variável `POSTHUB_MASTER_KEY` explícita (útil em CI headless ou Docker).
2. **OS Keyring (`keyring.get_password("posthub-local-vault", "master-key")`)** — migrando automaticamente eventuais chaves em disco para o chaveiro do sistema operacional e removendo `.master.key`.
3. Arquivo `.master.key` com permissão `0o600` em diretório `0o700` apenas em ambientes Linux headless sem Secret Service.

Para portabilidade segura entre máquinas, `POST /api/backup/export` protege credenciais com **PBKDF2-HMAC-SHA256 (`600.000` iterações)** + Fernet, e as respostas de status removem `meta_pages[].access_token` antes de chegar ao navegador.

---

## 2. Serialização `draft_body` no Substack & Guardas ASCII para Cookies

Integrar diretamente com as APIs do Substack revelou três falhas reais de produção que clientes HTTP genéricos raramente documentam:

1. **Erro `400 {"param":"draft_body","value":{"type":"doc",...}}`:** O endpoint `/api/v1/drafts` do Substack rejeita um objeto JSON aninhado em `draft_body`. Ele exige uma **string JSON serializada** (`json.dumps(prosemirror_doc)`) acompanhada de `draft_bylines` e reutilização de `existing_substack_post_id` em retentativas.
2. **Sobrescritas Mascaradas (`'ascii' codec can't encode characters in position 13-20`):** Quando o formulário de Configurações exibe `"●●●●●●●●"` (`U+25CF`) e reenvia esse valor como `cookie_override`, a codificação ASCII do header HTTP falha em `substack.sid=●●●●●●●●`.
3. **Caracteres Invisíveis de Copiar e Colar:** Copiar cookies pelo DevTools frequentemente introduz espaços de largura zero (`U+200B..U+200F`), BOM ou `NBSP` (`\u00a0`).

O módulo `substack_prosemirror.py` resolve os três de forma determinística:

```python
_INVISIBLE_CHARS_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\ufeff]")
_MASKED_SECRET_RE = re.compile(r"^[*●•]{4,}$")

def assert_valid_ascii_secret(value: str, label: str) -> str:
    cleaned = strip_copy_paste_artifacts(value)
    if not cleaned:
        raise ValueError(f"{label} is missing — please configure it in Settings.")
    if _MASKED_SECRET_RE.fullmatch(cleaned) or any(ch in cleaned for ch in ("●", "•")):
        raise ValueError(f"{label} appears masked or corrupted — paste a fresh value.")
    if any(ord(ch) < 32 or ord(ch) > 126 for ch in cleaned):
        raise ValueError(f"{label} contains non-ASCII characters.")
    return cleaned
```

Além disso, `_ProseMirrorBuilder` converte HTML sanitizado (`h2`/`h3`/`p`/`blockquote`/`ul`/`ol`/`pre`/`code`/`a`) na AST ProseMirror do Substack, `parse_substack_session_input()` extrai cookies puros, headers `Cookie:` ou comandos `cURL` completos do DevTools (`substack.sid` + `connect.sid` + `User-Agent` sanitizado), e o `/reauthenticate/start` silencioso reaproveita `build_substack_headers()` antes de disparar e-mails com `substack_send_email`.

---

## 3. OAuth PKCE Loopback e Endurecimento dos 5 Canais Sociais

Sem servidor central de OAuth, o PostHub executa **BYO OAuth 2.0 PKCE** diretamente via loopback (`/api/oauth/callback/<platform>`) no desktop — isento do bloqueio de origem do `StrictOriginMiddleware`, mas validando estado e verifier PKCE — junto aos comandos CLI `uv run posthub connect` e `uv run posthub doctor`.

Cada um dos cinco canais aplica guardas específicos:

| Plataforma | Protocolo & Regras de Confiabilidade |
| :--- | :--- |
| **LinkedIn** | `/rest/posts` (`Linkedin-Version: 202604`) com fallback automático para `/v2/ugcPosts` em respostas `400/426/403/404` com imagem. |
| **X (Twitter)** | Duplo suporte a OAuth 2.0 PKCE com auto-refresh e upload de mídia em chunks via OAuth 1.0a HMAC-SHA1 (RFC 5849). |
| **Substack** | `html_to_prosemirror_json()` em string JSON, `draft_bylines`, reuso de `existing_substack_post_id` e `/reauthenticate/start` silencioso. |
| **Facebook** | Meta Graph `v21.0` com upgrade automático para token permanente de Página e remoção de `meta_pages[].access_token` na UI. |
| **Instagram** | Criação de contêiner de mídia + polling explícito até estado `FINISHED` antes de `media_publish` (evitando erro `9007`). |

---

## Verificação e Portões de Qualidade

- **Auditorias de Segredos e Origem:** Zero gravações de credenciais no `IndexedDB` do `aldeon/app`, zero vazamento de placeholders mascarados entre Web/Desktop/Mobile, testes `403` no `StrictOriginMiddleware` e `gitleaks` limpo em `posts/services`, `posts/mobile` e `aldeon/app`.
- **Suítes Automatizadas:** `21/21` testes pytest (`posts/services`), `47/47` testes unitários (`posts/mobile`) e `218/218` testes `bun test` (`aldeon/app`).
