<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# `hemo-ent`

Instance-agnostic, effect-driven client for **TYPO3 / CAS university ENT portals** (`ul2fecas`, `umyapps`, `news`, `umoodle`, `todolist`, `seum`, `udashboard`), written in **100% Blood**.

`hemo-ent` declares `caps: []` and depends **only** on `hemo-core` — zero coupling to `hemo-moodle`, `hemo-scodoc`, or any specific university domain. The exact same code runs live over Blood's native TLS 1.3 + CookieJar + CAS stack (`hemo-live`) and offline against deterministic mock layers (`hemo-core`).

## Features & Endpoints Covered

### Discovery & Read Operations

| Operation | Underlying TYPO3 / ENT Endpoint | Returns |
|---|---|---|
| `discover_portal_info(config)` | `GET /` (unauthenticated) | `PortalInfo` (title, dynamic CAS `login_url`, anonymous quick-links) |
| `get_dashboard(config)` | `GET /` | `Dashboard` (profile, widgets, favorite apps, news, Moodle links, tasks, bookmarks, CSRF reorder token) |
| `get_apps(config)` | `GET /mes-applications` | `AppCatalog` (favorites, categories, full application directory with favorite flags & fiche links) |
| `get_news(config)` | `GET /etu/actualites` | `Vec<NewsItem>` (featured & standard campus articles) |
| `get_moodle_courses(config)` | `GET /mes-cours-moodle` | `Vec<MoodleCourseLink>` (with extracted numeric Moodle `course_id`) |
| `list_tasks(config)` | `GET /` (`tx_todolist_todolist`) | `Vec<TodoTask>` |
| `list_bookmarks(config)` | `GET /` (`tx_seum_mysignet`) | `Vec<Bookmark>` |
| `list_spaces(config)` | `GET /espaces-thematiques` | `SpaceCatalog` (subscribable spaces + `X-TYPO3-RequestToken`) |
| `get_preferences(config)` | `GET /preferences` | `DashboardPreferences` (widget column/order + `X-TYPO3-RequestToken`) |

### Write / Mutation Operations (for Building Your Own App)

| Operation | Underlying Endpoint | Notes |
|---|---|---|
| `add_favorite_app(config, app_id)` | `GET /?tx_umyapps_allapp[action]=add&tx_umyapps_allapp[app]=<id>&...` | Invalidates apps & dashboard cache |
| `remove_favorite_app(config, app_id)` | `GET /?tx_umyapps_allapp[action]=remove&tx_umyapps_allapp[app]=<id>&...` | Invalidates apps & dashboard cache |
| `reorder_favorite_apps(config, app_ids)` | `GET /?no_cache=1&tx_umyapps_favorite[action]=move&tx_umyapps_favorite[applist]=<csv>&...` | Persists custom favorite app ordering |
| `refresh_moodle_courses_cache(config)` | `GET /?tx_umoodle_umycourses[action]=removeCache&...` | Clears server-side Moodle widget cache |
| `save_task(config, input)` | `POST /?tx_todolist_todolist[action]=task&...` | Creates (empty `task_id`) or updates a task; returns `TodoActionResult` |
| `set_task_done(config, task_id, done)` | `POST /?tx_todolist_todolist[action]=done&...` | Marks task complete or incomplete (`done=1\|0`) |
| `delete_task(config, task_id)` | `POST /?tx_todolist_todolist[action]=delete&...` | Deletes task and returns JSON confirmation |
| `sort_tasks(config, task_ids)` | `POST /?tx_todolist_todolist[action]=sort&...` | Persists custom Todo List order (`sort[0]=...`) |
| `dismiss_task_reminders(config)` | `POST /?tx_todolist_todolist[action]=reminder&...` | Dismisses pending reminder alerts |
| `create_bookmark(config, page_id, sys_id, title)` | `GET /?tx_seum_mysignet[action]=create&...` | Pins an ENT page to personal bookmarks |
| `delete_bookmark_by_page(config, page_id)` | `GET /?tx_seum_mysignet[action]=delete&...` | Removes bookmark by TYPO3 `pageid` |
| `delete_bookmark_from_home(config, signet_id)` | `GET /?tx_seum_mysignet[action]=deleteFromHome&...` | Removes bookmark by `data-suid` |
| `subscribe_space(config, space_id, csrf_token)` | `POST /?tx_udashboard_page[action]=add&...` | Sends `X-TYPO3-RequestToken` (auto-fetched if empty) |
| `unsubscribe_space(config, space_id, csrf_token)` | `POST /?tx_udashboard_page[action]=removepage&...` | Sends `X-TYPO3-RequestToken` (auto-fetched if empty) |
| `add_dashboard_widget(config, widget_id, csrf_token)` | `POST /?tx_udashboard_content[action]=add&...` | Adds a dashboard block with CSRF token |
| `remove_dashboard_widget(config, widget_id, csrf_token)` | `POST /?tx_udashboard_content[action]=remove&...` | Removes a dashboard block with CSRF token |
| `reorder_dashboard(config, columns, moved_id, csrf_token)` | `POST /?tx_udashboard_content[action]=reorder&...` | Saves multi-column dashboard layout |
| `logout(config)` | `GET /?logintype=logout&tx_ul2fecas_pi1[cmd]=CASOFF` | Ends portal CAS session & invalidates local auth |

## Library Usage Example (Your Own Blood App)

```blood
let ent = hemo.ent.Config {
    base_url: "https://ent.example.edu"
}

// Run live over Blood native TLS 1.3 + CookieJar + CAS (`hemo.live.Http.Live`),
// or swap in `hemo.core.Http.Mock(move table)` for deterministic offline tests.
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
        let news = hemo.ent.get_news(ent)?
        let created = hemo.ent.save_task(ent, hemo.ent.TodoTaskInput {
            name: "Submit lab report",
            color: "blue",
        })?
    }
}
```

## CLI Commands (Live & Mock)

```sh
# Public portal & CAS login discovery (no credentials needed)
blood run hemo.cli.main -- ent probe --live --url https://ent.example.edu

# Live over native Blood TLS 1.3 + dynamic CAS SSO
HEMO_ENT_URL="https://ent.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent dashboard --live --lang fr

HEMO_ENT_URL="https://ent.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent apps --live

# Offline mock fixtures
blood run hemo.cli.main -- ent dashboard
blood run hemo.cli.main -- ent apps --lang fr
blood run hemo.cli.main -- ent news
blood run hemo.cli.main -- ent courses
blood run hemo.cli.main -- ent tasks
blood run hemo.cli.main -- ent bookmarks
blood run hemo.cli.main -- ent spaces
blood run hemo.cli.main -- ent preferences
```

## Testing

```sh
blood check
blood lint
blood test packages/hemo-ent
```
