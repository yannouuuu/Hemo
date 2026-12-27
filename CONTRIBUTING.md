<p><strong>English</strong> | <a href="CONTRIBUTING.fr.md">Français</a></p>

# Contributing to Hemo

Thank you for contributing to Hemo. Every contribution aims for full university API coverage in clean, modular **100% Blood** while preserving strict repository hygiene.

## 1. Privacy & Credential Hygiene

- **Keep secrets out of Git:** Never commit personal usernames, passwords, session cookies, Moodle tokens, or real student grade/absence records in source code, fixtures, tests, or issue descriptions.
- **Runtime-only credentials:** Live requests read credentials strictly from environment variables (`HEMO_MOODLE_TOKEN`, `HEMO_CAS_USER`, `HEMO_CAS_PASS`) at runtime.
- **Anonymized test fixtures:** All fixtures under `fixtures/` must use synthetic identifiers (`student-demo-01`, `moodle.mock.local`, `example.test`).

## 2. Branch Naming

Use short, lowercase, hyphen-separated branch names prefixed by type:

- `feat/<short-topic>` (e.g., `feat/timetable-module`)
- `fix/<short-topic>` (e.g., `fix/moodle-null-progress`)
- `docs/<short-topic>` (e.g., `docs/architecture-diagram`)
- `refactor/<short-topic>` (e.g., `refactor/cache-expiry`)
- `test/<short-topic>` (e.g., `test/cas-retry-edge-cases`)
- `ci/<short-topic>` (e.g., `ci/site-link-check`)
- `chore/<short-topic>` (e.g., `chore/update-blood-version`)

## 3. Conventional Commits (English Only)

All commit messages **must** be written in English using [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<optional-scope>): <imperative summary in lowercase>
```

Allowed types: `feat`, `fix`, `docs`, `refactor`, `test`, `ci`, `build`, `style`, `chore`.
Common scopes: `core`, `scodoc`, `moodle`, `live`, `cli`, `fixtures`, `site`.

Keep commits small and atomic — one logical concern per commit.

## 4. Pull Request Discipline

- **Small, focused PRs:** Target one bug fix, one endpoint/feature slice, or one service module per PR.
- **100% Blood codebase:** All packages, live transports, mocks, tests, and internal tooling stay in Blood (no Node, Python, or shell helper scripts outside minimal GitHub Actions steps). `site/` remains pure static HTML/CSS with zero JavaScript frameworks.
- **Synced i18n:**
  - Every new error, log message, or CLI string must use a `hemo.core.MessageKey` with translations in both `i18n_en.blood` and `i18n_fr.blood`.
  - Updates to `README.md` or `CONTRIBUTING.md` must keep `README.fr.md` and `CONTRIBUTING.fr.md` in sync.

## 5. Code Readability & Module Isolation

- **Strict boundaries:** `hemo-core` must remain 100% service-agnostic (never mention ScoDoc, Moodle, or any specific university system inside `packages/hemo-core/`). Service packages (`hemo-scodoc`, `hemo-moodle`, etc.) keep `caps: []` and depend only on `hemo-core`. Live HTTPS/TLS/CAS transport belongs in `hemo-live`.
- **Pure parsers, effectful clients:** Keep wire JSON normalization pure (`parse.blood`, zero `needs`) and isolate side effects in `client.blood` behind `hemo.core` services.
- **Readable files:** Favor small focused files, shallow nesting, explicit visibility (`pub` / `priv`), and concise `///` doc comments explaining *why* rather than restating code.
- **Lexicon compliance:** `blood-lint.json` enables `{"lexicon": true}`. Every PR must pass `blood lint` cleanly.

## 6. Verification Checklist Before Opening a PR

```sh
blood check
blood lint
blood test
blood run hemo.cli.main -- demo --lang en --compact
blood run hemo.cli.main -- demo --lang fr --compact
```
