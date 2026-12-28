# Adding a New University Service Module

Adding a new university service (e.g. `hemo-edt`, `hemo-izly`) touches **zero** code in `hemo-core` or sibling services, and automatically works in both live HTTPS (`hemo-live`) and offline mock (`hemo-core`) modes.

## 5-Step Checklist

### 1. Create `packages/hemo-<name>/` from the standard structure

Create `packages/hemo-<name>/package.blood` with `caps: []` and a single path dependency on `../hemo-core`, then register `"packages/hemo-<name>"` in root [`workspace.blood`](../workspace.blood):

```blood
Package {
    name: "hemo-edt"
    caps: []
    deps: [
        Dep { name: "hemo-core", source: .Path { path: "../hemo-core" }, caps: [] }
    ]
}
```

Organize `packages/hemo-<name>/src/` cleanly under `namespace hemo.<name>`:

- `types.blood` — normalized `@derive(Eq, Show, std.Json)` domain types + `Config { base_url, service_id, cache_ttl_ms }`.
- `parse.blood` — 100% pure upstream parsers (zero `needs`), mapping wire errors to `hemo.core.Error`.
- `client.blood` — URL builders + effect-driven operations using `hemo.core`'s `Http`, `Auth`, `Cache`, `Retry`, `Clock`, `Logger`, and `I18n`.
- `<name>_tests.blood` — pure parser and mock-handler tests.

### 2. Add synthetic anonymized fixtures in `fixtures/<name>/`

Place realistic, strictly anonymized JSON/HTML payloads under `fixtures/<name>/` (never commit real student data, tokens, or credentials).

### 3. Add `schema/<name>.schema.json`

Create a self-contained Draft 2020-12 JSON Schema at `schema/<name>.schema.json` describing the `hemo <name>` `stdout` envelope (`ok`, `schema_version`, `service`, `command`, `cache`, `data`) so consumers in any language can generate types directly via `quicktype` (see [`docs/usage.md`](usage.md)).

### 4. Register the single subcommand in `packages/hemo-cli/`

1. Add `Dep { name: "hemo-<name>", source: .Path { path: "../hemo-<name>" }, caps: [] }` to `packages/hemo-cli/package.blood`.
2. Add `packages/hemo-cli/src/routes/<name>.blood` (mock fixtures, live session, action dispatch).
3. Register the service in [`packages/hemo-cli/src/router.blood`](../packages/hemo-cli/src/router.blood) (~5 lines: `registered_services()`, `build_all_mock_http`, `build_all_mock_auth`, `dispatch_service_mock`, `dispatch_service_live`).

No edits are needed in `main.blood`, `args.blood`, `envelope.blood`, `live.blood`, `demo.blood`, or `hemo-core`.

### 5. Add mock-handler tests and run the Blood check/test suite

Cover parser edge cases, error mapping (`hemo.core.Error`), and mocked effect flows in `packages/hemo-<name>/src/<name>_tests.blood` and `packages/hemo-cli/src/cli_tests.blood`, then run:

```sh
blood check
blood lint
blood test
```

---

## Adding a New ENT Portal Engine inside `hemo-ent`

To support another university ENT engine (e.g. uPortal, OpenENT), add an adapter inside `packages/hemo-ent/` instead of creating a new package:

1. Add the variant to `ProviderKind` in `packages/hemo-ent/src/types.blood`.
2. Add HTML detection and `ProviderCapabilities` in `packages/hemo-ent/src/detect.blood`.
3. Implement `packages/hemo-ent/src/providers/<engine>/` (`namespace hemo.ent.<engine>`), returning `hemo.core.Error.unsupported(...)` for unsupported mutations.
4. Dispatch the new variant in `packages/hemo-ent/src/client.blood` and add fixtures under `fixtures/ent/<engine>/`.
