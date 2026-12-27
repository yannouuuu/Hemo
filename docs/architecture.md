# Hemo Architecture & Design Decisions

> **Experimental Lab Notice:** Hemo is built in Blood (`0.0.24`, pre-alpha) to explore algebraic effects, capability ceilings, and modular API design. Blood's crypto and TLS libraries are unaudited, so Hemo intentionally omits production TLS and network transport and ships with offline mock layers only.

## 1. Monorepo Dependency Graph

Each university service lives in an isolated Blood package that depends **only** on `hemo-core`. Consumers pull only the packages they need:

```text
                ┌──────────────────────────────┐
                │          hemo-core           │  caps: []
                │  Http, Auth, Cache, Retry,   │  Zero university-specific
                │  Clock, Logger, I18n, CAS,   │  logic or types.
                │  Error, Mocks, Fixtures      │
                └──────────────┬───────────────┘
                 ┌─────────────┴─────────────┐
                 ▼                           ▼
   ┌──────────────────────────┐ ┌──────────────────────────┐
   │       hemo-scodoc        │ │       hemo-moodle        │  caps: []
   │  UE, Resource, SAÉ,      │ │  Course, Assignment,     │  Pure parsers +
   │  Bulletin, Absences      │ │  CourseFile, Announcement│  effect clients
   └─────────────┬────────────┘ └─────────────┬────────────┘
                 └─────────────┬──────────────┘
                               ▼
                ┌──────────────────────────────┐
                │          hemo-cli            │  caps: [.Fs, .Env, .Stdio]
                │  Localized JSON mock demo    │  NO .Net / NO .Process
                └──────────────────────────────┘
```

## 2. Capability-Enforced Security Boundary

Blood's `package.blood` manifest supports compile-time capability ceilings (`caps`):

- `hemo-core`, `hemo-scodoc`, and `hemo-moodle` declare `caps: []`. They cannot wire any ambient host capability directly.
- `hemo-cli` declares `caps: [.Fs, .Env, .Stdio]` — explicitly omitting `.Net`, `.Process`, and `.Unsafe`. Even if a contributor accidentally imported a socket or TLS package, `blood check` refuses it at compile time.

## 3. Effect-First Composition (`service` / `layer` / `provide`)

In Blood, algebraic effects are declared as `service` interfaces, requested by functions in their `needs { ... }` row, and supplied lexically at composition roots (`main` or `test`) with `provide { ... }`.

### Core Effects in `hemo-core`

| Effect (`service`) | Responsibility | Default Offline Layer |
|---|---|---|
| `hemo.core.Http` | Request/response transport | `Http.Mock(move table)` + `HttpControl` |
| `hemo.core.Auth` | Opaque per-service session lookup & invalidation | `Auth.Memory(move table)` + `AuthControl` |
| `hemo.core.Cache` | TTL-aware response caching (`needs { Clock }`) | `Cache.Memory()` + `CacheControl` |
| `hemo.core.Retry` | Retry policy & backoff wait scheduling | `Retry.Immediate(policy)` + `RetryControl` |
| `hemo.core.Clock` | Millisecond timestamps for TTLs and logs | `Clock.Fixed(ms)` / `Clock.Manual(ms)` |
| `hemo.core.Logger` | Structured, localized event recording | `Logger.Memory()` + `LoggerControl` / `Logger.Null` |
| `hemo.core.I18n` | Key-based EN/FR translation (`MessageKey`) | `I18n.Catalog(locale)` |

### Request Pipeline (`fetch_authenticated_cached`)

Every service client call composes these effects without hardcoding concrete backends:

```text
client call (e.g. hemo.scodoc.fetch_bulletin)
  ├── 1. Cache.get(key)  ──[hit & not expired via Clock]──▶ parse & return
  ├── 2. Auth.session(service_id)  ──[expired]──▶ Auth.invalidate + refresh
  ├── 3. send_with_retry(request)
  │        ├── Http.send(request)
  │        ├── 429 / 5xx / transport ──▶ Retry.wait(attempt, backoff) & retry
  │        └── 401 Unauthorized ──▶ Auth.invalidate + single re-fetch
  ├── 4. Cache.put(key, body, ttl_ms)
  └── 5. Pure parser (`parse.blood`) normalizes raw JSON into strict types
```

Because `provide { ... }` in Blood topologically sorts layer dependencies (`Cache.Memory` needs `Clock`; `Auth.Memory` needs `Clock`), callers wire the entire mock stack in a single flat `provide` block and get automatic LIFO cleanup of stateful `Shared<Mutex<T>>` layer fields on exit.

## 4. Separation of Pure Normalization and Effects

Each service module splits cleanly into three files:

1. `types.blood` — strict, normalized `@derive(Eq, Show, std.Json)` domain structs/enums with zero wire-format noise.
2. `parse.blood` — 100% pure JSON parsers (`std.json.Doc`) taking `raw_json: str` and returning domain types or `fails { hemo.core.Error }`. Zero `needs`.
3. `client.blood` — thin effect-driven operations that assemble URLs, call `hemo.core.fetch_authenticated_cached`, log via `MessageKey`, and hand raw JSON to `parse.blood`.

This split guarantees that upstream quirks — such as ScoDoc's `"~"` missing-grade strings or Moodle's HTTP-200 `{"exception": ...}` error payloads — are tested in isolation without mocking HTTP at all.

## 5. First-Class i18n (`MessageKey` + Locale Catalogs)

Errors (`hemo.core.Error`), structured log entries (`LogEntry`), and CLI banners/usage all carry typed `MessageKey` variants rather than hardcoded prose:

- `packages/hemo-core/src/i18n_en.blood` (English default)
- `packages/hemo-core/src/i18n_fr.blood` (French)

Because Blood enforces exhaustive `match` over `MessageKey`, adding a new key or a new `Locale` variant causes a compile-time error if any locale file omits a translation.
