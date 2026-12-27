<p><a href="README.md">English</a> | <strong>Français</strong></p>

# `hemo-scodoc`

Client agnostique d'instance et piloté par effets algébriques pour **ScoDoc_Notes / Passerelle** (`services/data.php?q=...`), écrit **100 % en Blood**.

`hemo-scodoc` déclare `caps: []` et dépend **uniquement** de `hemo-core` — aucun couplage avec `hemo-moodle` ni avec une université particulière. Le même code s'exécute en direct en HTTPS avec découverte CAS dynamique (`hemo-live`) et hors-ligne sur des mocks déterministes (`hemo-core`).

## Ce que le module normalise

- **Compatible avec n'importe quelle instance Passerelle :** `discover_auth_redirect(config)` sonde `dataPremièreConnexion` et résout dynamiquement la redirection `{"redirect": "/services/doAuth.php"}` (ou toute URL SSO absolue) sans jamais coder en dur un hôte universitaire ou CAS.
- **Encodage UTF-8 des requêtes Passerelle :** `QueryBuilder` encode selon RFC 3986 les actions accentuées (`dataPremièreConnexion`, `relevéEtudiant`, `semestresEtudiant`, `histosSemestre`, `listeNotes`, `getReportPageMessage`) ainsi que le filtre optionnel `etudiant` pour les personnels.
- **Formats BUT (ScoDoc 9+) et DUT classique :** Normalise les objets indexés BUT (`ues`, `ues_capitalisees`, `ressources`, `saes`, UE Bonus/Sport `type == 1`, `poids` par UE, décisions de jury, badges, appréciations), les relevés DUT (`ue` -> `module` -> `evaluation`) et les relevés non publiés (`publie: false`) en un unique modèle `Bulletin` strict.
- **Spécificités PHP & ScoDoc :** Gère les identifiants mixtes entier/chaîne, les virgules décimales françaises (`"15,42"`), les sentinelles de note absente (`"~"`, `"ABS"`, `"EXC"`, `"NI"`, `"NP"`, `"ATT"`, `null`), les tableaux PHP vides `[]` à la place de `{}`, les histogrammes `"too low"` et la résolution des identifiants numériques `matiereComplet` via le catalogue ressources/SAÉ du relevé.
- **Enveloppes d'erreur et redirections HTTP 200 :** Convertit les pages HTML CAS, `{"redirect": "..."}` et `{"erreur": "..."}` en `hemo.core.Error` typés localisés via `hemo.core.I18n` (`en` et `fr`).

## Types normalisés et opérations

| Type | Description |
|---|---|
| `InitialSession` | Charge d'initialisation (`InstanceConfig`, `session_nip`, `semesters`, dernier `Bulletin` et `AbsenceReport` optionnels) |
| `SemesterSummary` | Entrée de semestre (`id`, `semester_number`, `title`, `academic_year`) |
| `Bulletin` | Relevé de notes complet (`format`, `published`, `student`, `overall_grade`, `rank`, `ects`, `decision`, `badges`, `appreciations`, `units`, `modules`) |
| `TeachingUnit` | UE triée (`code`, `title`, `number`, `is_bonus`, `capitalized`, `ects`, `average`, `rank`, `bonus`, `malus`, `decision_code`, `module_links`) |
| `ModuleSummary` | Ressource, SAÉ ou module classique avec statistiques promo (`min`/`moy`/`max`), rang et `evaluations` |
| `Evaluation` | Évaluation individuelle (`id`, `title`, `score`, `raw_score`, `coefficient`, bornes promo, `ue_weights` par UE) |
| `AbsenceReport` | Liste normalisée des absences (date, horaires, durée, matière résolue, enseignant, statut) et totaux calculés + officiels `AbsenceTotals` |
| `SemesterHistograms` | Répartitions promo en 21 tranches (`0..=20`) pour le semestre, les UE et les ressources |

| Opération | Requête Passerelle sous-jacente |
|---|---|
| `discover_auth_redirect(config)` | `POST /services/data.php?q=dataPremi%C3%A8reConnexion` (découverte SSO sans identifiant) |
| `get_initial_session(config)` | `dataPremièreConnexion` |
| `list_semesters(config)` | `semestresEtudiant` |
| `fetch_snapshot(config, semester_id)` | `relevéEtudiant&semestre=<id>` (bulletin + absences en un appel) |
| `fetch_bulletin(config, semester_id)` | `relevéEtudiant&semestre=<id>` |
| `fetch_absences(config, semester_id)` | `relevéEtudiant&semestre=<id>` |
| `fetch_semester_histograms(config, semester_id)` | `histosSemestre&semestre=<id>` |
| `fetch_evaluation_grades(config, eval_id)` | `listeNotes&eval=<id>` |
| `fetch_department_message(config, department)` | `getReportPageMessage&dep=<dep>` |

## Exemple d'utilisation (couches d'effets interchangeables)

```blood
let config = hemo.scodoc.Config {
    base_url: "https://bulletin.example.edu"
}

// Remplacez `hemo.core.Http.Mock(...)` par `hemo.live.Http.LiveAuto(cookie_file)`
// pour interroger en direct tout portail Passerelle TLS 1.3 ou TLS 1.2.
provide {
    hemo.core.Http.Mock(move table),
    hemo.core.Auth.Memory(move auth),
    hemo.core.Clock.Fixed(1_765_000_000_000),
    hemo.core.Cache.Memory(),
    hemo.core.Retry.Immediate(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.Fr),
} {
    let semesters = hemo.scodoc.list_semesters(config)?
    let latest_id = semesters[semesters.len() - 1].id
    let snapshot = hemo.scodoc.fetch_snapshot(config, latest_id)?
    let histograms = hemo.scodoc.fetch_semester_histograms(config, latest_id)?
}
```

## Commandes CLI (en direct et simulées)

```sh
# Découverte SSO sans identifiant sur n'importe quelle instance Passerelle
blood run hemo.cli.main -- scodoc probe --live --url https://bulletin.example.edu --lang fr

# En direct via SSO CAS dynamique (choisit le dernier semestre si --semester est omis)
HEMO_SCODOC_URL="https://bulletin.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- scodoc bulletin --live --lang fr

# Supporte aussi jeton Bearer Passerelle ou cookie PHPSESSID :
# HEMO_SCODOC_TOKEN="..." ou HEMO_SCODOC_COOKIE="PHPSESSID=..."
HEMO_SCODOC_URL="https://bulletin.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- scodoc absences --live --lang fr

# Sur les fixtures hors-ligne
blood run hemo.cli.main -- scodoc init --lang fr
blood run hemo.cli.main -- scodoc semesters --lang fr
blood run hemo.cli.main -- scodoc bulletin --semester 142 --lang fr --logs
blood run hemo.cli.main -- scodoc absences --semester 142 --lang fr
blood run hemo.cli.main -- scodoc histograms --semester 142 --lang fr
```

## Tests

```sh
blood check
blood lint
blood test packages/hemo-scodoc
```
