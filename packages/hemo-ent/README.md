<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# `hemo-ent`

Multi-provider, effect-driven client for **university ENT portals**, written in **100% Blood**.

Instead of hardcoding a single university's portal engine, `hemo-ent` exposes one **provider-agnostic domain model & client facade** (`hemo.ent.*`) backed by isolated per-engine adapters under `src/providers/<engine>/`, automatic portal detection (`ProviderKind.Auto`), per-engine capability flags (`ProviderCapabilities`), and optional per-instance URL path overrides (`EndpointPaths`).

`hemo-ent` declares `caps: []` and depends **only** on `hemo-core` — zero coupling to `hemo-moodle`, `hemo-scodoc`, or any specific university domain. The exact same code runs live over Blood's native TLS 1.3 + CookieJar + CAS stack (`hemo-live`) and offline against deterministic mock layers (`hemo-core`).

## Supported ENT Providers

| Provider (`ProviderKind`) | CLI / Env Flag | Adapter Namespace | Status |
|---|---|---|---|
| `.Auto` (default) | `auto` | Auto-detects from landing HTML and caches `ent:provider:<base_url>` | Ready |
| `.Typo3Portal` | `typo3` | `hemo.ent.typo3` (`ul2fecas`, `umyapps`, `news`, `umoodle`, `todolist`, `seum`, `udashboard`) | Full read & write CRUD |

When a portal engine is not yet supported, or an adapter does not support a specific mutation, `hemo-ent` returns a typed `hemo.core.Error` with `kind: .Unsupported` (`MessageKey.ErrorUnsupported`) so apps can degrade gracefully using `portal.capabilities`.

## Package Layout

```text
packages/hemo-ent/src/
├── types.blood                  # Provider-agnostic models, ProviderKind, ProviderCapabilities, EndpointPaths, Config
├── detect.blood                 # Automatic engine detection (`detect_provider_from_html`), capability matrix & caching
├── html_scan.blood              # Shared pure HTML/URL/RFC 3986 helpers reused by all adapters
├── client.blood                 # Unified `hemo.ent.*` facade dispatching to the resolved provider adapter
├── ent_tests.blood              # Detection, capability, parser, and effect-mocked CRUD tests
└── providers/
    └── typo3/                   # Isolated `namespace hemo.ent.typo3` adapter
        ├── request.blood        # TYPO3 URL & form-body builders (honoring `config.paths`)
        ├── parse_dashboard.blood
        ├── parse_pages.blood
        └── adapter.blood        # TYPO3 read & CRUD operations
```

Synthetic fixtures follow the same per-provider layout under `fixtures/ent/<provider>/` (e.g., `fixtures/ent/typo3/`).

## Features & Operations

### Discovery & Read Operations

| Operation | Returns | Notes |
|---|---|---|
| `discover_portal_info(config)` | `PortalInfo` | Auto-detects `provider`, reports `capabilities`, title, dynamic CAS `login_url`, and anonymous quick-links |
| `resolve_provider(config)` | `ProviderKind` | Returns explicit provider immediately or probes & caches `.Auto` |
| `capabilities_for(provider)` | `ProviderCapabilities` | Feature flags (`dashboard`, `apps`, `favorites_write`, `news`, `moodle_links`, `tasks_crud`, `bookmarks_crud`, `spaces_crud`, `layout_write`) |
| `get_dashboard(config)` | `Dashboard` | Resolved `provider`, profile, widgets, favorite apps, news, Moodle links, tasks, bookmarks, reorder CSRF token |
| `get_apps(config)` | `AppCatalog` | Favorites, categories, full application directory with favorite flags & fiche links |
| `get_news(config)` | `Vec<NewsItem>` | Featured & standard campus articles |
| `get_moodle_courses(config)` | `Vec<MoodleCourseLink>` | Moodle shortcuts with extracted numeric `course_id` |
| `list_tasks(config)` | `Vec<TodoTask>` | Personal Todo List tasks |
| `list_bookmarks(config)` | `Vec<Bookmark>` | Personal portal bookmarks |
| `list_spaces(config)` | `SpaceCatalog` | Subscribable thematic spaces + anti-CSRF token |
| `get_preferences(config)` | `DashboardPreferences` | Widget column/order preferences + anti-CSRF token |

### Write / Mutation Operations (for Building Your Own App)

| Operation | TYPO3 Endpoint | Notes |
|---|---|---|
| `add_favorite_app(config, app_id)` | `GET /?tx_umyapps_allapp[action]=add&...` | Invalidates apps & dashboard cache |
| `remove_favorite_app(config, app_id)` | `GET /?tx_umyapps_allapp[action]=remove&...` | Invalidates apps & dashboard cache |
| `reorder_favorite_apps(config, app_ids)` | `GET /?no_cache=1&tx_umyapps_favorite[action]=move&...` | Persists custom favorite app ordering |
| `refresh_moodle_courses_cache(config)` | `GET /?tx_umoodle_umycourses[action]=removeCache&...` | Clears server-side Moodle widget cache |
| `save_task(config, input)` | `POST /?tx_todolist_todolist[action]=task&...` | Creates (empty `task_id`) or updates a task; returns `TodoActionResult` |
| `set_task_done(config, task_id, done)` | `POST /?tx_todolist_todolist[action]=done&...` | Marks task complete or incomplete (`done=1\|0`) |
| `delete_task(config, task_id)` | `POST /?tx_todolist_todolist[action]=delete&...` | Deletes task and returns JSON confirmation |
| `sort_tasks(config, task_ids)` | `POST /?tx_todolist_todolist[action]=sort&...` | Persists custom Todo List order (`sort[0]=...`) |
| `dismiss_task_reminders(config)` | `POST /?tx_todolist_todolist[action]=reminder&...` | Dismisses pending reminder alerts |
| `create_bookmark(config, page_id, sys_id, title)` | `GET /?tx_seum_mysignet[action]=create&...` | Pins an ENT page to personal bookmarks |
| `delete_bookmark_by_page(config, page_id)` | `GET /?tx_seum_mysignet[action]=delete&...` | Removes bookmark by page ID |
| `delete_bookmark_from_home(config, signet_id)` | `GET /?tx_seum_mysignet[action]=deleteFromHome&...` | Removes bookmark from home widget |
| `subscribe_space(config, space_id, csrf_token)` | `POST /?tx_udashboard_page[action]=add&...` | Sends `X-TYPO3-RequestToken` (auto-fetched if empty) |
| `unsubscribe_space(config, space_id, csrf_token)` | `POST /?tx_udashboard_page[action]=removepage&...` | Sends `X-TYPO3-RequestToken` (auto-fetched if empty) |
| `add_dashboard_widget(config, widget_id, csrf_token)` | `POST /?tx_udashboard_content[action]=add&...` | Adds a dashboard block with CSRF token |
| `remove_dashboard_widget(config, widget_id, csrf_token)` | `POST /?tx_udashboard_content[action]=remove&...` | Removes a dashboard block with CSRF token |
| `reorder_dashboard(config, columns, moved_id, csrf_token)` | `POST /?tx_udashboard_content[action]=reorder&...` | Saves multi-column dashboard layout |
| `logout(config)` | `GET /?logintype=logout&tx_ul2fecas_pi1[cmd]=CASOFF` | Ends portal CAS session & invalidates local auth |

## Library Usage Example (Your Own Blood App)

```blood
// Defaults to `provider: .Auto` — detects the portal engine dynamically.
// Override `provider` or `paths` only if an instance uses custom routes.
let ent = hemo.ent.Config {
    base_url: "https://ent.example.edu",
    provider: .Auto,
    paths: hemo.ent.EndpointPaths {
        news: "/actualites", // optional per-university override
    },
}

provide {
    http.DnsLookup,
    http.Client.Live,
    http.Client.Cookies(jar),
    http.Client.Decompress(16_777_216),
    hemo.live.Http.Live,
    hemo.live.Clock.Live,
    hemo.core.Cache.Memory(),
    hemo.live.Retry.Live(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.En),
} {
    let portal = hemo.ent.discover_portal_info(ent)?
    let _ = hemo.live.perform_cas_login(portal.login_url, username, password)?

    provide { hemo.live.Auth.Anonymous } {
        let dashboard = hemo.ent.get_dashboard(ent)?
        let catalog = hemo.ent.get_apps(ent)?

        // Feature-gate mutations cleanly across different university ENTs:
        if portal.capabilities.tasks_crud {
            let _ = hemo.ent.save_task(ent, hemo.ent.TodoTaskInput {
                name: "Submit lab report",
                color: "blue",
            })?
        }
    }
}
```

## CLI Commands (Live & Mock)

```sh
# Public portal discovery & automatic engine detection (no credentials needed)
blood run hemo.cli.main -- ent probe --live --url https://ent.example.edu

# Force an explicit provider via flag or HEMO_ENT_PROVIDER
blood run hemo.cli.main -- ent probe --live --url https://ent.example.edu --provider typo3

# Live over native Blood TLS 1.3 + dynamic CAS SSO
HEMO_ENT_URL="https://ent.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent dashboard --live --lang en

HEMO_ENT_URL="https://ent.example.edu" HEMO_ENT_PROVIDER="auto" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent apps --live

# Offline mock fixtures (fixtures/ent/typo3/)
blood run hemo.cli.main -- ent dashboard
blood run hemo.cli.main -- ent apps --provider typo3 --lang fr
blood run hemo.cli.main -- ent news
blood run hemo.cli.main -- ent courses
blood run hemo.cli.main -- ent tasks
blood run hemo.cli.main -- ent bookmarks
blood run hemo.cli.main -- ent spaces
blood run hemo.cli.main -- ent preferences
```

## Adding a New ENT Provider (e.g., uPortal, OpenENT)

Adding support for another university ENT engine requires **zero changes** to `hemo-core` or consumer code:

1. **Add the enum variant** in `src/types.blood` (`ProviderKind`, `.code()`, `.from_str()`).
2. **Register detection & capabilities** in `src/detect.blood` (`detect_provider_from_html` signature + `capabilities_for` matrix).
3. **Create an isolated adapter** under `src/providers/<engine>/` (`namespace hemo.ent.<engine>`) normalizing into `hemo.ent.*` domain types (return `hemo.core.Error.unsupported(...)` for any capability the engine lacks).
4. **Dispatch each operation** in `src/client.blood` (exhaustive `match` on `resolve_provider(config)?` guarantees nothing is missed).
5. **Add anonymized fixtures & tests** under `fixtures/ent/<engine>/` and `src/ent_tests.blood`.

## Testing

```sh
blood check
blood lint
blood test packages/hemo-ent
```
