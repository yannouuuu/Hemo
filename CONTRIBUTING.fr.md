<p><a href="CONTRIBUTING.md">English</a> | <strong>Français</strong></p>

# Contribuer à Hemo

Merci de votre intérêt pour Hemo. Ce monorepo expérimental en Blood explore une architecture propre pilotée par effets algébriques ; chaque contribution doit respecter des règles strictes de sécurité, de lisibilité et d'isolation.

## 1. Politique de sécurité et de données synthétiques

- **Aucune donnée étudiante réelle :** Ne commitez jamais de vrais noms, numéros étudiants, vraies notes, vraies absences, vrais jetons ni noms de domaine universitaires réels dans le code, les fixtures, les tests ou les issues.
- **Aucun identifiant réel ni trafic TLS :** Les bibliothèques cryptographiques et TLS de Blood sont pré-alpha et non auditées. Conservez `caps: []` sur tous les packages bibliothèques (`hemo-core`, `hemo-scodoc`, `hemo-moodle`) et n'ajoutez jamais `.Net` ni de vrais identifiants dans `hemo-cli`.
- Toutes les fixtures dans `fixtures/` doivent utiliser des identifiants manifestement fictifs (ex. `student-demo-01`, `example.test`, `mock.local`).

## 2. Nommage des branches

Utilisez des noms de branches courts, en minuscules, séparés par des tirets et préfixés par le type :

- `feat/<sujet-court>` (ex. `feat/timetable-module`)
- `fix/<sujet-court>` (ex. `fix/moodle-null-progress`)
- `docs/<sujet-court>` (ex. `docs/architecture-diagram`)
- `refactor/<sujet-court>` (ex. `refactor/cache-expiry`)
- `test/<sujet-court>` (ex. `test/cas-retry-edge-cases`)
- `ci/<sujet-court>` (ex. `ci/site-link-check`)
- `chore/<sujet-court>` (ex. `chore/update-blood-version`)

## 3. Conventional Commits (strictement en anglais)

Tous les messages de commit **doivent** être rédigés en anglais selon la spécification [Conventional Commits](https://www.conventionalcommits.org/) :

```text
<type>(<portée-optionnelle>): <résumé impératif en minuscules>
```

Types autorisés : `feat`, `fix`, `docs`, `refactor`, `test`, `ci`, `build`, `style`, `chore`.
Portées courantes : `core`, `scodoc`, `moodle`, `cli`, `fixtures`, `site`.

Gardez vos commits petits et atomiques — un seul sujet logique par commit.

## 4. Discipline des Pull Requests

- **PRs petites et ciblées :** Une correction, une fonctionnalité ou un nouveau module par PR.
- **100 % Blood :** Tous les packages, mocks, tests et scripts internes doivent rester écrits en Blood (aucun script Node, Python ou shell en dehors des étapes minimales de GitHub Actions). `site/` reste en HTML/CSS statique pur sans framework JS.
- **i18n synchronisée :**
  - Chaque nouvelle erreur, ligne de log ou texte CLI doit passer par `hemo.core.MessageKey` avec ses traductions dans `i18n_en.blood` et `i18n_fr.blood`.
  - Toute modification de `README.md` ou `CONTRIBUTING.md` doit rester synchronisée avec `README.fr.md` et `CONTRIBUTING.fr.md`.

## 5. Lisibilité et isolation des modules

- **Frontières strictes :** `hemo-core` doit rester 100 % agnostique (aucune référence à ScoDoc, Moodle ou un autre outil universitaire dans `packages/hemo-core/`). Les modules de services ne dépendent que de `hemo-core`, jamais entre eux.
- **Parseurs purs, clients par effets :** Isoler la normalisation JSON pure dans `parse.blood` (sans clause `needs`) et les appels pilotés par effets dans `client.blood`.
- **Fichiers lisibles :** Petits fichiers spécialisés, faible profondeur d'imbrication, visibilité explicite (`pub` / `priv`), commentaires `///` concis expliquant le *pourquoi*.
- **Respect du lexique :** `blood-lint.json` active `{"lexicon": true}`. Chaque PR doit passer sans aucun avertissement de lint.

## 6. Vérifications avant d'ouvrir une PR

```sh
blood check
blood lint
blood test
blood run hemo.cli.main -- demo --lang en --compact
blood run hemo.cli.main -- demo --lang fr --compact
```
