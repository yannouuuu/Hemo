# AGENT.md — Guidance for AI Coding Agents

Read this guide before editing any file in Hemo.

## 1. Project Scope & Goal

Hemo is a **100% Blood** modular, effect-driven API toolkit built to support the full surface of university services (**Scodoc_Notes**, **Moodle**, **ENT portals**, and future university modules) end-to-end — both against **live university servers over Blood's native HTTP/TLS + CAS stack (`hemo-live`)** and against **deterministic offline mock handlers (`hemo-core`)** for fast unit tests.

- **Full API coverage in pure Blood:** Implement real protocol handling (REST, Moodle AJAX `lib/ajax/service.php`, Apereo CAS SSO, cookie jars, redirects, retries, caching, normalization) directly in Blood. Do not introduce Node, Python, or shell helper scripts (outside minimal GitHub Actions steps). Keep `site/` pure static HTML/CSS with zero JavaScript frameworks.
- **Credential & fixture hygiene:** Pass real tokens, cookies, and CAS credentials strictly at runtime via environment variables (`HEMO_MOODLE_URL`, `HEMO_MOODLE_TOKEN`, `HEMO_CAS_USER`, `HEMO_CAS_PASS`) or gitignored local config. Never hardcode or commit personal credentials, tokens, or real student records in source code, fixtures, or unit tests.

## 2. Monorepo Layout & Module Boundaries

```text
packages/hemo-core/    # Service-agnostic effects, errors, CAS abstractions, EN/FR i18n, mock layers, fixture loader (caps: [])
packages/hemo-scodoc/  # Scodoc_Notes domain types, pure parsers & effect client — depends ONLY on hemo-core (caps: [])
packages/hemo-moodle/  # Moodle REST + AJAX/CAS types, pure parsers & effect client — depends ONLY on hemo-core (caps: [])
packages/hemo-ent/     # TYPO3/CAS ENT types, HTML/JSON parsers & full CRUD client — depends ONLY on hemo-core (caps: [])
packages/hemo-live/    # Real Blood HTTPS/TLS 1.3 (with TLS 1.2 fallback), CookieJar, tracked redirects & Apereo CAS layers
packages/hemo-cli/     # Localized JSON CLI supporting both `--live` (via hemo-live) and offline mock fixtures
fixtures/              # Anonymized synthetic payloads grouped by service (scodoc/, moodle/, ent/)
docs/                  # Architecture & extension docs
site/                  # Static monochrome Bento landing page (EN | FR)
```

Strict boundary rules:

1. **`hemo-core` stays 100% service-agnostic.** Never add ScoDoc, Moodle, or other vendor-specific types, endpoints, or `MessageKey` variants inside `packages/hemo-core/`.
2. **Domain packages stay pure (`caps: []`).** `hemo-core`, `hemo-scodoc`, `hemo-moodle`, and `hemo-ent` depend on no network/OS packages directly — all transport flows through `hemo.core` algebraic effects so the exact same domain code runs unchanged over `hemo.live.Http.Live` and `hemo.core.Http.Mock`.
3. **Service modules are isolated siblings.** `hemo-scodoc`, `hemo-moodle`, and `hemo-ent` depend only on `hemo-core`, never on each other.
4. **Live transport stays in `hemo-live`.** Network, TLS, DNS, cookie jars, and CAS HTML form submission live cleanly inside `packages/hemo-live/` (depending on `hemo-core` + Blood's `http`).
5. **Pure parsing vs. effectful clients.** Inside every service package, keep JSON normalization pure in `src/parse.blood` (zero `needs`) and put effect-driven operations in `src/client.blood`.

## 3. Blood Conventions & Effect-First Design

Check the installed Blood toolchain (`blood --version`, currently `0.0.24`) and read the `blood` skill before writing Blood code. Follow these rules:

- **Effect-first design:** Express HTTP, auth, caching, retries, time, logging, and localization via Blood `service` declarations and `needs { ... }`. Wire concrete layers (`hemo.live.*` for live calls, `hemo.core.*` mocks for tests) lexically at composition roots (`main` and `test`) using `provide { ... }`.
- **First-class i18n:** Never hardcode user-facing error prose, log messages, or CLI help strings. Add typed variants to `hemo.core.MessageKey` and provide matching translations in both `packages/hemo-core/src/i18n_en.blood` and `packages/hemo-core/src/i18n_fr.blood`. Keep `README.md`/`README.fr.md` and `CONTRIBUTING.md`/`CONTRIBUTING.fr.md` synchronized when docs change.
- **Blood `0.0.24` idioms:**
  - Always mark visibility explicitly (`pub` for exported APIs/fields, `priv` for internal helpers/types). In binary packages (`hemo-cli`), mark test-only and internal helpers `priv fn` so `blood lint` reports zero `unwired_export` warnings.
  - `let` bindings are mutable by default (never write `let mut`); use `mut` on parameters and call sites, `move` for ownership transfer.
  - Derive `@derive(Copy)` on all pure-scalar structs/enums (respecting `blood-lint.json` `{"lexicon": true}`).
  - Prefer `.len()`, leading-dot variants (`.Some(x)`, `.None`, `.Ok(x)`, `.Err(e)`), `if x is .Some(v)`, `let .Some(v) = x else { ... }`, `m.get_view(k)` / `m.get_cloned(k)`, and `std.json.Doc` / `std.json.Cursor`.
  - Stateful `layer` `let` bindings require explicit type annotations (`let state: Shared<Mutex<T>> = ...`).
  - Keep files small, focused, shallowly nested, and documented with concise `///` comments explaining *why*.

## 4. Adding a New Service Module Cleanly

See `docs/adding-a-service.md` for full examples. Summary:

1. Create `packages/hemo-<service>/package.blood` with `caps: []` and a path `Dep` on `../hemo-core` (`caps: []`), and register the folder in `workspace.blood`.
2. Split code cleanly under `src/`: `types.blood` (strict `@derive(Eq, Show, std.Json)` models + `Config`), `parse.blood` (pure parsers returning `fails { hemo.core.Error }`), `client.blood` (URL helpers + `hemo.core.fetch_authenticated_cached` + `MessageKey` logging), and `<service>_tests.blood`.
3. Add synthetic fixtures under `fixtures/<service>/`.
4. Optionally wire both mock and `--live` subcommands into `packages/hemo-cli/` (`src/args.blood`, `src/demo.blood`, `src/live.blood`) without touching `hemo-core`.

## 5. Required Verification Before Completing a Task

Run every command below and ensure zero errors and zero warnings:

```sh
blood check
blood lint
blood test
blood run hemo.cli.main -- demo --lang en --compact
blood run hemo.cli.main -- demo --lang fr --compact
```

If you modified `site/`, also verify HTML structure, CSS links, and EN/FR language links resolve cleanly with zero broken paths or external dependencies.
