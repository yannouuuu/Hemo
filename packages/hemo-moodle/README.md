<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# `hemo-moodle`

Ergonomic, effect-driven wrapper around Moodle's Web Services REST API (`webservice/rest/server.php?wsfunction=...`), written in **100% Blood**.

> [!WARNING]
> **Experimental Lab Module — Offline Mock Handlers Only**
>
> `hemo-moodle` declares `caps: []` and depends **only** on `hemo-core`. It makes zero real network calls and never embeds tokens, cookies, or real university URLs. Never commit or pass real credentials in Blood's pre-alpha unaudited TLS stack.

## What It Hides

Moodle's legacy REST conventions are isolated inside `request.blood`, `errors.blood`, and `parse.blood`:

- **Indexed form-urlencoded parameters:** `QueryBuilder` encodes `wsfunction`, `moodlewsrestformat=json`, indexed arrays (`courseids[0]=101&courseids[1]=102`), and `criteria[0][key]=...&criteria[0][value]=...` with RFC 3986 percent-encoding.
- **HTTP-200 error payloads:** Moodle returns `{"exception": "...", "errorcode": "..."}` with HTTP 200 OK. `errors.blood` translates them to typed `hemo.core.Error` values backed by `hemo.core.I18n` keys (`en` and `fr`):
  - `invalidtoken` / `expiredtoken` / `requireloginerror` → `ErrorKind.AuthExpired`
  - `accessexception` / `nopermissions` → `ErrorKind.AccessDenied`
  - `invalidparameter` / `missingparam` → `ErrorKind.InvalidInput`
  - `dml_missing_record_exception` / `invalidrecord` → `ErrorKind.HttpStatus` (404)
- **Inconsistent wire shapes:** Numeric booleans (`0`/`1`), `duedate: 0` sentinels, nullable `progress`, and deeply nested `sections[].modules[].contents[]` / `courses[].assignments[]` payloads are normalized into strict `@derive(Eq, Show, std.Json)` structs.

## Normalized Types & Operations

| Type | Description |
|---|---|
| `MoodleUser` | Profile and site metadata (`id`, `username`, `full_name`, `site_name`, `site_url`, `lang`, `moodle_release`) |
| `Course` | Enrolled course (`id`, `short_name`, `full_name`, `category`, `summary`, timestamps, `progress_percent`, `visible`) |
| `CourseSection` | Ordered section containing `items: Vec<ModuleItem>` |
| `ModuleItem` | Activity/resource (`Resource`, `Url`, `Folder`, `Assignment`, `Quiz`, `Forum`, `Other`) with `files: Vec<FileAttachment>` |
| `FileAttachment` | File/link attachment (`name`, `mime_type`, `size_bytes`, `path`, `url`) |
| `Assignment` | Deadline (`Option<u64>`), `max_grade`, `SubmissionState`, and `is_late` flag |
| `Announcement` | Forum discussion (`id`, `course_id`, `title`, `author_alias`, `posted_timestamp`, `excerpt`) |

| Operation | Underlying `wsfunction` |
|---|---|
| `get_site_info(config)` | `core_webservice_get_site_info` |
| `get_courses(config)` | `core_enrol_get_users_courses` (resolves `userid` via cached `get_site_info`) |
| `get_course_contents(config, course_id)` | `core_course_get_contents` |
| `get_assignments(config, course_ids)` | `mod_assign_get_assignments` (`[]` fetches all courses; `[101, 102]` encodes `courseids[0]=101&courseids[1]=102`) |
| `get_announcements(config)` / `get_course_announcements(config, course_id)` | `mod_forum_get_forum_discussions` |

## Usage Example (Mock Effect Handlers)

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
    hemo.core.I18n.Catalog(.En),
} {
    let user = hemo.moodle.get_site_info(config)?
    let courses = hemo.moodle.get_courses(config)?
    let sections = hemo.moodle.get_course_contents(config, 101)?
    let deadlines = hemo.moodle.get_assignments(config, [101])?
    let news = hemo.moodle.get_announcements(config)?
}
```

## CLI Demo Commands

```sh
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
