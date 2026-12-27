<p><strong>English</strong> | <a href="CONTRIBUTING.fr.md">Français</a></p>

# Contributing to Hemo

Thank you for exploring Hemo. Because this is an experimental Blood monorepo focused on clean algebraic effects and module isolation, every contribution follows strict hygiene and security rules.

## 1. Security & Synthetic Data Policy

- **Zero real student data:** Never commit real names, student IDs, real grades, real absence records, real course tokens, or real university hostnames in code, fixtures, tests, or issue logs.
- **Zero real credentials or TLS traffic:** Blood's crypto and TLS packages are pre-alpha and unaudited. Keep `caps: []` on all library packages (`hemo-core`, `hemo-scodoc`, `hemo-moodle`) and never add `.Net` or real credentials to `hemo-cli`.
- All fixtures under `fixtures/` must use obviously synthetic identifiers (e.g., `student-demo-01`, `example.test`, `mock.local`).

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
Common scopes: `core`, `scodoc`, `moodle`, `cli`, `fixtures`, `site`.

Keep commits small and atomic — one logical concern per commit. Never bundle unrelated changes across multiple modules in a single commit.

## 4. Pull Request Discipline

- **Small, focused PRs:** Target one bug fix, one feature slice, or one service module per PR.
- **No external script bloat:** All packages, mocks, tests, and tooling must stay **100% Blood** (no Node, Python, or shell helper scripts outside minimal GitHub Actions steps). `site/` remains pure static HTML/CSS with zero JavaScript frameworks.
- **Synced i18n:**
  - Every new error, log message, or CLI text must use a `hemo.core.MessageKey` with translations in both `i18n_en.blood` and `i18n_fr.blood`.
  - Updates to `README.md` or `CONTRIBUTING.md` must keep `README.fr.md` and `CONTRIBUTING.fr.md` in sync.

## 5. Code Readability & Module Isolation

- **Strict boundaries:** `hemo-core` must remain 100% service-agnostic (never mention ScoDoc, Moodle, or any specific university system inside `packages/hemo-core/`). University service modules may depend **only** on `hemo-core`, never on one another.
- **Pure parsers, effectful clients:** Keep wire JSON normalization pure (`parse.blood`, zero `needs`) and isolate side effects in `client.blood` behind `hemo.core` services.
- **Readable files:** Favor small focused files, shallow nesting, explicit visibility (`pub` / `priv`), explicit types where helpful, and concise `///` doc comments explaining *why* rather than restating code.
- **Lexicon compliance:** `blood-lint.json` enables `{"lexicon": true}`. Every PR must pass with zero lint findings.

## 6. Verification Checklist Before Opening a PR

```sh
blood check
blood lint
blood test
blood run hemo.cli.main -- demo --lang en --compact
blood run hemo.cli.main -- demo --lang fr --compact
```
