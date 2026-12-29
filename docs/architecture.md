# Hemo Architecture & Design Decisions

Hemo is a **100% Blood** modular API toolkit built on Blood's algebraic effects (`service` / `layer` / `provide`). The same pure domain logic powers both **live HTTPS/TLS 1.3 + CAS SSO** requests and **deterministic offline mock tests** simply by swapping layers at the application root.

## 1. Monorepo Dependency Graph

Each university service lives in an isolated package depending **only** on `hemo-core`, while live networking lives in its own optional transport package `hemo-live`:

```text
                     ┌──────────────────────────────────────┐
                     │              hemo-core               │  caps: []
                     │  Http, Auth, Cache, Retry, Clock,    │  Zero university-specific
                     │  Logger, I18n, CAS, Error, Mocks     │  logic or external deps.
                     └───┬──────────┬──────────┬──────────┬─┘
          ┌──────────────┘          │          │          └───────────────┐
          ▼                         ▼          ▼                          ▼
 ┌─────────────────┐  ┌─────────────────┐  ┌──────────────────┐  ┌─────────────────────────┐
 │   hemo-scodoc   │  │   hemo-moodle   │  │     hemo-ent     │  │        hemo-live        │
 │  caps: []       │  │  caps: []       │  │  caps: []        │  │  Blood `http` + TLS 1.3 │
 │  UE, SAÉ, notes │  │  REST + AJAX    │  │  Multi-provider  │  │  TLS 1.2 fallback,      │
 │                 │  │                 │  │  (providers/*)   │  │  CookieJar + Apereo CAS │
 └────────┬────────┘  └────────┬────────┘  └────────┬─────────┘  └────────────┬────────────┘
          └────────────────────┴────────────────────┴─────────────────────────┘
                                                    ▼
                               ┌────────────────────────────────────────┐
                               │                hemo-cli                │
                               │  Live `--live` HTTPS/CAS OR offline    │
                               │  synthetic fixtures (`fixtures/`)      │
                               └────────────────────────────────────────┘
```

## 2. Effect-First Composition (`service` / `layer` / `provide`)

In Blood, algebraic effects are declared as `service` interfaces, requested by functions in their `needs { ... }` row, and supplied lexically at composition roots (`main` or `test`) with `provide { ... }`.

### Core Effects & Swappable Layers

| Effect (`service`) | Live Layer (`hemo-live`) | Offline Mock Layer (`hemo-core`) |
|---|---|---|
| `hemo.core.Http` | `hemo.live.Http.Live` / `Http.LiveAuto` (Blood `http.Client.Live` + TLS 1.3 + `Cookies` + tracked redirects + `Decompress`, with TLS 1.2 fallback) | `hemo.core.Http.Mock(move table)` + `HttpControl` |
| `hemo.core.Auth` | `hemo.live.Auth.Static` / `Auth.Anonymous` (CAS session via `CookieJar`) | `hemo.core.Auth.Memory(move table)` + `AuthControl` |
| `hemo.core.Cache` | `hemo.core.Cache.Memory()` | `hemo.core.Cache.Memory()` + `CacheControl` |
| `hemo.core.Retry` | `hemo.live.Retry.Live(policy)` | `hemo.core.Retry.Immediate(policy)` + `RetryControl` |
| `hemo.core.Clock` | `hemo.live.Clock.Live` (`std.sys.Clock`) | `hemo.core.Clock.Fixed(ms)` / `Clock.Manual(ms)` |
| `hemo.core.Logger` | `hemo.core.Logger.Memory()` | `hemo.core.Logger.Memory()` / `Logger.Null` |
| `hemo.core.I18n` | `hemo.core.I18n.Catalog(locale)` | `hemo.core.I18n.Catalog(locale)` |

### Dual Moodle Transport (`Rest` & `Ajax`)

French university Moodle deployments frequently enable Web Services (`enablewebservices: 1`) while disabling mobile token generation (`enablemobilewebservice: 0`) behind university CAS SSO. `hemo-moodle` handles both cleanly:

- **`TransportMode.Rest`:** `GET /webservice/rest/server.php?wsfunction=...&moodlewsrestformat=json` with `QueryBuilder` encoding indexed arrays and criteria.
- **`TransportMode.Ajax`:** `POST /lib/ajax/service.php?sesskey=<sesskey>&info=<methodname>` with `[{"index":0,"methodname":"...","args":{...}}]` over a CAS-authenticated `MoodleSession` cookie managed by Blood's `http.Client.Cookies`.

### Multi-Provider ENT Architecture (`hemo-ent`)

Unlike Moodle and ScoDoc_Notes, French universities run heterogeneous ENT portal engines (TYPO3 portals, uPortal/Esup, OpenENT, custom portals). `hemo-ent` keeps consumers insulated from portal engine differences through four layers:

1. **Unified provider-agnostic domain types (`src/types.blood`):** `ProviderKind` (`.Auto`, `.Typo3Portal`, ...), `ProviderCapabilities`, `EndpointPaths` (per-instance route overrides), `PortalInfo`, `Dashboard`, `AppCatalog`, `NewsItem`, `TodoTask`, `Bookmark`, `SpaceCatalog`, `DashboardPreferences`.
2. **Automatic engine detection & caching (`src/detect.blood`):** `detect_provider_from_html` identifies the portal engine from landing/dashboard signatures, and `resolve_provider` caches `ent:provider:<base_url>` so `.Auto` requires at most one probe per session.
3. **Isolated per-engine adapters (`src/providers/<engine>/`):** Each engine lives in its own sub-namespace (e.g., `namespace hemo.ent.typo3`), with synthetic fixtures organized under `fixtures/ent/<engine>/`.
4. **Graceful unsupported operations (`hemo.core.ErrorKind.Unsupported`):** When an engine does not support a mutation or a portal is unrecognized, adapters return `hemo.core.Error.unsupported(...)` (localized via `MessageKey.ErrorUnsupported`) while `capabilities_for(provider)` lets apps inspect capabilities up front.

### Universal Auto-Discovery & Portable Profiles (`hemo-discover`)

Hemo never hardcodes university presets or campus URLs inside the repository. Instead, `packages/hemo-discover/` (`caps: []`) discovers public endpoints dynamically from any university domain or student email:

- `hemo.discover.discover_campus("student@etu.example.edu", Options {})` probes public Moodle (`tool_mobile_get_public_config`), ENT landing signatures, ScoDoc Passerelle (`dataPremièreConnexion`), and the 26 live CROUS regional feeds (`feeds.json`), plus national Izly endpoints.
- The returned `CampusProfile` serializes cleanly to JSON (`hemo discover <domain> --live --json > campus.json`) and can be passed directly back into every CLI command via `--profile campus.json` / `HEMO_PROFILE=campus.json` (`parse_profile_json` auto-unwraps CLI envelopes as well as bare `CampusProfile` objects).
- Whenever a service is not found or an ENT portal uses an unsupported engine, `discover_campus` emits a localized EN/FR `SupportRequest` in `unsupported[]` carrying a pre-filled GitHub issue URL (`template=new_service.yml`), and `hemo-cli` populates `help_url` on `ErrorKind.Unsupported` (`exit_code: 6`) error envelopes.

## 3. Separation of Pure Normalization and Effects

Each service module splits cleanly into focused files:

1. `types.blood` — strict, normalized `@derive(Eq, Show, std.Json)` domain structs/enums.
2. `parse.blood` — 100% pure JSON parsers (`std.json.Doc`) taking `raw_json: str` and returning domain types or `fails { hemo.core.Error }`. Zero `needs`.
3. `client.blood` — thin effect-driven operations that assemble requests, compose `Cache` / `Auth` / `Retry` / `Http` / `Logger`, and hand payloads to `parse.blood`.

## 4. First-Class i18n (`MessageKey` + Locale Catalogs)

Errors (`hemo.core.Error`), structured log entries (`LogEntry`), and CLI output all carry typed `MessageKey` variants resolved via `hemo.core.I18n`:

- `packages/hemo-core/src/i18n_en.blood` (English default)
- `packages/hemo-core/src/i18n_fr.blood` (French)

Exhaustive `match` ensures adding a key or locale fails compilation until every catalog translates it.
