<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# `hemo-scodoc`

Instance-agnostic, effect-driven client for **ScoDoc_Notes / Passerelle** (`services/data.php?q=...`), written in **100% Blood**.

`hemo-scodoc` declares `caps: []` and depends **only** on `hemo-core` — zero coupling to `hemo-moodle` or any specific university host. The exact same code runs live over HTTPS + dynamic CAS SSO discovery (`hemo-live`) and offline against deterministic mock layers (`hemo-core`).

## What It Normalizes

- **Works on any Passerelle instance:** `discover_auth_redirect(config)` probes `dataPremièreConnexion` and dynamically resolves each institution's `{"redirect": "/services/doAuth.php"}` (or custom absolute SSO URL) without hardcoding any university domain or CAS host.
- **UTF-8 Passerelle query encoding:** `QueryBuilder` RFC 3986-encodes accented actions (`dataPremièreConnexion`, `relevéEtudiant`, `semestresEtudiant`, `histosSemestre`, `listeNotes`, `getReportPageMessage`) and optional staff `etudiant` filters.
- **Both BUT (ScoDoc 9+) & classic DUT layouts:** Normalizes object-keyed BUT maps (`ues`, `ues_capitalisees`, `ressources`, `saes`, Sport/Bonus `type == 1` UEs, per-UE `poids`, jury decisions, badges, appreciations), array-based DUT bulletins (`ue` -> `module` -> `evaluation`), and unpublished notices (`publie: false`) into one strict `Bulletin` model.
- **PHP & ScoDoc wire quirks:** Tolerates mixed integer/string IDs, French decimal commas (`"15,42"`), missing grade sentinels (`"~"`, `"ABS"`, `"EXC"`, `"NI"`, `"NP"`, `"ATT"`, `null`), empty PHP arrays `[]` standing in for `{}` maps, `"too low"` histogram sentinels, and integer `matiereComplet` IDs resolved against the bulletin's resource/SAE catalog.
- **HTTP-200 error & redirect envelopes:** Translates HTML SSO login pages, `{"redirect": "..."}` payloads, and `{"erreur": "..."}` messages into typed `hemo.core.Error` values backed by EN/FR `hemo.core.I18n` keys.

## Normalized Types & Operations

| Type | Description |
|---|---|
| `InitialSession` | Bootstrap bundle (`InstanceConfig`, `session_nip`, `semesters`, optional latest `Bulletin` and `AbsenceReport`) |
| `SemesterSummary` | Semester index item (`id`, `semester_number`, `title`, `academic_year`) |
| `Bulletin` | Complete normalized grade report (`format`, `published`, `student`, `overall_grade`, `rank`, `ects`, `decision`, `badges`, `appreciations`, `units`, `modules`) |
| `TeachingUnit` | Sorted UE (`code`, `title`, `number`, `is_bonus`, `capitalized`, `ects`, `average`, `rank`, `bonus`, `malus`, `decision_code`, `module_links`) |
| `ModuleSummary` | Resource, SAE, or classic module with cohort stats (`min`/`avg`/`max`), rank, and `evaluations` |
| `Evaluation` | Single evaluation (`id`, `title`, `score`, `raw_score`, `coefficient`, cohort bounds, per-UE `ue_weights`) |
| `AbsenceReport` | Normalized attendance entries (`date_iso`, hours, duration, resolved module label, teacher, status) and computed + official `AbsenceTotals` |
| `SemesterHistograms` | 21-bucket (`0..=20`) cohort score distributions for semester, UEs, and modules |

| Operation | Underlying Passerelle Query |
|---|---|
| `discover_auth_redirect(config)` | `POST /services/data.php?q=dataPremi%C3%A8reConnexion` (unauthenticated redirect discovery) |
| `get_initial_session(config)` | `dataPremièreConnexion` |
| `list_semesters(config)` | `semestresEtudiant` |
| `fetch_snapshot(config, semester_id)` | `relevéEtudiant&semestre=<id>` (bulletin + absences in one call) |
| `fetch_bulletin(config, semester_id)` | `relevéEtudiant&semestre=<id>` |
| `fetch_absences(config, semester_id)` | `relevéEtudiant&semestre=<id>` |
| `fetch_semester_histograms(config, semester_id)` | `histosSemestre&semestre=<id>` |
| `fetch_evaluation_grades(config, eval_id)` | `listeNotes&eval=<id>` |
| `fetch_department_message(config, department)` | `getReportPageMessage&dep=<dep>` |

## Usage Example (Swappable Effect Layers)

```blood
let config = hemo.scodoc.Config {
    base_url: "https://bulletin.example.edu"
}

// Swap `hemo.core.Http.Mock(...)` for `hemo.live.Http.LiveAuto(cookie_file)`
// to run live against any TLS 1.3 or TLS 1.2 university Passerelle portal.
provide {
    hemo.core.Http.Mock(move table),
    hemo.core.Auth.Memory(move auth),
    hemo.core.Clock.Fixed(1_765_000_000_000),
    hemo.core.Cache.Memory(),
    hemo.core.Retry.Immediate(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.En),
} {
    let semesters = hemo.scodoc.list_semesters(config)?
    let latest_id = semesters[semesters.len() - 1].id
    let snapshot = hemo.scodoc.fetch_snapshot(config, latest_id)?
    let histograms = hemo.scodoc.fetch_semester_histograms(config, latest_id)?
}
```

## CLI Commands (Live & Mock)

```sh
# Unauthenticated SSO redirect discovery on any Passerelle instance
blood run hemo.cli.main -- scodoc probe --live --url https://bulletin.example.edu

# Live via dynamic university CAS SSO (auto-picks latest semester when --semester is omitted)
HEMO_SCODOC_URL="https://bulletin.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- scodoc bulletin --live --lang fr

# Also supports Passerelle Bearer token or existing PHPSESSID cookie:
# HEMO_SCODOC_TOKEN="..." or HEMO_SCODOC_COOKIE="PHPSESSID=..."
HEMO_SCODOC_URL="https://bulletin.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- scodoc absences --live --lang fr

# Offline mock fixtures
blood run hemo.cli.main -- scodoc init
blood run hemo.cli.main -- scodoc semesters
blood run hemo.cli.main -- scodoc bulletin --semester 142 --lang fr --logs
blood run hemo.cli.main -- scodoc absences --semester 142
blood run hemo.cli.main -- scodoc histograms --semester 142
```

## Testing

```sh
blood check
blood lint
blood test packages/hemo-scodoc
```
