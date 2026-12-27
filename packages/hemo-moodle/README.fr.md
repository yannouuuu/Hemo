<p><a href="README.md">English</a> | <strong>Français</strong></p>

# `hemo-moodle`

Wrapper ergonomique piloté par effets algébriques autour de l'API REST Moodle Web Services (`webservice/rest/server.php?wsfunction=...`) et de l'API AJAX authentifiée (`lib/ajax/service.php?sesskey=...`), écrit **100 % en Blood**.

`hemo-moodle` déclare `caps: []` et dépend **uniquement** de `hemo-core` : exactement le même code s'exécute en direct sur la pile TLS 1.3 + CookieJar + CAS de Blood (`hemo-live`) et hors-ligne sur des mocks déterministes (`hemo-core`).

## Ce que le module masque

- **Paramètres indexés form-urlencoded :** `QueryBuilder` encode `wsfunction`, `moodlewsrestformat=json`, les tableaux indexés (`courseids[0]=101&courseids[1]=102`) et `criteria[0][key]=...&criteria[0][value]=...` avec encodage pourcentage RFC 3986.
- **Double transport REST & CAS/AJAX :** Prend en charge `TransportMode.Rest` (`webservice/rest/server.php`) et `TransportMode.Ajax` (`lib/ajax/service.php` en JSON-RPC pour les portails universitaires CAS où `enablemobilewebservice == 0`).
- **Exceptions HTTP 200 :** Convertit `{"exception": "...", "errorcode": "..."}` et les exceptions AJAX en `hemo.core.Error` typés localisés via `hemo.core.I18n` (`en` et `fr`) :
  - `invalidtoken` / `expiredtoken` / `requireloginerror` / `servicerequireslogin` → `ErrorKind.AuthExpired`
  - `accessexception` / `nopermissions` → `ErrorKind.AccessDenied`
  - `invalidparameter` / `missingparam` → `ErrorKind.InvalidInput`
  - `dml_missing_record_exception` / `invalidrecord` → `ErrorKind.HttpStatus` (404)
- **Formats incohérents :** Booléens numériques (`0`/`1`), sentinelles `duedate: 0`, `progress` nul, `hidden` vs. `visible` et arborescences `sections[].modules[].contents[]` / `courses[].assignments[]` sont normalisés en structs `@derive(Eq, Show, std.Json)` stricts.

## Types normalisés et opérations

| Type | Description |
|---|---|
| `PublicConfig` | Capacités publiques du site et URL CAS (`site_name`, `wwwroot`, `lang`, `enable_webservices`, `enable_mobile_webservice`, `cas_login_url`) |
| `MoodleUser` | Profil et métadonnées du site (`id`, `username`, `full_name`, `site_name`, `site_url`, `lang`, `moodle_release`) |
| `Course` | Cours inscrit (`id`, `short_name`, `full_name`, `category`, `summary`, horodatages, `progress_percent`, `visible`) |
| `CourseSection` | Section ordonnée contenant `items: Vec<ModuleItem>` |
| `ModuleItem` | Activité/ressource (`Resource`, `Url`, `Folder`, `Assignment`, `Quiz`, `Forum`, `Other`) avec `files: Vec<FileAttachment>` |
| `FileAttachment` | Fichier ou lien attaché (`name`, `mime_type`, `size_bytes`, `path`, `url`) |
| `Assignment` | Échéance (`Option<u64>`), `max_grade`, `SubmissionState` et indicateur `is_late` |
| `Announcement` | Discussion de forum (`id`, `course_id`, `title`, `author_alias`, `posted_timestamp`, `excerpt`) |

| Opération | Endpoint Moodle sous-jacent |
|---|---|
| `get_public_config(config)` | `POST /lib/ajax/service.php?info=tool_mobile_get_public_config` (non authentifié) |
| `get_site_info(config)` | `core_webservice_get_site_info` |
| `get_courses(config)` | `core_enrol_get_users_courses` (REST) ou `core_course_get_enrolled_courses_by_timeline_classification` (AJAX) |
| `get_course_contents(config, course_id)` | `core_course_get_contents` |
| `get_assignments(config, course_ids)` | `mod_assign_get_assignments` (`[]` pour tous les cours ; `[101, 102]` encode `courseids[0]=101&courseids[1]=102`) |
| `get_announcements(config)` / `get_course_announcements(config, course_id)` | `mod_forum_get_forum_discussions` |

## Exemple d'utilisation (couches d'effets interchangeables)

```blood
let config = hemo.moodle.Config {
    base_url: "https://moodle.example.edu"
}

// Remplacez `hemo.core.Http.Mock(...)` par `hemo.live.Http.Live` pour passer en HTTPS réel.
provide {
    hemo.core.Http.Mock(move table),
    hemo.core.Auth.Memory(move auth),
    hemo.core.Clock.Fixed(1_765_000_000_000),
    hemo.core.Cache.Memory(),
    hemo.core.Retry.Immediate(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.Fr),
} {
    let pub_cfg = hemo.moodle.get_public_config(config)?
    let user = hemo.moodle.get_site_info(config)?
    let courses = hemo.moodle.get_courses(config)?
    let sections = hemo.moodle.get_course_contents(config, 101)?
    let deadlines = hemo.moodle.get_assignments(config, [101])?
    let news = hemo.moodle.get_announcements(config)?
}
```

## Commandes CLI (en direct et simulées)

```sh
# En direct via Blood HTTPS/TLS 1.3
blood run hemo.cli.main -- moodle public-config --live --url https://moodle.example.edu --lang fr --logs
HEMO_MOODLE_URL="https://moodle.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- moodle courses --live --lang fr

# Sur les fixtures hors-ligne
blood run hemo.cli.main -- moodle site-info --lang fr
blood run hemo.cli.main -- moodle courses --lang fr
blood run hemo.cli.main -- moodle contents --course 101 --lang fr
blood run hemo.cli.main -- moodle assignments --course 101 --lang fr --logs
blood run hemo.cli.main -- moodle announcements --lang fr
```

## Tests

```sh
blood check
blood lint
blood test packages/hemo-moodle
```
