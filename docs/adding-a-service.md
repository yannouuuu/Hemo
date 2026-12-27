# Adding a New University Service Module

Hemo is structured so adding a new university service (for example, `hemo-timetable` for ADE/iCal schedules or `hemo-card` for campus card balances) touches zero code in `hemo-scodoc`, `hemo-moodle`, or `hemo-core` — and automatically works in both live HTTPS (`hemo-live`) and offline mock (`hemo-core`) modes.

## Step-by-Step Guide

### 1. Create the package directory and manifest

Create `packages/hemo-<service>/package.blood` with `caps: []` and a single path dependency on `hemo-core`:

```blood
Package {
    name: "hemo-timetable"
    caps: []
    deps: [
        Dep { name: "hemo-core", source: .Path { path: "../hemo-core" }, caps: [] }
    ]
}
```

Register it in root `workspace.blood`.

### 2. Define normalized strict types (`src/types.blood`)

Use `namespace hemo.<service>` and model clean domain types with `@derive(Eq, Show, std.Json)` (plus `Copy` for pure-scalar structs/enums):

- Hide legacy field names, magic integers, and null sentinels behind strict enums and `Option<T>`.
- Include a `pub struct Config` holding `base_url`, `service_id`, and `cache_ttl_ms`.

### 3. Write pure parsers (`src/parse.blood`)

- Parse raw upstream payloads using `std.json.Doc` / `std.json.Cursor`.
- Keep parsers 100% pure (no `needs` clause); map wire errors to `hemo.core.Error.parse(...)`.

### 4. Write effect-driven client functions (`src/client.blood`)

- Expose URL builders (`pub fn ..._url(config: Config, ...) -> str`) so both live requests and mock routes share one source of truth.
- Delegate fetch/auth/cache/retry to `hemo.core.fetch_authenticated_cached` (or `hemo.core.send_with_retry` for custom POST/AJAX calls).
- Emit structured logs via `hemo.core.log_info(.LogServiceFetch, ...)` and `.LogServiceParsed`.

### 5. Add anonymized test fixtures and unit tests

- Place synthetic JSON payloads in `fixtures/<service>/` (never commit real student records or credentials).
- Add `packages/hemo-<service>/src/<service>_tests.blood` covering pure parser edge cases and effect-mocked client calls.

### 6. Wire into `hemo-cli` (both mock and `--live`)

1. Add the path dependency in `packages/hemo-cli/package.blood` (`caps: []`).
2. Add subcommands in `packages/hemo-cli/src/args.blood`, mock routes in `packages/hemo-cli/src/demo.blood`, and live dispatch in `packages/hemo-cli/src/live.blood` (no edits to `hemo-core` required).

### 7. Verify everything

```sh
blood check
blood lint
blood test
```

---

## Adding a New ENT Provider Adapter inside `hemo-ent`

If you are adding support for another university ENT portal engine (for example, **uPortal / Esup**, **OpenENT**, or **Kokpit**), do **not** create a separate package — add a sibling provider adapter inside `packages/hemo-ent/` so all consumer apps support the new university automatically with `ProviderKind.Auto`:

1. **Register the variant in `packages/hemo-ent/src/types.blood`:** add a variant to `ProviderKind` and handle its lowercase identifier in `ProviderKind.code` and `ProviderKind.from_str`.
2. **Add HTML detection & capability flags in `packages/hemo-ent/src/detect.blood`:** recognize the engine's landing/dashboard HTML markers in `detect_provider_from_html` and return its exact `ProviderCapabilities` matrix in `capabilities_for`.
3. **Create an isolated adapter directory `packages/hemo-ent/src/providers/<engine>/`:** declare `namespace hemo.ent.<engine>`, reuse shared HTML/URL helpers from `hemo.ent`, normalize responses into `hemo.ent.*` domain structs, honor `config.paths` overrides, and return `hemo.core.Error.unsupported(...)` for operations the engine does not offer.
4. **Wire dispatch in `packages/hemo-ent/src/client.blood`:** handle the new `ProviderKind` arm in every facade function (Blood's exhaustive `match` verifies full coverage at compile time).
5. **Add anonymized fixtures and tests:** put synthetic payloads in `fixtures/ent/<engine>/`, add parser + auto-detection tests in `packages/hemo-ent/src/ent_tests.blood`, and update `packages/hemo-cli/src/args.blood` help text.
