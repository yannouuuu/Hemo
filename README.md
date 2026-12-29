<div align="center">

<img alt="Hemo — University APIs, distilled in 100% Blood." src="docs/assets/hemo-readme-banner@2x.png" width="1280">

<br>

Modular, effect-driven clients for **Scodoc_Notes**, **Moodle**, **ENT portals**, **Izly**, and **CROUS** — running identically over native Blood HTTP/TLS 1.3 and deterministic offline mocks.

<br>

[![CI](https://img.shields.io/github/actions/workflow/status/yannouuuu/Hemo/ci.yml?branch=main&style=flat-square&label=CI&color=111111&labelColor=e5e5e5)](https://github.com/yannouuuu/Hemo/actions/workflows/ci.yml)
[![Blood](https://img.shields.io/badge/Blood-0.0.25-111111?style=flat-square&labelColor=e5e5e5)](https://github.com/anomalyco/blood)
[![i18n](https://img.shields.io/badge/i18n-EN%20%7C%20FR-111111?style=flat-square&labelColor=e5e5e5)](packages/hemo-core/src/i18n.blood)
[![License](https://img.shields.io/badge/license-MIT-111111?style=flat-square&labelColor=e5e5e5)](LICENSE)

<br>

[Quick Start](#quick-start) · [Architecture](#architecture) · [Modules](#modules) · [CLI Reference](#cli-reference) · [Docs](docs/architecture.md) · [Website](website/)

**English** · [Français](README.fr.md)

</div>

---

## Why Hemo

- **One client, any transport.** Domain packages (`hemo-scodoc`, `hemo-moodle`, `hemo-ent`, `hemo-izly`, `hemo-crous`) stay pure (`caps: []`) and express HTTP, auth, caching, retries, time, logging, and i18n through Blood algebraic effects. Swap `hemo.live.Http.Live` for `hemo.core.Http.Mock` in a single `provide` block.
- **Zero legacy API noise.** Hides ScoDoc's mixed `"~"`/`"15.42"` grade formats and Moodle's `wsfunction` parameter arrays, HTTP-200 exceptions, and CAS `lib/ajax/service.php` batch envelopes behind strict `@derive(Eq, Show, std.Json)` types.
- **100% Blood, built to extend.** Native TLS 1.3, `CookieJar`, Apereo CAS login, and EN/FR localization — zero external runtimes. Pull only the service package you need.

```rust
let moodle = hemo.moodle.Config { base_url: "https://moodle.example.edu" }

provide {
    http.DnsLookup,
    http.Client.Live,
    http.Client.Cookies(jar),
    http.Client.Redirects(http.RedirectConfig {}),
    http.Client.Decompress(16_777_216),
    hemo.live.Http.Live,
    hemo.live.Clock.Live,
    hemo.core.Cache.Memory(),
    hemo.live.Retry.Live(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.En),
} {
    let config = hemo.moodle.get_public_config(moodle)?
    let courses = hemo.moodle.get_courses(moodle)?
}
```

---

## Architecture

```mermaid
graph TD
    Core["hemo-core<br/>Effects · Errors · CAS · EN/FR i18n · Mocks"]
    ScoDoc["hemo-scodoc<br/>UE · Resources · SAÉ · Grades · Absences"]
    Moodle["hemo-moodle<br/>REST & AJAX/CAS · Courses · Sections · Deadlines"]
    Ent["hemo-ent<br/>Dashboard · Apps · News · Todos · Bookmarks · Spaces"]
    Izly["hemo-izly<br/>SOAP/REST · Balance · Tariff · History · HOTP QR"]
    Crous["hemo-crous<br/>Regions · Restaurants · Daily Menus · News"]
    Discover["hemo-discover<br/>Live Auto-Discovery · CampusProfile · Issue Feedback"]
    Live["hemo-live<br/>Blood HTTP · TLS 1.3/1.2 · CookieJar · Apereo CAS"]
    CLI["hemo-cli<br/>Localized JSON CLI (--live / offline)"]

    Core --> ScoDoc
    Core --> Moodle
    Core --> Ent
    Core --> Izly
    Core --> Crous
    Core --> Live
    ScoDoc --> Discover
    Moodle --> Discover
    Ent --> Discover
    Izly --> Discover
    Crous --> Discover
    ScoDoc --> CLI
    Moodle --> CLI
    Ent --> CLI
    Izly --> CLI
    Crous --> CLI
    Discover --> CLI
    Live --> CLI
```

---

## Modules

| Package | Dependencies | Responsibility |
|---|---|---|
| **[`hemo-core`](packages/hemo-core/)** | `std` | Service-agnostic effects (`Http`, `Auth`, `Cache`, `Retry`, `Clock`, `Logger`, `I18n`), typed `Error`, CAS abstractions, EN/FR catalogs, and mock layers |
| **[`hemo-scodoc`](packages/hemo-scodoc/)** | `hemo-core` | Instance-agnostic ScoDoc_Notes / Passerelle client (`InitialSession`, BUT & DUT `Bulletin`, `TeachingUnit`, `AbsenceReport`, `SemesterHistograms`) ([docs](packages/hemo-scodoc/README.md)) |
| **[`hemo-moodle`](packages/hemo-moodle/)** | `hemo-core` | Ergonomic Moodle types (`PublicConfig`, `MoodleUser`, `Course`, `CourseSection`, `Assignment`, `Announcement`), `QueryBuilder`, REST + AJAX/CAS transport ([docs](packages/hemo-moodle/README.md)) |
| **[`hemo-ent`](packages/hemo-ent/)** | `hemo-core` | Multi-provider ENT client with automatic engine detection (`ProviderKind.Auto`), capability matrix (`ProviderCapabilities`), per-instance `EndpointPaths`, and isolated adapters (starting with `typo3` full read/write CRUD) ([docs](packages/hemo-ent/README.md)) |
| **[`hemo-izly`](packages/hemo-izly/)** | `hemo-core` | Pure Blood Izly CROUS payment client (SOAP `Logon`/activation, REST balance, CROUS scholarship tariff, merged operations, `LogonLight` refresh, and offline HMAC-SHA1 HOTP payment codes) ([docs](packages/hemo-izly/README.md)) |
| **[`hemo-crous`](packages/hemo-crous/)** | `hemo-core` | Pure Blood CROUS Mobile v2 client covering all 26 regions, full 20-field restaurant catalogs (hours, opening bitmask, coords, contact, payments, inline menus), structured XML daily menus, and regional news ([docs](packages/hemo-crous/README.md)) |
| **[`hemo-discover`](packages/hemo-discover/)** | `hemo-core`, services | Pure (`caps: []`) universal campus auto-discovery (`discover_campus`) and portable `CampusProfile` loader — zero hardcoded university URLs, with localized EN/FR GitHub issue links when a service or ENT engine is not yet supported ([docs](packages/hemo-discover/README.md)) |
| **[`hemo-live`](packages/hemo-live/)** | `hemo-core`, `http` | Live 100% Blood HTTPS/TLS 1.3 (with automatic TLS 1.2 fallback for legacy servers), `CookieJar`, redirect middleware, and dynamic Apereo CAS SSO |
| **[`hemo-cli`](packages/hemo-cli/)** | workspace | EN/FR JSON CLI running live university queries (`--live`) or offline synthetic demos |

---

## Quick Start

Requires **[Blood `0.0.25`](https://github.com/anomalyco/blood)** and **Clang 16+**.

### 1. Fetch & verify

```sh
blood pkg fetch
blood check && blood lint && blood test
```

### 2. Discover any campus & run live over Blood HTTPS / CAS

Zero hardcoded campus presets — auto-discover any university domain or student email once, save the resulting JSON profile, and reuse it across every service (or pass any `--url` directly):

```sh
# 1. Auto-discover Moodle, ENT, ScoDoc, CROUS & Izly for ANY university domain (no credentials)
blood run hemo.cli.main -- discover example.edu --live --json > campus.json

# 2. Reuse the discovered profile across every service via --profile (or HEMO_PROFILE)
blood run hemo.cli.main -- ent probe --live --profile campus.json
blood run hemo.cli.main -- moodle public-config --live --profile campus.json
blood run hemo.cli.main -- crous restaurants --live --profile campus.json

# 3. Authenticated ENT, ScoDoc, or Moodle via native Blood TLS 1.3 + CAS
HEMO_PROFILE="campus.json" HEMO_CAS_USER="<username>" HEMO_CAS_PASS="<password>" \
  blood run hemo.cli.main -- ent dashboard --live --lang en

HEMO_PROFILE="campus.json" HEMO_CAS_USER="<username>" HEMO_CAS_PASS="<password>" \
  blood run hemo.cli.main -- moodle courses --live --lang en

# Or point directly at any custom URL (e.g. a department ScoDoc host or Moodle token)
HEMO_SCODOC_URL="https://notes.example.edu" HEMO_CAS_USER="<username>" HEMO_CAS_PASS="<password>" \
  blood run hemo.cli.main -- scodoc bulletin --live --lang en

HEMO_MOODLE_URL="https://moodle.example.edu" HEMO_MOODLE_TOKEN="<token>" \
  blood run hemo.cli.main -- moodle courses --live
```

> If `hemo discover` finds an unsupported ENT portal engine or missing service, the JSON response includes a localized `unsupported[]` notice with a pre-filled [GitHub new-service issue link](https://github.com/yannouuuu/Hemo/issues/new?template=new_service.yml) so you can request support in one click.

### 3. Run offline against synthetic fixtures

```sh
blood run hemo.cli.main -- demo
blood run hemo.cli.main -- scodoc bulletin --semester 142 --lang fr --logs
blood run hemo.cli.main -- moodle contents --course 101
```

---

## CLI Reference

<details>
<summary>All commands &amp; flags</summary>

<br>

| Command | Description |
|---|---|
| `demo` | Combined ScoDoc + Moodle + ENT + Izly + CROUS mock showcase with cache stats |
| `discover <domain\|email> [--live]` | Auto-discover Moodle, ENT, ScoDoc, CROUS & Izly endpoints and emit localized GitHub issue links for unsupported portals |
| `scodoc probe [--live --url ...]` | Discover Passerelle SSO/CAS redirect URL without credentials |
| `scodoc init` | Bootstrap Passerelle session config, semesters & latest snapshot |
| `scodoc semesters` | List normalized semesters |
| `scodoc bulletin [--semester <id>]` | Fetch normalized BUT/DUT UE, Resource, SAÉ grades & ranks |
| `scodoc absences [--semester <id>]` | Fetch aggregated absence report with official ScoDoc totals |
| `scodoc histograms [--semester <id>]` | Fetch 21-bucket cohort score distributions (`histosSemestre`) |
| `moodle public-config [--live --url ...]` | Discover site capabilities & CAS login URL |
| `moodle site-info` | Authenticated Moodle user profile |
| `moodle courses` | Enrolled courses (REST or CAS AJAX) |
| `moodle contents [--course 101]` | Structured course sections, modules & attachments |
| `moodle assignments [--course 101]` | Deadlines, submission states & late flags |
| `moodle files [--course 101]` | Flattened course file attachments |
| `moodle announcements [--course 101]` | Course forum announcements |
| `ent probe [--live --url ...] [--provider <auto\|typo3>]` | Detect ENT portal engine, capabilities, CAS login URL & public links |
| `ent dashboard` | Full authenticated ENT dashboard (profile, widgets, favorites, news, Moodle links, tasks, bookmarks) |
| `ent apps` | Complete categorized application directory with favorite flags |
| `ent news` | Campus news feed (featured & standard articles) |
| `ent courses` | Moodle course shortcuts surfaced by ENT |
| `ent tasks` | Personal Todo List tasks |
| `ent bookmarks` | Personal portal bookmarks (`seum`) |
| `ent spaces` | Subscribable thematic campus spaces + CSRF token |
| `ent preferences` | Dashboard widget layout preferences + CSRF token |
| `izly summary` | Combined Izly balance, CROUS tariff & merged transaction history |
| `izly balance` | Real-time Izly EUR balance (`IsSessionValid`) |
| `izly tariff` | CROUS student tariff & scholarship status (`GetContactDetails`) |
| `izly operations` | Payments, top-ups & transfers sorted newest-first (`GetHomePageOperations`) |
| `izly otp` | Offline HMAC-SHA1 payment QR code & next counter |
| `izly login` / `tokenize` / `refresh` | 2-step SOAP login/activation and `LogonLight` session refresh |
| `crous regions` | List all 26 national CROUS regional feeds (`feeds.json`) |
| `crous restaurants [--region <slug> \| -p <file>]` | Full 20-field restaurant catalog + inline menus (`crous-<region>.min.json`) |
| `crous restaurant --restaurant <id>` | Single CROUS restaurant details |
| `crous menus [--restaurant <id>]` | Structured daily XML menus & closure notices (`menu2014.xml`) |
| `crous news [--region <slug> \| -p <file>]` | Regional CROUS news articles (`actu.xml`) |

**Global flags:** `--live`, `--json` (auto-enabled when piped), `-p` / `--profile <campus.json>` (or `HEMO_PROFILE`), `--url <base_url>`, `--moodle-url` / `--ent-url` / `--scodoc-url <url>`, `--provider <auto|typo3>` (or `HEMO_ENT_PROVIDER`), `--region <slug>` (or `HEMO_CROUS_REGION`), `--restaurant <id>` (or `HEMO_CROUS_RESTAURANT`), `--lang <en|fr>` (or `HEMO_LANG`), `--fixtures <dir>`, `--logs`, `--compact`, `-h` / `--help`.

</details>

---

## Documentation & Community

| Resource | Link |
|---|---|
| Using Hemo from Any Language (CLI JSON & `quicktype`) | [docs/usage.md](docs/usage.md) · [`schema/`](schema/) |
| Architecture & Effect Wiring | [docs/architecture.md](docs/architecture.md) |
| Adding a New University Service | [docs/adding-a-service.md](docs/adding-a-service.md) |
| `hemo-scodoc` Package Guide | [packages/hemo-scodoc/README.md](packages/hemo-scodoc/README.md) · [FR](packages/hemo-scodoc/README.fr.md) |
| `hemo-moodle` Package Guide | [packages/hemo-moodle/README.md](packages/hemo-moodle/README.md) · [FR](packages/hemo-moodle/README.fr.md) |
| `hemo-ent` Package Guide | [packages/hemo-ent/README.md](packages/hemo-ent/README.md) · [FR](packages/hemo-ent/README.fr.md) |
| `hemo-izly` Package Guide | [packages/hemo-izly/README.md](packages/hemo-izly/README.md) · [FR](packages/hemo-izly/README.fr.md) |
| `hemo-crous` Package Guide | [packages/hemo-crous/README.md](packages/hemo-crous/README.md) · [FR](packages/hemo-crous/README.fr.md) |
| `hemo-discover` Package Guide | [packages/hemo-discover/README.md](packages/hemo-discover/README.md) · [FR](packages/hemo-discover/README.fr.md) |
| Contributing Guide | [CONTRIBUTING.md](CONTRIBUTING.md) · [FR](CONTRIBUTING.fr.md) |
| AI Agent Guide | [AGENT.md](AGENT.md) |

<br>

<div align="center">
  <sub>MIT License · 100% Blood</sub>
</div>
