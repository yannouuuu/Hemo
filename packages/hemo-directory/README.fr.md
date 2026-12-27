<p><a href="README.md">English</a> | <strong>Français</strong></p>

# `hemo-directory`

**Registre et annuaire d'universités** optionnel et pur (`caps: []`) pour Hemo, écrit **100 % en Blood**.

`hemo-directory` résout un identifiant court ou un alias d'établissement (comme `"lille"`, `"univ-lille"`, `"ulille"`) en configurations typées prêtes à l'emploi (`hemo.ent.Config`, `hemo.moodle.Config`, `hemo.scodoc.Config`), évitant aux applications et à la CLI de manipuler les URLs manuellement — tout en gardant `hemo-core` et les clients métier (`hemo-ent`, `hemo-moodle`, `hemo-scodoc`) 100 % agnostiques d'instance.

## Universités intégrées

| Identifiant | Alias | Établissement | Services |
|---|---|---|---|
| `lille` | `univ-lille`, `ulille`, `universite-de-lille` | Université de Lille | ENT (`Typo3Portal`), Moodle, ScoDoc (`iuta`) |

## Exemple d'utilisation dans votre application Blood

```blood
// Résoudre une université par identifiant ou alias (insensible à la casse) :
let lille = hemo.directory.resolve("lille")?

let ent = lille.ent_config()?            // hemo.ent.Config { base_url, provider: .Typo3Portal, ... }
let moodle = lille.moodle_config()?      // hemo.moodle.Config { base_url }
let scodoc = lille.scodoc_config("")?    // unité par défaut ("iuta"), ou précisez "iuta"

// Rechercher pour un sélecteur d'université dans une UI :
let matches = hemo.directory.search("lille")

// Étendre ou surcharger le registre dynamiquement dans votre app :
let reg = hemo.directory.Registry.builtin()
reg.register(hemo.directory.University {
    id: "custom-campus",
    aliases: ["campus"],
    name: "Université Exemple",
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

## Utilisation en CLI

```sh
# Lister ou filtrer les universités enregistrées en JSON
blood run hemo.cli.main -- universities
blood run hemo.cli.main -- universities lille

# Utiliser `-u` / `--university` (ou `HEMO_UNIVERSITY=lille`) sur ENT, Moodle et ScoDoc :
blood run hemo.cli.main -- ent probe --live -u lille --lang fr
blood run hemo.cli.main -- moodle public-config --live -u lille --lang fr
blood run hemo.cli.main -- scodoc probe --live -u lille --lang fr

# Appels authentifiés uniquement avec HEMO_UNIVERSITY + identifiants CAS
HEMO_UNIVERSITY="lille" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent dashboard --live --lang fr
```

## Ajouter une université

1. Créez `packages/hemo-directory/src/entries/<slug>.blood` avec `priv fn entry_<slug>() -> University` (uniquement des URLs institutionnelles publiques — jamais d'identifiants ni de données personnelles).
2. Ajoutez `entry_<slug>()` dans `Registry.builtin()` (`packages/hemo-directory/src/registry.blood`).
3. Ajoutez un test dans `packages/hemo-directory/src/directory_tests.blood` puis lancez `blood check && blood lint && blood test`.
