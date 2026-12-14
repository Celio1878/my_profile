---
title: "Open-Sourcing Six Local-AI Repositories Without Leaking a Single Secret: Forensic Audits, Orphan Baselines, and CI Parity"
slug: "open-sourcing-six-local-ai-repos-zero-leak-security-audit"
description: "Engineering playbook for auditing, sanitizing, and publishing six Apache-2.0 service and mobile repositories (SpeakOn, PostHub, and SwanGo) with zero historical secret leaks, zero PII, and automated GitHub governance."
date: "2026-12-14"
tags: ["Security", "Open Source", "DevOps", "CI/CD", "Local AI", "Architecture"]
lang: "en"
author: "Célio Vieira"
tldr:
  - "Flipping a private repository to public exposes every deleted credential, historical Actions log, and dangling packfile object—never trust HEAD-only checks."
  - "Pairing gitleaks with custom forensic regex audits catches non-provider OAuth tokens, release-script phone numbers, dead admin allowlists, legacy cloud IDs, and truncated LICENSE files."
  - "Archiving legacy private repos (*-legacy-private) and pushing single-commit orphan baselines to fresh public repositories eliminates historical GitHub packfile and Actions-log exposure."
  - "All six Apache-2.0 repositories enforce SHA-256 verified gitleaks scans, permissions: contents: read, Secret Scanning, Push Protection, Dependabot, and protected main branches."
---

## 1. Why Flipping a Private Repository to Public Is a Security Trap

When local-first AI products evolve from cloud-backed prototypes into **100% free, Apache-2.0 open-source** software, making the repositories public feels like a single button click in GitHub settings. In practice, flipping an existing private repository to public is one of the fastest ways to leak credentials and personal data.

Across the **Aldeon** ecosystem (`aldeon.app`), three products—**SpeakOn** (voice AI tutor & Mandarin Studio), **PostHub** (5-network publishing studio), and **SwanGo** (local-first finance & `dbt-duckdb` analytics)—each span two repositories: a Python Desktop Orchestrator (`services`) and an Expo SDK 58 React Native client (`mobile`). Before opening all six repositories (`postshub-services`, `posts-mobile`, `swango-services`, `swango-mobile`, `speakon-services`, `speakon-mobile`), we ran a full forensic audit across working trees, every reachable Git commit, commit author metadata, GitHub Actions logs, and repository governance settings.

Even when `HEAD` is completely clean, three hidden exposure vectors remain in a formerly private repository:

1. **Deleted Secrets in Git History:** Removing a hardcoded API key or Terraform default in a later commit does not remove it from earlier blobs. Automated scrapers monitor GitHub's public event stream and scan full commit graphs within seconds.
2. **Historical GitHub Actions Logs:** Workflow runs executed while the repository was private become publicly readable the moment visibility changes to public, potentially exposing build environment diagnostics or legacy deploy outputs.
3. **Dangling Packfiles & Cached SHAs:** Even after force-pushing a rewritten branch to an existing repository, old commit SHAs can remain reachable via GitHub's cache until garbage collection runs.

---

## 2. What Forensic Scanning Actually Found Across Six Repositories

Relying solely on a single secret scanner creates blind spots. Running `gitleaks` against `--log-opts="--all"` caught provider-formatted keys immediately, while a custom Python AST and regex forensic scanner uncovered non-provider tokens, PII, and licensing mismatches that generic scanners ignore:

| Repository | Legacy History Findings | `HEAD` & Governance Findings |
| :--- | :--- | :--- |
| **`postshub-services`** | Historical Terraform commits held a GCP/Gemini API key, LinkedIn access token, X secret/refresh tokens, legacy AWS/Firebase IDs, and a personal author email. | Missing `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `ci.yml`, `gitleaks.yml`, and `dependabot.yml`. |
| **`posts-mobile`** | Historical commits contained Firebase config files (`google-services.json`, `GoogleService-Info.plist`), RevenueCat keys, App Store Connect IDs, and local `/home/...` paths; 20 legacy Actions runs. | Personal email in `eas.json` and `store.config.json`; `eas-deploy.yml` auto-triggered on `main`; workflows lacked explicit `permissions: contents: read`. |
| **`swango-services`** | Legacy v1 Supabase project ID in `supabase/config.toml` and `swangle-services` naming; 18 legacy Actions runs. | Dead `supabase/`, `migrations/`, and `bigquery/` folders; truncated `LICENSE` detected as `Other` instead of `apache-2.0`; default branch set to `develop`. |
| **`swango-mobile`** | Commit 1 carried an unused `admin.ts` file with personal admin emails and a store sync script with a personal phone number. | Truncated `LICENSE` (`Other`); `store.config.json` still listed retired IAP products; `ci.yml` ran shallow `gitleaks` without `fetch-depth: 0`. |
| **`speakon-services` & `speakon-mobile`** | Already public and clean (`0` `gitleaks` hits, `0` PII/secret hits). | Workflows lacked `permissions: contents: read`; `speakon-mobile` `main` was one commit behind `develop`. |

Two lessons stood out from this audit. First, **truncated `LICENSE` files** break open-source license detection: GitHub's Licensee classifier requires the full standard 10,140-byte Apache License 2.0 text (including the appendix) to tag a repository as `apache-2.0`. Second, **store release scripts and `eas.json` / `store.config.json`** frequently accumulate personal emails and phone numbers during App Store Connect submissions; replacing them with `support@aldeon.app` preserves contactability without exposing private developer details.

---

## 3. Clean Orphan Baselines & The `*-legacy-private` Cutover

For repositories that already have external contributors, stars, or forks, surgical history rewriting (`git-filter-repo`) preserves commit attribution. For solo-authored repositories transitioning from private v1 cloud prototypes to public v2 local-first releases, **archiving the legacy private repo and publishing a clean orphan baseline to a fresh public repo** provides stronger guarantees with zero dangling SHAs.

Before touching any branch, we deleted dead v1 artifacts (`supabase/`, `migrations/`, `bigquery/`, `admin.ts`, `sync_asc_swango.py`), scrubbed `eas.json` and `store.config.json`, restored full 10,140-byte `LICENSE` files, and ran every lint, typecheck, `dbt`, and unit test suite offline. Then we generated single-commit orphan baselines using `40040827+Celio1878@users.noreply.github.com` while explicitly guarding against `.env` or keystore files:

```bash
git checkout --orphan clean-public-v2
git reset
git add -A

# Abort immediately if any ignored secret pattern ever enters the index
if git diff --cached --name-only | grep -E '(^|/)\.env($|\.)|\.db$|\.duckdb$|service-account|pc-api-key|google-services\.json|\.(p8|pem|key|keystore|jks)$'; then
  echo "ERROR: sensitive artifact staged!" >&2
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

Note one critical operational rule: **never run `git clean`** during this procedure, because local `.env` and service-account files kept safely on disk under `.gitignore` for local development or store uploads must remain untouched locally while staying strictly untracked.

Once all six repositories passed our pre-publish zero-leak gate (`gitleaks git --log-opts="--all"` returning `0` leaks plus regex verification of `0` personal emails, phone numbers, local paths, or legacy cloud identifiers), we renamed and archived the four legacy private repositories as `*-legacy-private` (keeping them **private**) and created fresh **public** repositories on GitHub.

---

## 4. Supply-Chain CI & GitHub Governance Parity

Opening source code is only half the contract; keeping it clean over time requires uniform automated guardrails across every repository:

1. **SHA-256 Verified `gitleaks` Workflow:** Rather than relying on unpinned third-party action wrappers, each `gitleaks.yml` downloads `gitleaks v8.30.1` alongside its checksum manifest, verifies `sha256sum -c -`, checks out full history (`fetch-depth: 0`), and runs `gitleaks detect --source . --verbose --redact`.
2. **Least-Privilege `GITHUB_TOKEN`:** Every workflow across all six repositories declares top-level `permissions: contents: read` so compromised build steps cannot push tags, modify releases, or open pull requests.
3. **Manual-Only Store Builds:** Mobile `eas-deploy.yml` / `eas-build.yml` workflows run strictly via `workflow_dispatch`, preventing pushes to `main` from triggering unintended store builds or failing when `EXPO_TOKEN` is intentionally absent on forks.
4. **Remote GitHub Controls:** All six public repositories enforce `main` as the default branch, `secret_scanning`, `secret_scanning_push_protection`, Dependabot vulnerability alerts + automated security updates (`dependabot.yml` for `uv`, `npm`, `docker`, and `github-actions`), and `main` branch protection requiring both `ci` and `gitleaks` checks (`strict: true`).

---

## 5. Key Rotation & Pre-Release Checklist

Deleting a commit or archiving a private repository removes future public exposure, **not past exposure**. Any credential that ever touched a legacy commit—Gemini API keys, X tokens, LinkedIn tokens, Firebase keys, or RevenueCat keys—must be rotated or revoked in its provider console.

Use this compact checklist before making any local-first repository public:

- **History & Working Tree:** Run `gitleaks git --log-opts="--all" --redact=100` plus regex checks for personal emails, phone numbers, local paths, and legacy cloud IDs.
- **License & Docs:** Verify `LICENSE` byte length matches the canonical OSI text (`apache-2.0`), and include `NOTICE`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `.gitleaks.toml`.
- **Workflows & Protection:** Enforce `permissions: contents: read`, full-history `gitleaks`, deterministic `ci` check names, Secret Scanning + Push Protection, and protected `main` branches.
