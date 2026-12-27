<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# Hemo

A modular, effect-driven experimental API toolkit written in **100% Blood** for university services (**Scodoc_Notes** and **Moodle**).

> [!WARNING]
> **Experimental / Lab Project — Not for Production**
>
> Hemo is an experimental research codebase built to explore [Blood](https://github.com/anomalyco/blood)'s algebraic effects (`service` / `layer` / `provide`), capability ceilings (`caps`), and modular workspace design.
>
> - Blood (`0.0.24`) is early pre-alpha with no backward-compatibility guarantees before `1.0`.
> - Blood's cryptography and TLS packages are unaudited.
> - **Hemo makes zero real network calls and never handles real credentials or student data.** Every library package declares `caps: []` and `hemo-cli` omits `.Net` at compile time, running strictly against offline mock effect handlers and synthetic JSON fixtures.

## Architecture

```text
hemo/
├── workspace.blood              # Blood multi-package workspace manifest
├── blood-lint.json              # Strict Blood lexicon lint rules
├── packages/
│   ├── hemo-core/               # Algebraic effects, typed errors, CAS flow, i18n (EN/FR), mock layers (caps: [])
│   ├── hemo-scodoc/             # Normalized Scodoc_Notes types, pure parsers & effect client (caps: [])
│   ├── hemo-moodle/             # Ergonomic Moodle wrappers hiding legacy REST quirks (caps: [])
│   └── hemo-cli/                # Offline JSON demo CLI wired to mock handlers (caps: [.Fs, .Env, .Stdio])
├── fixtures/
│   ├── scodoc/                  # Strictly synthetic Scodoc_Notes JSON payloads
│   └── moodle/                  # Strictly synthetic Moodle REST JSON payloads
├── docs/
│   ├── architecture.md          # Effect wiring, capability ceilings & design decisions
│   └── adding-a-service.md      # How to add a new university service package
└── site/                        # Minimal monochrome Bento landing page (static HTML/CSS, EN | FR)
```

## Modules

| Package | Depends on | Capabilities (`caps`) | Role |
|---|---|---|---|
| [`hemo-core`](packages/hemo-core/) | `std` only | `[]` | Service-agnostic algebraic effects (`Http`, `Auth`, `Cache`, `Retry`, `Clock`, `Logger`, `I18n`), typed `Error`, CAS negotiation, EN/FR catalogs, reusable mock layers, and fixture loader |
| [`hemo-scodoc`](packages/hemo-scodoc/) | `hemo-core` | `[]` | Normalized strict types (`SemesterSummary`, `Bulletin`, `TeachingUnit`, `ModuleSummary`, `Evaluation`, `Rank`, `AbsenceReport`), pure JSON normalizers, and effect-driven client |
| [`hemo-moodle`](packages/hemo-moodle/) | `hemo-core` | `[]` | Ergonomic types (`Course`, `Assignment`, `CourseFile`, `Announcement`), HTTP-200 exception detection, nested JSON flattening, and effect-driven client |
| [`hemo-cli`](packages/hemo-cli/) | `hemo-core`, `hemo-scodoc`, `hemo-moodle` | `[.Fs, .Env, .Stdio]` | Lightweight localized CLI producing clean JSON output from synthetic fixtures and mock handlers |

Consumers depend only on the service modules they need (`hemo-core` + `hemo-scodoc`, or `hemo-core` + `hemo-moodle`), and adding a new university service (timetable, campus card, dining, etc.) requires zero edits to existing service modules.

## Quick Start (Local Mock Demo)

### Prerequisites

- **Blood `0.0.24`** installed via [`anomalyco/blood`](https://github.com/anomalyco/blood) (`blood --version`)
- **Clang 16+** (Xcode Command Line Tools on macOS Apple Silicon, or Clang 16+ on Linux)

### Verify the workspace

```sh
blood check
blood lint
blood test
```

### Run the offline mock CLI

```sh
# Print localized help (English default, or French with --lang fr)
blood run hemo.cli.main -- --help
blood run hemo.cli.main -- --help --lang fr

# Run the full combined ScoDoc + Moodle mock demo (shows cache hit stats)
blood run hemo.cli.main -- demo

# Query Scodoc_Notes bulletin in French with structured effect logs
blood run hemo.cli.main -- scodoc bulletin --semester S3 --lang fr --logs

# Query Moodle courses, assignments, files, or announcements
blood run hemo.cli.main -- moodle courses
blood run hemo.cli.main -- moodle assignments --course 101
blood run hemo.cli.main -- moodle files --course 101
blood run hemo.cli.main -- moodle announcements --course 101
```

You can also set `HEMO_LANG=fr` in your environment to switch the default CLI locale.

## Documentation

- [Architecture & Effect Wiring](docs/architecture.md)
- [Adding a New University Service](docs/adding-a-service.md)
- [Contributing Guide](CONTRIBUTING.md) ([Version française](CONTRIBUTING.fr.md))
- [AI Agent Guide](AGENT.md)
- [Static Monochrome Landing Page](site/index.html)

## License

Released under the [MIT License](LICENSE).
