---
title: "Abrindo Seis Repositórios de IA Local Sem Vazar Nenhum Segredo: Auditoria Forense, Baselines Órfãos e Paridade de CI"
slug: "open-sourcing-six-local-ai-repos-zero-leak-security-audit"
description: "Playbook de engenharia para auditar, sanitizar e publicar seis repositórios Apache-2.0 de serviços e mobile (SpeakOn, PostHub e SwanGo) com zero vazamentos históricos, zero PII e governança automatizada no GitHub."
date: "2026-12-14"
tags: ["Security", "Open Source", "DevOps", "CI/CD", "Local AI", "Architecture"]
lang: "pt-BR"
author: "Célio Vieira"
tldr:
  - "Mudar um repositório privado para público expõe cada credencial apagada no histórico Git, logs antigos de Actions e objetos em packfiles — nunca confie apenas no estado atual do HEAD."
  - "Combinar gitleaks com auditoria forense por regex captura tokens OAuth fora de padrões conhecidos, telefones em scripts de loja, listas admin antigas, IDs de nuvem legados e arquivos LICENSE truncados."
  - "Arquivar os repositórios privados legados (*-legacy-private) e publicar baselines órfãos de commit único em novos repositórios públicos elimina qualquer exposição residual de histórico ou logs."
  - "Todos os seis repositórios Apache-2.0 aplicam gitleaks verificado por SHA-256, permissions: contents: read, Secret Scanning, Push Protection, Dependabot e proteção da branch main."
---

## 1. Por Que Tornar Público um Repositório Privado É uma Armadilha de Segurança

Quando produtos de IA local-first evoluem de protótipos em nuvem para software **100% gratuito, open-source e Apache-2.0**, abrir o código parece exigir apenas um clique nas configurações do GitHub. Na prática, converter diretamente um repositório privado em público é uma das formas mais rápidas de expor credenciais e dados pessoais.

No ecossistema **Aldeon** (`aldeon.app`), três produtos — **SpeakOn** (tutor de voz IA e Estúdio de Mandarim), **PostHub** (estúdio de publicação em 5 redes) e **SwanGo** (finanças pessoais e analytics `dbt-duckdb`) — mantêm dois repositórios cada: um Orquestrador Desktop Python (`services`) e um cliente mobile Expo SDK 58 (`mobile`). Antes de abrir os seis repositórios (`postshub-services`, `posts-mobile`, `swango-services`, `swango-mobile`, `speakon-services`, `speakon-mobile`), executamos uma auditoria forense completa na árvore atual, em todos os commits históricos, nos e-mails de autoria, nos logs do GitHub Actions e na governança remota.

Mesmo quando o `HEAD` está limpo, três vetores invisíveis permanecem em um repositório que nasceu privado:

1. **Segredos Apagados no Histórico Git:** Remover uma chave de API ou variável Terraform em um commit posterior não apaga o blob anterior. Bots varrem o feed público do GitHub em segundos após a mudança de visibilidade.
2. **Logs Históricos do GitHub Actions:** Execuções antigas de CI/CD passam a ficar legíveis publicamente assim que o repositório vira público, podendo expor diagnósticos ou variáveis de deploy antigos.
3. **Packfiles Pendentes e SHAs em Cache:** Mesmo após um force-push de reescrita em um repositório existente, SHAs antigos podem continuar acessíveis no cache do GitHub até o garbage collection remoto.

---

## 2. O Que a Varredura Forense Encontrou nos Seis Repositórios

Confiar em uma única ferramenta de varredura deixa pontos cegos. Executar `gitleaks` com `--log-opts="--all"` detectou imediatamente chaves de provedores conhecidos, enquanto um scanner forense complementar em Python expôs tokens não padronizados, PII e falhas de licenciamento:

| Repositório | Achados no Histórico Legado | Achados no `HEAD` e Governança |
| :--- | :--- | :--- |
| **`postshub-services`** | Commits antigos de Terraform continham chave Gemini/GCP, token do LinkedIn, chaves do X, IDs legados AWS/Firebase e e-mail pessoal de autoria. | Ausência de `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `ci.yml`, `gitleaks.yml` e `dependabot.yml`. |
| **`posts-mobile`** | Histórico continha `google-services.json`, `GoogleService-Info.plist`, chaves RevenueCat, IDs do App Store Connect e caminhos `/home/...`; 20 runs antigos de Actions. | E-mail pessoal em `eas.json` e `store.config.json`; `eas-deploy.yml` disparava em `push` na `main`; workflows sem `permissions: contents: read`. |
| **`swango-services`** | `project_id` legado do Supabase em `supabase/config.toml` e nome `swangle-services`; 18 runs antigos de Actions. | Pastas mortas `supabase/`, `migrations/` e `bigquery/`; `LICENSE` truncado detectado como `Other` em vez de `apache-2.0`; branch padrão em `develop`. |
| **`swango-mobile`** | Commit inicial trazia `admin.ts` sem uso com e-mails pessoais e script de loja com telefone pessoal. | `LICENSE` truncado (`Other`); `store.config.json` listava assinaturas IAP aposentadas; `ci.yml` rodava `gitleaks` raso sem `fetch-depth: 0`. |
| **`speakon-services` e `speakon-mobile`** | Já públicos e limpos (`0` alertas no `gitleaks`, `0` ocorrências de PII ou segredos). | Workflows sem `permissions: contents: read`; `main` do `speakon-mobile` estava um commit atrás da `develop`. |

Duas lições práticas ficaram claras. Primeiro, **arquivos `LICENSE` truncados** quebram a detecção automática: o classificador do GitHub exige os 10.140 bytes integrais da Apache License 2.0 (incluindo o apêndice) para reconhecer `apache-2.0`. Segundo, **arquivos de publicação em loja (`eas.json` e `store.config.json`)** acumulam contatos pessoais durante revisões; substituí-los por `support@aldeon.app` preserva suporte oficial sem vazar dados pessoais.

---

## 3. Baselines Órfãos Limpos e Virada com `*-legacy-private`

Em repositórios com histórico de contribuidores externos, a reescrita cirúrgica com `git-filter-repo` preserva o grafo. Já em repositórios de autoria única migrando de protótipos v1 em nuvem para lançamentos públicos v2 local-first, **arquivar os repositórios privados antigos e publicar um baseline órfão limpo em novos repositórios públicos** elimina qualquer risco de cache residual ou logs legados.

Antes de criar os commits órfãos, removemos os diretórios v1 obsoletos (`supabase/`, `migrations/`, `bigquery/`, `admin.ts`, `sync_asc_swango.py`), sanitizamos `eas.json` e `store.config.json`, restauramos os `LICENSE` integrais de 10.140 bytes e validamos todas as suítes de lint, tipagem, `dbt` e testes offline. Em seguida, geramos baselines de commit único assinados com `40040827+Celio1878@users.noreply.github.com` e trava explícita contra staging acidental:

```bash
git checkout --orphan clean-public-v2
git reset
git add -A

# Bloqueia imediatamente qualquer padrão sensível no índice antes do commit
if git diff --cached --name-only | grep -E '(^|/)\.env($|\.)|\.db$|\.duckdb$|service-account|pc-api-key|google-services\.json|\.(p8|pem|key|keystore|jks)$'; then
  echo "ERRO: arquivo sensível preparado no stage!" >&2
  exit 1
fi

git commit -m "feat(swango-services): initial public v2.0.0 zero-cloud Apache-2.0 release"
git branch -f main HEAD
git branch -f develop HEAD
git checkout develop
git branch -D clean-public-v2
git reflog expire --expire=now --all
git gc --prune=now --aggressive
```

Um cuidado operacional inegociável: **nunca rode `git clean`** nesse fluxo, pois arquivos `.env` locais e chaves de serviço protegidas pelo `.gitignore` precisam permanecer intactos no disco local sem jamais entrar no Git.

Somente após os seis repositórios zerarem o gate pré-publicação (`gitleaks git --log-opts="--all"` com `0` vazamentos e auditoria regex com `0` e-mails pessoais, telefones, caminhos locais ou IDs de nuvem legados), renomeamos e arquivamos os quatro repositórios antigos como `*-legacy-private` (mantidos **privados**) e criamos os quatro novos repositórios **públicos**.

---

## 4. CI com Privilégio Mínimo e Governança Remota no GitHub

Abrir o código exige manter o repositório protegido contra regressões futuras:

1. **Workflow `gitleaks` Verificado por SHA-256:** Em vez de wrappers não fixados, cada `gitleaks.yml` baixa o binário `v8.30.1`, valida `sha256sum -c -` contra o manifesto oficial, clona todo o histórico (`fetch-depth: 0`) e executa `gitleaks detect --source . --verbose --redact`.
2. **Token `GITHUB_TOKEN` com Privilégio Mínimo:** Todos os workflows nos seis repositórios declaram `permissions: contents: read` no topo, impedindo que steps comprometidos escrevam tags, releases ou PRs.
3. **Builds de Loja Somente Manuais:** Workflows `eas-deploy.yml` / `eas-build.yml` rodam apenas via `workflow_dispatch`, evitando falhas em pushes na `main` ou exposição acidental de pipelines de loja.
4. **Controles Remotos no GitHub:** Todos os seis repositórios públicos aplicam `main` como branch padrão, `secret_scanning`, `secret_scanning_push_protection`, alertas e correções do Dependabot (`dependabot.yml` para `uv`, `npm`, `docker` e `github-actions`) e proteção na branch `main` exigindo os checks `ci` e `gitleaks` (`strict: true`).

---

## 5. Rotação de Chaves e Checklist Reutilizável

Apagar histórico ou arquivar um repositório privado impede exposição futura, **não apaga exposição passada**. Qualquer credencial que tenha passado por commits legados — chaves Gemini, tokens do X, LinkedIn, Firebase ou RevenueCat — deve ser rotacionada ou revogada no painel de cada provedor.

Checklist antes de abrir qualquer repositório local-first:

- **Histórico e Árvore Atual:** Rodar `gitleaks git --log-opts="--all" --redact=100` e scanner regex para e-mails pessoais, telefones, caminhos locais e IDs legados de nuvem.
- **Licença e Documentação:** Confirmar `LICENSE` integral (`10.140` bytes Apache-2.0) acompanhado de `NOTICE`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` e `.gitleaks.toml`.
- **Workflows e Proteção:** Garantir `permissions: contents: read`, `gitleaks` em histórico completo, checks determinísticos (`ci`, `gitleaks`), Secret Scanning + Push Protection e proteção na `main`.
