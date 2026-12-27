<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# `hemo-moodle`

Ergonomic, effect-driven wrapper around Moodle's Web Services REST API (`webservice/rest/server.php?wsfunction=...`) and authenticated AJAX Web Services (`lib/ajax/service.php?sesskey=...`), written in **100% Blood**.

`hemo-moodle` declares `caps: []` and depends **only** on `hemo-core`, so the exact same code runs live over Blood's TLS 1.3 + CookieJar + CAS stack (`hemo-live`) and offline against deterministic mock layers (`hemo-core`).

## What It Hides

- **Indexed form-urlencoded parameters:** `QueryBuilder` encodes `wsfunction`, `moodlewsrestformat=json`, indexed arrays (`courseids[0]=101&courseids[1]=102`), and `criteria[0][key]=...&criteria[0][value]=...` with RFC 3986 percent-encoding.
- **Dual REST & CAS/AJAX transport:** Supports both `TransportMode.Rest` (`webservice/rest/server.php`) and `TransportMode.Ajax` (`lib/ajax/service.php` batch JSON-RPC for CAS university portals where `enablemobilewebservice == 0`).
- **HTTP-200 error payloads:** Translates Moodle's `{"exception": "...", "errorcode": "..."}` and AJAX batch exceptions into typed `hemo.core.Error` values backed by EN/FR `hemo.core.I18n` keys:
  - `invalidtoken` / `expiredtoken` / `requireloginerror` / `servicerequireslogin` → `ErrorKind.AuthExpired`
  - `accessexception` / `nopermissions` → `ErrorKind.AccessDenied`
  - `invalidparameter` / `missingparam` → `ErrorKind.InvalidInput`
  - `dml_missing_record_exception` / `invalidrecord` → `ErrorKind.HttpStatus` (404)
- **Inconsistent wire shapes:** Numeric booleans (`0`/`1`), `duedate: 0` sentinels, nullable `progress`, `hidden` vs. `visible`, and deeply nested `sections[].modules[].contents[]` / `courses[].assignments[]` payloads are normalized into strict `@derive(Eq, Show, std.Json)` structs.

## Normalized Types & Operations

| Type | Description |
|---|---|
| `PublicConfig` | Public site capabilities and CAS provider URL (`site_name`, `wwwroot`, `lang`, `enable_webservices`, `enable_mobile_webservice`, `cas_login_url`) |
| `MoodleUser` | Profile and site metadata (`id`, `username`, `full_name`, `site_name`, `site_url`, `lang`, `moodle_release`) |
| `Course` | Enrolled course (`id`, `short_name`, `full_name`, `category`, `summary`, timestamps, `progress_percent`, `visible`) |
| `CourseSection` | Ordered section containing `items: Vec<ModuleItem>` |
| `ModuleItem` | Activity/resource (`Resource`, `Url`, `Folder`, `Assignment`, `Quiz`, `Forum`, `Other`) with `files: Vec<FileAttachment>` |
| `FileAttachment` | File/link attachment (`name`, `mime_type`, `size_bytes`, `path`, `url`) |
| `Assignment` | Deadline (`Option<u64>`), `max_grade`, `SubmissionState`, and `is_late` flag |
| `Announcement` | Forum discussion (`id`, `course_id`, `title`, `author_alias`, `posted_timestamp`, `excerpt`) |

| Operation | Underlying Moodle Endpoint |
|---|---|
| `get_public_config(config)` | `POST /lib/ajax/service.php?info=tool_mobile_get_public_config` (unauthenticated) |
| `get_site_info(config)` | `core_webservice_get_site_info` |
| `get_courses(config)` | `core_enrol_get_users_courses` (REST) or `core_course_get_enrolled_courses_by_timeline_classification` (AJAX) |
| `get_course_contents(config, course_id)` | `core_course_get_contents` |
| `get_assignments(config, course_ids)` | `mod_assign_get_assignments` (`[]` for all courses; `[101, 102]` encodes `courseids[0]=101&courseids[1]=102`) |
| `get_announcements(config)` / `get_course_announcements(config, course_id)` | `mod_forum_get_forum_discussions` |

## Usage Example (Swappable Effect Layers)

```blood
let config = hemo.moodle.Config {
    base_url: "https://moodle.example.edu"
}

// Swap `hemo.core.Http.Mock(...)` for `hemo.live.Http.Live` to go live over Blood TLS 1.3.
provide {
    hemo.core.Http.Mock(move table),
    hemo.core.Auth.Memory(move auth),
    hemo.core.Clock.Fixed(1_765_000_000_000),
    hemo.core.Cache.Memory(),
    hemo.core.Retry.Immediate(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.En),
} {
    let pub_cfg = hemo.moodle.get_public_config(config)?
    let user = hemo.moodle.get_site_info(config)?
    let courses = hemo.moodle.get_courses(config)?
    let sections = hemo.moodle.get_course_contents(config, 101)?
    let deadlines = hemo.moodle.get_assignments(config, [101])?
    let news = hemo.moodle.get_announcements(config)?
}
```

## CLI Commands (Live & Mock)

```sh
# Live over Blood HTTPS/TLS 1.3
blood run hemo.cli.main -- moodle public-config --live --url https://moodle.example.edu --lang fr --logs
HEMO_MOODLE_URL="https://moodle.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- moodle courses --live --lang fr

# Offline mock fixtures
blood run hemo.cli.main -- moodle site-info
blood run hemo.cli.main -- moodle courses --lang fr
blood run hemo.cli.main -- moodle contents --course 101
blood run hemo.cli.main -- moodle assignments --course 101 --lang fr --logs
blood run hemo.cli.main -- moodle announcements
```

## Testing

```sh
blood check
blood lint
blood test packages/hemo-moodle
```
