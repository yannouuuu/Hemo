<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# `hemo-directory`

Optional, pure (`caps: []`) **university directory & preset registry** for Hemo, written in **100% Blood**.

`hemo-directory` resolves short university identifiers or aliases (such as `"lille"`, `"univ-lille"`, `"ulille"`) into ready-to-use typed configurations (`hemo.ent.Config`, `hemo.moodle.Config`, `hemo.scodoc.Config`) so consumer apps and the CLI never have to hardcode campus URLs — while keeping `hemo-core` and all service clients (`hemo-ent`, `hemo-moodle`, `hemo-scodoc`) 100% instance-agnostic.

## Built-in Universities

| ID | Aliases | Name | Services |
|---|---|---|---|
| `lille` | `univ-lille`, `ulille`, `universite-de-lille` | Université de Lille | ENT (`Typo3Portal`), Moodle, ScoDoc (`iuta`) |

## Usage in Your Own Blood App

```blood
// Resolve a university by slug or alias (case-insensitive):
let lille = hemo.directory.resolve("lille")?

let ent = lille.ent_config()?            // hemo.ent.Config { base_url, provider: .Typo3Portal, ... }
let moodle = lille.moodle_config()?      // hemo.moodle.Config { base_url }
let scodoc = lille.scodoc_config("")?    // default unit ("iuta"), or pass "iuta" explicitly

// Search for a university picker UI:
let matches = hemo.directory.search("lille")

// Extend or override entries at runtime in your own app:
let reg = hemo.directory.Registry.builtin()
reg.register(hemo.directory.University {
    id: "custom-campus",
    aliases: ["campus"],
    name: "Example University",
    country: "FR",
    city: "Lyon",
    ent: .Some(hemo.directory.EntPreset {
        base_url: "https://ent.example.edu",
        provider: .Auto,
    }),
    moodle: .Some(hemo.directory.MoodlePreset {
        base_url: "https://moodle.example.edu",
    }),
})
```

## CLI Usage

```sh
# List or search registered universities as JSON
blood run hemo.cli.main -- universities
blood run hemo.cli.main -- universities lille

# Use `-u` / `--university` (or `HEMO_UNIVERSITY=lille`) across ENT, Moodle, and ScoDoc!
blood run hemo.cli.main -- ent probe --live -u lille
blood run hemo.cli.main -- moodle public-config --live -u lille
blood run hemo.cli.main -- scodoc probe --live -u lille

# Authenticated calls with just HEMO_UNIVERSITY + CAS credentials
HEMO_UNIVERSITY="lille" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent dashboard --live --lang fr
```

## Adding a University

1. Create `packages/hemo-directory/src/entries/<slug>.blood` returning `priv fn entry_<slug>() -> University` (strictly public institutional URLs only — never credentials or personal data).
2. Add `entry_<slug>()` to `Registry.builtin()` in `packages/hemo-directory/src/registry.blood`.
3. Add a unit test in `packages/hemo-directory/src/directory_tests.blood` and run `blood check && blood lint && blood test`.
