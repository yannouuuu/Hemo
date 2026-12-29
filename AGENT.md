# AGENT.md — Guidance for AI Coding Agents

Read this guide before editing any file in Hemo.

## 1. Core Architecture Rules

- **100% Blood & Single CLI JSON Transport:** Keep all library and CLI code in pure Blood. `packages/hemo-cli/` is the **single universal entry point** for all programming languages (strict JSON on `stdout` via `--json` or automatically when piped, structured JSON error envelope on `stderr`, exit codes `0..7`, contracts in `schema/`). **Do NOT propose or add C ABI (`hemo-ffi`) or hand-written bindings (`bindings/typescript`, `bindings/python`, `bindings/swift`, etc.)** unless explicitly requested by the user.
- **Strict module isolation:**
  - `packages/hemo-core/` (`caps: []`) stays **100% service-agnostic** (effects `Http`, `Auth`, `Cache`, `Retry`, `Clock`, `Logger`, `I18n`, typed `Error`, CAS helpers, mock layers). Never add vendor/service types, endpoints, or `MessageKey` variants here.
  - Service packages (`packages/hemo-scodoc/`, `packages/hemo-moodle/`, `packages/hemo-ent/`, `packages/hemo-izly/`, `packages/hemo-crous/`, and any future `hemo-<name>/`) declare `caps: []`, depend **only on `hemo-core`**, and **never depend on each other**.
  - `packages/hemo-discover/` (`caps: []`) provides universal, zero-hardcoding campus auto-discovery (`discover_campus`) and portable `CampusProfile` loading (`--profile` / `HEMO_PROFILE`), emitting localized EN/FR `SupportRequest` notices with pre-filled GitHub issue links (`template=new_service.yml`) whenever a service or ENT engine is not yet supported.
  - `packages/hemo-live/` isolates real Blood HTTPS/TLS 1.3 (+ TLS 1.2 fallback), `CookieJar`, tracked redirects, and Apereo CAS layers.
- **Zero hardcoding & credential hygiene:** Never hardcode university presets or campus URLs in library packages or fixtures — every service works against any instance URL or discovered `CampusProfile`. Pass real tokens, cookies, and CAS credentials strictly via env vars (`HEMO_CAS_USER`, `HEMO_CAS_PASS`, `HEMO_MOODLE_TOKEN`, etc.). Never hardcode or commit personal credentials, tokens, or real student records.

## 2. Blood Conventions (`0.0.25`)

Check `blood --version` and read the `blood` skill before editing `.blood` files:

- Express side effects via `service` / `needs { ... }`; wire concrete `layer`s only at composition roots (`main` / `test`) with `provide { ... }`.
- Keep parsers pure (zero `needs`) and map errors to `hemo.core.Error` using `MessageKey` (`i18n_en.blood` + `i18n_fr.blood`). Keep EN/FR docs synchronized.
- Mark visibility explicitly (`pub` / `priv`; use `priv fn` for internal helpers in `hemo-cli`). Never write `let mut`; use `mut` / `move` on parameters and call sites; derive `@derive(Copy)` on pure-scalar types (respect `blood-lint.json`).
- Keep functions small, shallow, and readable with concise `///` doc comments explaining *why*.

## 3. Adding a New Service Package (5-Step Checklist)

See `docs/adding-a-service.md` for details:

1. Create `packages/hemo-<name>/` from the standard structure (`package.blood` with `caps: []` depending only on `../hemo-core`, `src/{types,parse,client,<name>_tests}.blood`, and register in `workspace.blood`).
2. Add synthetic anonymized fixtures in `fixtures/<name>/`.
3. Add `schema/<name>.schema.json`.
4. Register the single subcommand in `packages/hemo-cli/` (`package.blood`, `src/routes/<name>.blood`, and 1 entry in `src/router.blood`).
5. Add mock-handler tests and run the Blood check/test suite.

## 4. Required Local Verification

Run every command below and ensure zero errors and zero warnings:

```sh
blood check
blood lint
blood test
blood run hemo.cli.main -- demo --json --lang en
blood run hemo.cli.main -- demo --json --lang fr
```
