<p><a href="README.md">English</a> | <strong>Français</strong></p>

# `hemo-moodle`

Wrapper ergonomique piloté par effets algébriques autour de l'API REST Moodle Web Services (`webservice/rest/server.php?wsfunction=...`), écrit **100 % en Blood**.

> [!WARNING]
> **Module expérimental de laboratoire — Handlers simulés uniquement**
>
> `hemo-moodle` déclare `caps: []` et dépend **uniquement** de `hemo-core`. Il n'effectue aucun appel réseau réel et ne contient jamais de jetons, cookies ni URLs universitaires réelles. Ne jamais commiter ni injecter de vrais identifiants dans la pile TLS pré-alpha non auditée de Blood.

## Ce que le module masque

Les conventions REST legacy de Moodle sont confinées dans `request.blood`, `errors.blood` et `parse.blood` :

- **Paramètres indexés form-urlencoded :** `QueryBuilder` encode `wsfunction`, `moodlewsrestformat=json`, les tableaux indexés (`courseids[0]=101&courseids[1]=102`) et `criteria[0][key]=...&criteria[0][value]=...` avec encodage pourcentage RFC 3986.
- **Exceptions HTTP 200 :** Moodle renvoie `{"exception": "...", "errorcode": "..."}` avec un statut HTTP 200 OK. `errors.blood` les convertit en `hemo.core.Error` typés localisés via `hemo.core.I18n` (`en` et `fr`) :
  - `invalidtoken` / `expiredtoken` / `requireloginerror` → `ErrorKind.AuthExpired`
  - `accessexception` / `nopermissions` → `ErrorKind.AccessDenied`
  - `invalidparameter` / `missingparam` → `ErrorKind.InvalidInput`
  - `dml_missing_record_exception` / `invalidrecord` → `ErrorKind.HttpStatus` (404)
- **Formats incohérents :** Booléens numériques (`0`/`1`), sentinelles `duedate: 0`, `progress` nul et arborescences `sections[].modules[].contents[]` / `courses[].assignments[]` sont normalisés en structs `@derive(Eq, Show, std.Json)` stricts.

## Types normalisés et opérations

| Type | Description |
|---|---|
| `MoodleUser` | Profil et métadonnées du site (`id`, `username`, `full_name`, `site_name`, `site_url`, `lang`, `moodle_release`) |
| `Course` | Cours inscrit (`id`, `short_name`, `full_name`, `category`, `summary`, horodatages, `progress_percent`, `visible`) |
| `CourseSection` | Section ordonnée contenant `items: Vec<ModuleItem>` |
| `ModuleItem` | Activité/ressource (`Resource`, `Url`, `Folder`, `Assignment`, `Quiz`, `Forum`, `Other`) avec `files: Vec<FileAttachment>` |
| `FileAttachment` | Fichier ou lien attaché (`name`, `mime_type`, `size_bytes`, `path`, `url`) |
| `Assignment` | Échéance (`Option<u64>`), `max_grade`, `SubmissionState` et indicateur `is_late` |
| `Announcement` | Discussion de forum (`id`, `course_id`, `title`, `author_alias`, `posted_timestamp`, `excerpt`) |

| Opération | Fonction `wsfunction` sous-jacente |
|---|---|
| `get_site_info(config)` | `core_webservice_get_site_info` |
| `get_courses(config)` | `core_enrol_get_users_courses` (résout `userid` via `get_site_info` mis en cache) |
| `get_course_contents(config, course_id)` | `core_course_get_contents` |
| `get_assignments(config, course_ids)` | `mod_assign_get_assignments` (`[]` pour tous les cours ; `[101, 102]` encode `courseids[0]=101&courseids[1]=102`) |
| `get_announcements(config)` / `get_course_announcements(config, course_id)` | `mod_forum_get_forum_discussions` |

## Exemple d'utilisation (handlers simulés)

```blood
let config = hemo.moodle.Config {
    base_url: "https://moodle.mock.local"
}
let auth = hemo.core.AuthTable.new().with_session(hemo.core.AuthSession {
    service_id: "moodle",
    kind: .BearerToken,
    token: "synthetic-demo-token",
    expires_at_ms: 9_999_999_999_000,
})
let table = hemo.core.MockHttpTable.new()
    .with_ok(hemo.moodle.site_info_url(config), site_info_json)
    .with_ok(hemo.moodle.courses_url(config, 4201), courses_json)
    .with_ok(hemo.moodle.course_contents_url(config, 101), contents_json)

provide {
    hemo.core.Http.Mock(move table),
    hemo.core.Auth.Memory(move auth),
    hemo.core.Clock.Fixed(1_765_000_000_000),
    hemo.core.Cache.Memory(),
    hemo.core.Retry.Immediate(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.Fr),
} {
    let user = hemo.moodle.get_site_info(config)?
    let courses = hemo.moodle.get_courses(config)?
    let sections = hemo.moodle.get_course_contents(config, 101)?
    let deadlines = hemo.moodle.get_assignments(config, [101])?
    let news = hemo.moodle.get_announcements(config)?
}
```

## Commandes CLI de démonstration

```sh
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
