<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# Hemo

A modular, effect-driven API toolkit written in **100% Blood** for university services (**Scodoc_Notes** and **Moodle**) — supporting both **live HTTPS/TLS 1.3 + CAS SSO** via Blood's native `http` stack and **deterministic offline mock handlers** for instant tests.

## Architecture

```text
hemo/
├── workspace.blood              # Blood multi-package workspace manifest & capability grants
├── package.lock                 # Pinned Blood dependencies (http, tls, schedule)
├── blood-lint.json              # Strict Blood lexicon lint rules
├── packages/
│   ├── hemo-core/               # Algebraic effects, typed errors, CAS abstractions, EN/FR i18n, mocks (caps: [])
│   ├── hemo-scodoc/             # Normalized Scodoc_Notes types, pure parsers & effect client (caps: [])
│   ├── hemo-moodle/             # Moodle REST + AJAX/CAS types, query encoder, error mapping & client (caps: [])
│   ├── hemo-live/               # Real Blood HTTPS/TLS 1.3, CookieJar, Redirects & Apereo CAS SSO layers
│   └── hemo-cli/                # Localized JSON CLI running either `--live` HTTPS or offline mock fixtures
├── fixtures/
│   ├── scodoc/                  # Anonymized Scodoc_Notes JSON test fixtures
│   └── moodle/                  # Anonymized Moodle REST & AJAX JSON test fixtures
├── docs/
│   ├── architecture.md          # Effect wiring, live vs. mock layers & design decisions
│   └── adding-a-service.md      # How to add a new university service package
└── site/                        # Minimal monochrome Bento landing page (static HTML/CSS, EN | FR)
```

## Modules

| Package | Depends on | Role |
|---|---|---|
| [`hemo-core`](packages/hemo-core/) | `std` only | Service-agnostic algebraic effects (`Http`, `Auth`, `Cache`, `Retry`, `Clock`, `Logger`, `I18n`), typed `Error`, CAS helpers, EN/FR catalogs, reusable mock layers, and fixture loader |
| [`hemo-scodoc`](packages/hemo-scodoc/) | `hemo-core` | Normalized strict types (`SemesterSummary`, `Bulletin`, `TeachingUnit`, `ModuleSummary`, `Evaluation`, `Rank`, `AbsenceReport`), pure JSON normalizers, and effect-driven client |
| [`hemo-moodle`](packages/hemo-moodle/) | `hemo-core` | Ergonomic types (`PublicConfig`, `MoodleUser`, `Course`, `CourseSection`, `ModuleItem`, `FileAttachment`, `Assignment`, `Announcement`), `wsfunction` query encoder, REST + AJAX/CAS transport, and error mapping |
| [`hemo-live`](packages/hemo-live/) | `hemo-core`, `http` | Live 100% Blood transport layers (`Http.Live`, `Clock.Live`, `Retry.Live`, `Auth.Static`, `Auth.Anonymous`) and Apereo CAS SSO form login / `sesskey` extraction |
| [`hemo-cli`](packages/hemo-cli/) | all packages | Lightweight EN/FR JSON CLI wiring either `hemo-live` (`--live`) or synthetic fixtures (offline mode) |

Consumers depend only on the service modules they need (`hemo-core` + `hemo-scodoc`, or `hemo-core` + `hemo-moodle`, plus `hemo-live` when executing real HTTPS requests).

## Quick Start

### Prerequisites

- **Blood `0.0.24`** installed via [`anomalyco/blood`](https://github.com/anomalyco/blood) (`blood --version`)
- **Clang 16+** (Xcode Command Line Tools on macOS Apple Silicon, or Clang 16+ on Linux)

### Verify the workspace

```sh
blood pkg fetch
blood check
blood lint
blood test
```

### Live 100% Blood HTTPS requests (`--live`)

```sh
# Query any Moodle server's public capabilities & CAS discovery live over Blood TLS 1.3
blood run hemo.cli.main -- moodle public-config --live --url https://moodle.example.edu --lang fr --logs

# Authenticated live requests using a Moodle Web Services token (REST mode)
HEMO_MOODLE_URL="https://moodle.example.edu" \
HEMO_MOODLE_TOKEN="<your-token>" \
blood run hemo.cli.main -- moodle courses --live

# Authenticated live requests via university CAS SSO (AJAX + MoodleSession + sesskey mode)
HEMO_MOODLE_URL="https://moodle.example.edu" \
HEMO_CAS_USER="<your-username>" \
HEMO_CAS_PASS="<your-password>" \
blood run hemo.cli.main -- moodle courses --live --lang fr
```

### Offline mock demo (no network required)

```sh
# Print localized help (English default, or French with --lang fr)
blood run hemo.cli.main -- --help
blood run hemo.cli.main -- --help --lang fr

# Run the combined ScoDoc + Moodle mock demo
blood run hemo.cli.main -- demo

# Query individual mocked services
blood run hemo.cli.main -- scodoc bulletin --semester S3 --lang fr --logs
blood run hemo.cli.main -- moodle site-info --lang fr
blood run hemo.cli.main -- moodle contents --course 101
blood run hemo.cli.main -- moodle assignments --course 101
blood run hemo.cli.main -- moodle announcements
```

Set `HEMO_LANG=fr` in your environment to switch the default CLI locale.

## Documentation

- [Architecture & Effect Wiring](docs/architecture.md)
- [Adding a New University Service](docs/adding-a-service.md)
- [`hemo-moodle` Documentation](packages/hemo-moodle/README.md) ([FR](packages/hemo-moodle/README.fr.md))
- [Contributing Guide](CONTRIBUTING.md) ([Version française](CONTRIBUTING.fr.md))
- [AI Agent Guide](AGENT.md)
- [Static Monochrome Landing Page](site/index.html)

## License

Released under the [MIT License](LICENSE).
