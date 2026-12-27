# Adding a New University Service Module

Hemo is structured so adding a new university service (for example, `hemo-timetable` for ADE/iCal schedules or `hemo-card` for campus card balances) touches zero code in `hemo-scodoc` or `hemo-moodle` and rarely needs changes in `hemo-core`.

## Step-by-Step Guide

### 1. Create the package directory and manifest

Create `packages/hemo-<service>/package.blood` with zero host capabilities and a single path dependency on `hemo-core`:

```blood
Package {
    name: "hemo-timetable"
    caps: []
    deps: [
        Dep { name: "hemo-core", source: .Path { path: "../hemo-core" }, caps: [] }
    ]
}
```

Register it in root `workspace.blood`:

```blood
Workspace {
    members: [
        "packages/hemo-core",
        "packages/hemo-scodoc",
        "packages/hemo-moodle",
        "packages/hemo-timetable",
        "packages/hemo-cli",
    ]
}
```

### 2. Define normalized strict types (`src/types.blood`)

Use `namespace hemo.<service>` and model clean domain types with `@derive(Eq, Show, std.Json)` (plus `Copy` for pure-scalar structs/enums):

- Hide legacy field names, magic integers, and null sentinels behind strict enums and `Option<T>`.
- Include a `pub struct Config` holding `base_url`, `service_id`, and `cache_ttl_ms`.

### 3. Write pure parsers (`src/parse.blood`)

- Parse raw upstream payloads using `std.json.Doc` / `std.json.Cursor`.
- Keep parsers 100% pure (no `needs` clause); map wire errors to `hemo.core.Error.parse(...)`.
- Never embed real student identifiers, university domains, or credentials.

### 4. Write effect-driven client functions (`src/client.blood`)

- Expose URL builders (`pub fn ..._url(config: Config, ...) -> str`) so mock route setup and tests stay deterministic.
- Delegate fetch/auth/cache/retry to `hemo.core.fetch_authenticated_cached`.
- Emit structured logs via `hemo.core.log_info(.LogServiceFetch, ...)` and `.LogServiceParsed` (never hardcode log strings).

### 5. Add strictly synthetic fixtures and tests

- Place synthetic JSON payloads in `fixtures/<service>/` (use obviously fake aliases like `student-demo-01` and `example.test` hosts).
- Add `packages/hemo-<service>/src/<service>_tests.blood` covering:
  - pure parser edge cases (missing fields, malformed payloads, sentinel values),
  - effect-mocked client calls (`Http.Mock`, `Auth.Memory`, `Cache.Memory`, `Retry.Immediate`, `Clock.Fixed`, `Logger.Memory`, `I18n.Catalog`).

### 6. Optionally wire into `hemo-cli`

If the new service should appear in the offline demo CLI:

1. Add the path dependency in `packages/hemo-cli/package.blood` (keep `caps: []` on the `Dep`).
2. Add the subcommand in `packages/hemo-cli/src/args.blood` and mock routes in `packages/hemo-cli/src/demo.blood`.
3. Update `CliUsageCommands` in `packages/hemo-core/src/i18n_en.blood` and `i18n_fr.blood`.

### 7. Verify everything

Run the full Blood verification gate before opening a pull request:

```sh
blood check
blood lint
blood test
```
