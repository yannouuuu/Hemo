# `hemo-discover`

[English](README.md) · **Français**

Module pur (`caps: []`) d'auto-découverte universelle de campus et chargeur portable `CampusProfile` pour Hemo — **zéro URL d'université codée en dur**.

À partir de n'importe quel domaine universitaire, adresse email étudiante ou URL de portail, `discover_campus` sonde les endpoints publics sans identifiant sur **Moodle**, **ENT**, **ScoDoc_Notes**, le **CROUS** (les 26 régions en direct) et **Izly** (national), et retourne des notices structurées `SupportRequest` (EN/FR) contenant un lien GitHub pré-rempli (`template=new_service.yml`) dès qu'un service ou un moteur ENT n'est pas encore pris en charge.

## Utilisation en Blood

```rust
let profile = hemo.discover.discover_campus("etudiant@etu.example.edu", hemo.discover.Options {})?

let moodle = profile.moodle_config()?   // hemo.moodle.Config
let ent    = profile.ent_config()?      // hemo.ent.Config
let scodoc = profile.scodoc_config()?   // hemo.scodoc.Config
let crous  = profile.crous_region()?    // slug de région CROUS
let izly   = profile.izly_config()      // hemo.izly.Config

for item in profile.unsupported {
    // item.service, item.reason, item.detected_url, item.message, item.issue_url
}
```

## Réutiliser un profil sauvegardé (`campus.json`)

`parse_profile_json` accepte **à la fois** l'enveloppe CLI complète de `hemo discover <domaine> --live --json` (déballage automatique de `.data`) et un objet JSON `CampusProfile` nu :

```sh
# 1. Découvrir une fois et enregistrer localement
hemo discover example.edu --live --json > campus.json

# 2. Réutiliser sur tous les services sans coder d'URL en dur
hemo moodle courses --live --profile campus.json
hemo ent dashboard --live --profile campus.json
hemo crous restaurants --live --profile campus.json
```
