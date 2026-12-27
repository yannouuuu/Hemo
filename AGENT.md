# AGENT.md — Guidance for AI Coding Agents

Read this guide before editing any file in Hemo.

## 1. Project Scope & Hard Security Rules

Hemo is an **experimental, 100% Blood** modular API toolkit exploring algebraic effects for university services (`Scodoc_Notes` and `Moodle`).

- **No real TLS, network calls, or credentials:** Blood's crypto and TLS stacks are pre-alpha and unaudited. Never add real network sockets, TLS clients, real credentials, or real university URLs anywhere in this repository.
- **Capability ceilings are mandatory:**
  - Library packages (`packages/hemo-core`, `packages/hemo-scodoc`, `packages/hemo-moodle`, and any future service module) MUST keep `caps: []` in `package.blood` and `caps: []` on every local `Dep`.
  - `packages/hemo-cli` MUST keep `caps: [.Fs, .Env, .Stdio]` (never add `.Net`, `.Process`, or `.Unsafe`).
- **Strictly synthetic data only:** Fixtures (`fixtures/`) and tests may only contain anonymized, fictional data (`student-demo-01`, `example.test`, `mock.local`). Never introduce real student records.
- **100% Blood codebase:** Write all packages, mock handlers, tests, and internal tooling in Blood. Do not introduce Node, Python, or shell helper scripts (outside minimal GitHub Actions steps). Keep `site/` pure static HTML/CSS with zero JavaScript frameworks.

## 2. Monorepo Layout & Module Boundaries

```text
packages/hemo-core/    # Service-agnostic effects, errors, CAS flow, EN/FR i18n, mock layers, fixture loader
packages/hemo-scodoc/  # Depends ONLY on hemo-core
packages/hemo-moodle/  # Depends ONLY on hemo-core
packages/hemo-cli/     # Depends on hemo-core + service modules; wires mock layers for JSON CLI demos
fixtures/              # Synthetic JSON payloads grouped by service (scodoc/, moodle/)
docs/                  # Architecture & extension docs
site/                  # Static monochrome Bento landing page (EN | FR)
```

Strict boundary rules:

1. **`hemo-core` stays 100% service-agnostic.** Never add ScoDoc, Moodle, or other vendor-specific types, endpoints, or `MessageKey` variants inside `packages/hemo-core/`.
2. **Service modules are isolated siblings.** `hemo-scodoc` and `hemo-moodle` depend only on `hemo-core`, never on each other.
3. **Pure parsing vs. effectful clients.** Inside every service package, keep JSON normalization pure in `src/parse.blood` (zero `needs`) and put effect-driven operations in `src/client.blood`.

## 3. Blood Conventions & Effect-First Design

Check the installed Blood toolchain (`blood --version`, currently `0.0.24`) and read the `blood` skill before writing Blood code. Follow these rules:

- **Effect-first design:** Express I/O, auth, caching, retries, time, logging, and localization via Blood `service` declarations and `needs { ... }`. Wire implementations lexically at composition roots (`main` and `test`) using `provide { ... }`.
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
4. Optionally wire the new module into `packages/hemo-cli/` and update `CliUsageCommands` in both `i18n_en.blood` and `i18n_fr.blood`.

## 5. Required Verification Before Completing a Task

Run every command below and ensure zero errors and zero lint findings:

```sh
blood check
blood lint
blood test
blood run hemo.cli.main -- demo --lang en --compact
blood run hemo.cli.main -- demo --lang fr --compact
```

If you modified `site/`, also verify HTML structure, CSS links, and EN/FR language links resolve cleanly with zero broken paths or external dependencies.
