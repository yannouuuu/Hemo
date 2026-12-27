<p><a href="README.md">English</a> | <strong>Français</strong></p>

# Hemo

Une boîte à outils API universitaire modulaire et pilotée par effets algébriques, écrite **100 % en Blood**, pour les services universitaires (**Scodoc_Notes** et **Moodle**).

> [!WARNING]
> **Projet expérimental / Laboratoire — Ne pas utiliser en production**
>
> Hemo est un dépôt expérimental conçu pour explorer les effets algébriques de [Blood](https://github.com/anomalyco/blood) (`service` / `layer` / `provide`), le plafond de capacités (`caps`) et une architecture monorepo modulaire.
>
> - Blood (`0.0.24`) est en pré-alpha, sans garantie de rétrocompatibilité avant la `1.0`.
> - Les bibliothèques cryptographiques et TLS de Blood ne sont pas auditées.
> - **Hemo n'effectue aucun appel réseau réel et ne manipule aucun identifiant ni aucune donnée étudiante réelle.** Chaque bibliothèque déclare `caps: []` et `hemo-cli` exclut `.Net` à la compilation, en s'appuyant uniquement sur des handlers simulés hors-ligne et des fixtures JSON synthétiques.

## Architecture

```text
hemo/
├── workspace.blood              # Manifeste du workspace Blood multi-packages
├── blood-lint.json              # Règles de lint strictes du lexique Blood
├── packages/
│   ├── hemo-core/               # Effets algébriques, erreurs typées, flux CAS, i18n (EN/FR), mocks (caps: [])
│   ├── hemo-scodoc/             # Types normalisés Scodoc_Notes, parseurs purs & client par effets (caps: [])
│   ├── hemo-moodle/             # Wrappers ergonomiques masquant le REST legacy Moodle (caps: [])
│   └── hemo-cli/                # CLI JSON hors-ligne branchée sur les mocks (caps: [.Fs, .Env, .Stdio])
├── fixtures/
│   ├── scodoc/                  # Payloads JSON Scodoc_Notes strictement synthétiques
│   └── moodle/                  # Payloads JSON Moodle REST strictement synthétiques
├── docs/
│   ├── architecture.md          # Câblage des effets, capacités & choix d'architecture
│   └── adding-a-service.md      # Guide pour ajouter un nouveau service universitaire
└── site/                        # Page d'accueil Bento monochrome minimale (HTML/CSS statique, EN | FR)
```

## Modules

| Package | Dépendances | Capacités (`caps`) | Rôle |
|---|---|---|---|
| [`hemo-core`](packages/hemo-core/) | `std` uniquement | `[]` | Effets algébriques agnostiques (`Http`, `Auth`, `Cache`, `Retry`, `Clock`, `Logger`, `I18n`), type `Error`, flux CAS, catalogues EN/FR, handlers mock réutilisables et chargeur de fixtures |
| [`hemo-scodoc`](packages/hemo-scodoc/) | `hemo-core` | `[]` | Types stricts normalisés (`SemesterSummary`, `Bulletin`, `TeachingUnit`, `ModuleSummary`, `Evaluation`, `Rank`, `AbsenceReport`), parseurs JSON purs et client par effets |
| [`hemo-moodle`](packages/hemo-moodle/) | `hemo-core` | `[]` | Types ergonomiques (`Course`, `Assignment`, `CourseFile`, `Announcement`), détection des exceptions HTTP 200, aplatissement JSON et client par effets |
| [`hemo-cli`](packages/hemo-cli/) | `hemo-core`, `hemo-scodoc`, `hemo-moodle` | `[.Fs, .Env, .Stdio]` | CLI légère multilingue produisant une sortie JSON propre à partir des fixtures synthétiques et handlers mock |

Les consommateurs n'importent que les modules dont ils ont besoin (`hemo-core` + `hemo-scodoc` ou `hemo-core` + `hemo-moodle`), et l'ajout d'un nouveau service universitaire (emploi du temps, carte campus, restauration, etc.) ne modifie aucun service existant.

## Démarrage rapide (démo locale simulée)

### Prérequis

- **Blood `0.0.24`** installé depuis [`anomalyco/blood`](https://github.com/anomalyco/blood) (`blood --version`)
- **Clang 16+** (Xcode Command Line Tools sur macOS Apple Silicon, ou Clang 16+ sur Linux)

### Vérifier le workspace

```sh
blood check
blood lint
blood test
```

### Lancer la CLI simulée hors-ligne

```sh
# Afficher l'aide localisée (anglais par défaut, français avec --lang fr)
blood run hemo.cli.main -- --help
blood run hemo.cli.main -- --help --lang fr

# Lancer la démo combinée ScoDoc + Moodle (montre les statistiques de cache)
blood run hemo.cli.main -- demo --lang fr

# Consulter le relevé Scodoc_Notes en français avec les logs structurés d'effets
blood run hemo.cli.main -- scodoc bulletin --semester S3 --lang fr --logs

# Consulter les cours, devoirs, fichiers ou annonces Moodle
blood run hemo.cli.main -- moodle courses --lang fr
blood run hemo.cli.main -- moodle assignments --course 101 --lang fr
blood run hemo.cli.main -- moodle files --course 101 --lang fr
blood run hemo.cli.main -- moodle announcements --course 101 --lang fr
```

Vous pouvez aussi définir `HEMO_LANG=fr` dans votre environnement pour changer la langue par défaut de la CLI.

## Documentation

- [Architecture & câblage des effets (EN)](docs/architecture.md)
- [Ajouter un nouveau service universitaire (EN)](docs/adding-a-service.md)
- [Guide de contribution](CONTRIBUTING.fr.md) ([English version](CONTRIBUTING.md))
- [Guide pour agents IA (EN)](AGENT.md)
- [Page d'accueil statique monochrome](site/fr/index.html)

## Licence

Distribué sous [licence MIT](LICENSE).
