<p><a href="README.md">English</a> | <strong>Français</strong></p>

# Hemo

Une boîte à outils API universitaire modulaire et pilotée par effets algébriques, écrite **100 % en Blood**, pour les services universitaires (**Scodoc_Notes** et **Moodle**) — prenant en charge à la fois les **requêtes HTTPS/TLS 1.3 + SSO CAS en direct** via la pile `http` native de Blood et des **handlers simulés déterministes** pour les tests hors-ligne.

## Architecture

```text
hemo/
├── workspace.blood              # Manifeste du workspace Blood et autorisations de capacités
├── package.lock                 # Dépendances Blood verrouillées (http, tls, schedule)
├── blood-lint.json              # Règles de lint strictes du lexique Blood
├── packages/
│   ├── hemo-core/               # Effets algébriques, erreurs typées, CAS, i18n (EN/FR), mocks (caps: [])
│   ├── hemo-scodoc/             # Types normalisés Scodoc_Notes, parseurs purs & client par effets (caps: [])
│   ├── hemo-moodle/             # Moodle REST + AJAX/CAS, encodeur de paramètres, erreurs & client (caps: [])
│   ├── hemo-live/               # Couches HTTPS/TLS 1.3 natives Blood, CookieJar, redirections & login CAS
│   └── hemo-cli/                # CLI JSON EN/FR exécutant `--live` HTTPS ou les fixtures simulées
├── fixtures/
│   ├── scodoc/                  # Fixtures JSON Scodoc_Notes anonymisées
│   └── moodle/                  # Fixtures JSON Moodle REST & AJAX anonymisées
├── docs/
│   ├── architecture.md          # Câblage des effets, couches live vs. mock & choix d'architecture
│   └── adding-a-service.md      # Guide pour ajouter un nouveau service universitaire
└── site/                        # Page d'accueil Bento monochrome minimale (HTML/CSS statique, EN | FR)
```

## Modules

| Package | Dépendances | Rôle |
|---|---|---|
| [`hemo-core`](packages/hemo-core/) | `std` uniquement | Effets algébriques agnostiques (`Http`, `Auth`, `Cache`, `Retry`, `Clock`, `Logger`, `I18n`), type `Error`, flux CAS, catalogues EN/FR, handlers mock réutilisables et chargeur de fixtures |
| [`hemo-scodoc`](packages/hemo-scodoc/) | `hemo-core` | Types stricts normalisés (`SemesterSummary`, `Bulletin`, `TeachingUnit`, `ModuleSummary`, `Evaluation`, `Rank`, `AbsenceReport`), parseurs JSON purs et client par effets |
| [`hemo-moodle`](packages/hemo-moodle/) | `hemo-core` | Types ergonomiques (`PublicConfig`, `MoodleUser`, `Course`, `CourseSection`, `ModuleItem`, `FileAttachment`, `Assignment`, `Announcement`), encodeur `wsfunction`, transport REST + AJAX/CAS et mapping d'erreurs |
| [`hemo-live`](packages/hemo-live/) | `hemo-core`, `http` | Couches transport 100 % Blood (`Http.Live`, `Clock.Live`, `Retry.Live`, `Auth.Static`, `Auth.Anonymous`) et connexion SSO Apereo CAS / extraction `sesskey` |
| [`hemo-cli`](packages/hemo-cli/) | tous les packages | CLI JSON légère EN/FR branchée sur `hemo-live` (`--live`) ou sur les fixtures synthétiques |

Les consommateurs n'importent que les modules utiles (`hemo-core` + `hemo-scodoc` ou `hemo-core` + `hemo-moodle`, plus `hemo-live` pour exécuter des requêtes HTTPS réelles).

## Démarrage rapide

### Prérequis

- **Blood `0.0.24`** installé depuis [`anomalyco/blood`](https://github.com/anomalyco/blood) (`blood --version`)
- **Clang 16+** (Xcode Command Line Tools sur macOS Apple Silicon, ou Clang 16+ sur Linux)

### Vérifier le workspace

```sh
blood pkg fetch
blood check
blood lint
blood test
```

### Requêtes HTTPS en direct 100 % Blood (`--live`)

```sh
# Découverte publique d'un serveur Moodle en direct via Blood TLS 1.3
blood run hemo.cli.main -- moodle public-config --live --url https://moodle.example.edu --lang fr --logs

# Requêtes authentifiées avec un jeton Web Services Moodle (mode REST)
HEMO_MOODLE_URL="https://moodle.example.edu" \
HEMO_MOODLE_TOKEN="<votre-jeton>" \
blood run hemo.cli.main -- moodle courses --live --lang fr

# Requêtes authentifiées via SSO CAS universitaire (mode AJAX + MoodleSession + sesskey)
HEMO_MOODLE_URL="https://moodle.example.edu" \
HEMO_CAS_USER="<votre-identifiant>" \
HEMO_CAS_PASS="<votre-mot-de-passe>" \
blood run hemo.cli.main -- moodle courses --live --lang fr
```

### Démo simulée hors-ligne

```sh
# Afficher l'aide localisée (anglais par défaut, français avec --lang fr)
blood run hemo.cli.main -- --help
blood run hemo.cli.main -- --help --lang fr

# Lancer la démo combinée ScoDoc + Moodle
blood run hemo.cli.main -- demo --lang fr

# Interroger chaque service simulé
blood run hemo.cli.main -- scodoc bulletin --semester S3 --lang fr --logs
blood run hemo.cli.main -- moodle site-info --lang fr
blood run hemo.cli.main -- moodle contents --course 101 --lang fr
blood run hemo.cli.main -- moodle assignments --course 101 --lang fr
blood run hemo.cli.main -- moodle announcements --lang fr
```

Définissez `HEMO_LANG=fr` dans votre environnement pour changer la langue par défaut de la CLI.

## Documentation

- [Architecture & câblage des effets (EN)](docs/architecture.md)
- [Ajouter un nouveau service universitaire (EN)](docs/adding-a-service.md)
- [Documentation `hemo-moodle`](packages/hemo-moodle/README.fr.md) ([EN](packages/hemo-moodle/README.md))
- [Guide de contribution](CONTRIBUTING.fr.md) ([English version](CONTRIBUTING.md))
- [Guide pour agents IA (EN)](AGENT.md)
- [Page d'accueil statique monochrome](site/fr/index.html)

## Licence

Distribué sous [licence MIT](LICENSE).
