# `hemo-discover`

**English** · [Français](README.fr.md)

Pure (`caps: []`) universal campus auto-discovery and portable `CampusProfile` loader for Hemo — **zero hardcoded university URLs**.

Given any university domain, student email, or portal URL, `discover_campus` probes public unauthenticated endpoints across **Moodle**, **ENT**, **ScoDoc_Notes**, **CROUS** (all 26 live regions), and national **Izly**, and emits structured EN/FR `SupportRequest` notices with pre-filled GitHub issue links (`template=new_service.yml`) whenever a service or ENT engine is not yet supported.

## Blood Usage

```rust
let profile = hemo.discover.discover_campus("student@etu.example.edu", hemo.discover.Options {})?

let moodle = profile.moodle_config()?   // hemo.moodle.Config
let ent    = profile.ent_config()?      // hemo.ent.Config
let scodoc = profile.scodoc_config()?   // hemo.scodoc.Config
let crous  = profile.crous_region()?    // CROUS region slug
let izly   = profile.izly_config()      // hemo.izly.Config

for item in profile.unsupported {
    // item.service, item.reason, item.detected_url, item.message, item.issue_url
}
```

## Loading a Saved Profile (`campus.json`)

`parse_profile_json` accepts **both** a full `hemo discover <domain> --live --json` CLI envelope (unwrapping `.data` automatically) and a bare `CampusProfile` JSON object:

```sh
# 1. Discover once and save locally
hemo discover example.edu --live --json > campus.json

# 2. Reuse across every service without hardcoding URLs
hemo moodle courses --live --profile campus.json
hemo ent dashboard --live --profile campus.json
hemo crous restaurants --live --profile campus.json
```
