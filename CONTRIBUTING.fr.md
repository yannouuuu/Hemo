<p><a href="CONTRIBUTING.md">English</a> | <strong>Français</strong></p>

# Contribuer à Hemo

Merci pour votre contribution à Hemo. L'objectif du dépôt est de couvrir l'ensemble des API universitaires en **100 % Blood**, propre et modulaire, tout en gardant une hygiène irréprochable sur les secrets et les données personnelles.

## 1. Hygiène des identifiants et des données

- **Aucun secret dans Git :** Ne commitez jamais d'identifiants personnels, mots de passe, cookies de session, jetons Moodle ou données étudiantes réelles dans le code source, les fixtures, les tests ou les issues.
- **Identifiants uniquement à l'exécution :** Les requêtes en direct lisent les identifiants depuis les variables d'environnement (`HEMO_MOODLE_TOKEN`, `HEMO_CAS_USER`, `HEMO_CAS_PASS`).
- **Fixtures anonymisées :** Toutes les fixtures dans `fixtures/` utilisent des valeurs synthétiques (`student-demo-01`, `moodle.mock.local`, `example.test`).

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

Tous les messages de commit **doivent** être rédigés en anglais selon [Conventional Commits](https://www.conventionalcommits.org/) :

```text
<type>(<portée-optionnelle>): <résumé impératif en minuscules>
```

Types autorisés : `feat`, `fix`, `docs`, `refactor`, `test`, `ci`, `build`, `style`, `chore`.
Portées courantes : `core`, `scodoc`, `moodle`, `live`, `cli`, `fixtures`, `site`.

Gardez vos commits petits et atomiques — un seul sujet logique par commit.

## 4. Discipline des Pull Requests

- **PRs petites et ciblées :** Une correction, un endpoint ou un nouveau module par PR.
- **100 % Blood :** Tous les packages, couches transport en direct, mocks, tests et outils internes restent écrits en Blood (aucun script Node, Python ou shell en dehors des étapes minimales de GitHub Actions). `site/` reste en HTML/CSS statique pur sans framework JS.
- **i18n synchronisée :**
  - Chaque nouvelle erreur, ligne de log ou texte CLI doit passer par `hemo.core.MessageKey` avec ses traductions dans `i18n_en.blood` et `i18n_fr.blood`.
  - Toute modification de `README.md` ou `CONTRIBUTING.md` doit rester synchronisée avec `README.fr.md` et `CONTRIBUTING.fr.md`.

## 5. Lisibilité et isolation des modules

- **Frontières strictes :** `hemo-core` doit rester 100 % agnostique (aucune référence à ScoDoc, Moodle ou un autre outil universitaire dans `packages/hemo-core/`). Les modules métier (`hemo-scodoc`, `hemo-moodle`) gardent `caps: []` et ne dépendent que de `hemo-core`. Le transport HTTPS/TLS/CAS en direct réside dans `hemo-live`.
- **Parseurs purs, clients par effets :** Isoler la normalisation JSON pure dans `parse.blood` (sans clause `needs`) et les appels par effets dans `client.blood`.
- **Fichiers lisibles :** Petits fichiers spécialisés, faible imbrication, visibilité explicite (`pub` / `priv`), commentaires `///` concis expliquant le *pourquoi*.
- **Respect du lexique :** `blood-lint.json` active `{"lexicon": true}`. Chaque PR doit passer `blood lint` sans erreur ni avertissement.

## 6. Vérifications avant d'ouvrir une PR

```sh
blood check
blood lint
blood test
blood run hemo.cli.main -- demo --lang en --compact
blood run hemo.cli.main -- demo --lang fr --compact
```
