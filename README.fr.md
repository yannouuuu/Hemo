<div align="center">

<img alt="Hemo — Les API universitaires, épurées et 100 % en Blood." src="docs/assets/hemo-readme-banner@2x.png" width="1280">

<br>

Clients modulaires pilotés par effets algébriques pour **Scodoc_Notes**, **Moodle**, les **portails ENT**, **Izly** et le **CROUS** — exécutables à l'identique en HTTP/TLS 1.3 natif Blood ou sur mocks déterministes hors-ligne.

<br>

[![CI](https://img.shields.io/github/actions/workflow/status/yannouuuu/Hemo/ci.yml?branch=main&style=flat-square&label=CI&color=111111&labelColor=e5e5e5)](https://github.com/yannouuuu/Hemo/actions/workflows/ci.yml)
[![Blood](https://img.shields.io/badge/Blood-0.0.25-111111?style=flat-square&labelColor=e5e5e5)](https://github.com/anomalyco/blood)
[![i18n](https://img.shields.io/badge/i18n-EN%20%7C%20FR-111111?style=flat-square&labelColor=e5e5e5)](packages/hemo-core/src/i18n.blood)
[![Licence](https://img.shields.io/badge/licence-MIT-111111?style=flat-square&labelColor=e5e5e5)](LICENSE)

<br>

[Démarrage rapide](#démarrage-rapide) · [Architecture](#architecture) · [Modules](#modules) · [Référence CLI](#référence-cli) · [Docs](docs/architecture.md) · [Site web](website/)

[English](README.md) · **Français**

</div>

---

## Pourquoi Hemo

- **Un seul client, n'importe quel transport.** Les modules métier (`hemo-scodoc`, `hemo-moodle`, `hemo-ent`, `hemo-izly`, `hemo-crous`) restent purs (`caps: []`) et déclarent HTTP, auth, cache, retry, horloge, logs et i18n via les effets algébriques de Blood. Passez de `hemo.live.Http.Live` à `hemo.core.Http.Mock` dans un seul bloc `provide`.
- **Zéro bruit des API legacy.** Masque les notes mixtes `"~"`/`"15.42"` de ScoDoc ainsi que les tableaux `wsfunction`, exceptions HTTP 200 et enveloppes AJAX CAS (`lib/ajax/service.php`) de Moodle derrière des types `@derive(Eq, Show, std.Json)` stricts.
- **100 % Blood, pensé pour grandir.** TLS 1.3 natif, `CookieJar`, connexion Apereo CAS et i18n EN/FR — aucun runtime externe. N'importez que le package dont vous avez besoin.

```rust
let moodle = hemo.moodle.Config { base_url: "https://moodle.example.edu" }

provide {
    http.DnsLookup,
    http.Client.Live,
    http.Client.Cookies(jar),
    http.Client.Redirects(http.RedirectConfig {}),
    http.Client.Decompress(16_777_216),
    hemo.live.Http.Live,
    hemo.live.Clock.Live,
    hemo.core.Cache.Memory(),
    hemo.live.Retry.Live(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.Fr),
} {
    let config = hemo.moodle.get_public_config(moodle)?
    let courses = hemo.moodle.get_courses(moodle)?
}
```

---

## Architecture

```mermaid
graph TD
    Core["hemo-core<br/>Effets · Erreurs · CAS · i18n EN/FR · Mocks"]
    ScoDoc["hemo-scodoc<br/>UE · Ressources · SAÉ · Notes · Absences"]
    Moodle["hemo-moodle<br/>REST & AJAX/CAS · Cours · Sections · Devoirs"]
    Ent["hemo-ent<br/>Accueil · Applis · Actus · Tâches · Signets · Espaces"]
    Izly["hemo-izly<br/>SOAP/REST · Solde · Tarif · Historique · HOTP QR"]
    Crous["hemo-crous<br/>Régions · Restos U · Menus · Actualités"]
    Discover["hemo-discover<br/>Auto-découverte · CampusProfile · Lien Issue GitHub"]
    Live["hemo-live<br/>HTTP Blood · TLS 1.3/1.2 · CookieJar · Apereo CAS"]
    CLI["hemo-cli<br/>CLI JSON localisée (--live / hors-ligne)"]

    Core --> ScoDoc
    Core --> Moodle
    Core --> Ent
    Core --> Izly
    Core --> Crous
    Core --> Live
    ScoDoc --> Discover
    Moodle --> Discover
    Ent --> Discover
    Izly --> Discover
    Crous --> Discover
    ScoDoc --> CLI
    Moodle --> CLI
    Ent --> CLI
    Izly --> CLI
    Crous --> CLI
    Discover --> CLI
    Live --> CLI
```

---

## Modules

| Package | Dépendances | Rôle |
|---|---|---|
| **[`hemo-core`](packages/hemo-core/)** | `std` | Effets agnostiques (`Http`, `Auth`, `Cache`, `Retry`, `Clock`, `Logger`, `I18n`), `Error` typé, flux CAS, catalogues EN/FR et couches mock |
| **[`hemo-scodoc`](packages/hemo-scodoc/)** | `hemo-core` | Client ScoDoc_Notes / Passerelle agnostique d'instance (`InitialSession`, `Bulletin` BUT & DUT, `TeachingUnit`, `AbsenceReport`, `SemesterHistograms`) ([doc](packages/hemo-scodoc/README.fr.md)) |
| **[`hemo-moodle`](packages/hemo-moodle/)** | `hemo-core` | Types ergonomiques Moodle (`PublicConfig`, `MoodleUser`, `Course`, `CourseSection`, `Assignment`, `Announcement`), `QueryBuilder`, REST + AJAX/CAS ([doc](packages/hemo-moodle/README.fr.md)) |
| **[`hemo-ent`](packages/hemo-ent/)** | `hemo-core` | Client ENT multi-fournisseurs avec détection automatique du moteur (`ProviderKind.Auto`), matrice de capacités (`ProviderCapabilities`), surcharges `EndpointPaths` et adaptateurs isolés (dont `typo3` lecture/écriture CRUD complète) ([doc](packages/hemo-ent/README.fr.md)) |
| **[`hemo-izly`](packages/hemo-izly/)** | `hemo-core` | Client Izly CROUS pur Blood (SOAP `Logon`/activation, solde REST, tarif boursier CROUS, opérations fusionnées, rafraîchissement `LogonLight` et codes OTP QR HMAC-SHA1 hors-ligne) ([doc](packages/hemo-izly/README.fr.md)) |
| **[`hemo-crous`](packages/hemo-crous/)** | `hemo-core` | Client CROUS Mobile v2 pur Blood couvrant les 26 régions, les catalogues restos complets (20 champs, horaires, bitmask 7 jours, GPS, contacts, paiements, menus embarqués), menus XML quotidiens et actualités régionales ([doc](packages/hemo-crous/README.fr.md)) |
| **[`hemo-discover`](packages/hemo-discover/)** | `hemo-core`, services | Auto-découverte universelle pure (`caps: []`) et chargeur portable `CampusProfile` — zéro URL d'université codée en dur, avec lien d'issue GitHub EN/FR lorsqu'un service ou moteur ENT n'est pas encore supporté ([doc](packages/hemo-discover/README.fr.md)) |
| **[`hemo-live`](packages/hemo-live/)** | `hemo-core`, `http` | Couches 100 % Blood HTTPS/TLS 1.3 (avec bascule TLS 1.2 auto pour serveurs legacy), `CookieJar`, redirections et SSO Apereo CAS dynamique |
| **[`hemo-cli`](packages/hemo-cli/)** | workspace | CLI JSON EN/FR exécutant des requêtes en direct (`--live`) ou des démos hors-ligne |

---

## Démarrage rapide

Nécessite **[Blood `0.0.25`](https://github.com/anomalyco/blood)** et **Clang 16+**.

### 1. Installer et vérifier

```sh
blood pkg fetch
blood check && blood lint && blood test
```

### 2. Découvrir n'importe quel campus et exécuter en direct (HTTPS / CAS)

Zéro preset d'université codé en dur — découvrez automatiquement n'importe quel domaine ou email étudiant une seule fois, sauvegardez le profil JSON généré et réutilisez-le sur tous les services (ou passez directement n'importe quelle `--url`) :

```sh
# 1. Auto-découvrir Moodle, ENT, ScoDoc, CROUS et Izly pour N'IMPORTE QUEL domaine (sans identifiant)
blood run hemo.cli.main -- discover example.edu --live --lang fr --json > campus.json

# 2. Réutiliser le profil découvert sur tous les services via --profile (ou HEMO_PROFILE)
blood run hemo.cli.main -- ent probe --live --profile campus.json --lang fr
blood run hemo.cli.main -- moodle public-config --live --profile campus.json --lang fr
blood run hemo.cli.main -- crous restaurants --live --profile campus.json --lang fr

# 3. Appels authentifiés ENT, ScoDoc ou Moodle via Blood TLS 1.3 natif + SSO CAS
HEMO_PROFILE="campus.json" HEMO_CAS_USER="<identifiant>" HEMO_CAS_PASS="<mot-de-passe>" \
  blood run hemo.cli.main -- ent dashboard --live --lang fr

HEMO_PROFILE="campus.json" HEMO_CAS_USER="<identifiant>" HEMO_CAS_PASS="<mot-de-passe>" \
  blood run hemo.cli.main -- moodle courses --live --lang fr

# Ou ciblez directement n'importe quelle URL personnalisée (ex. sous-domaine ScoDoc d'IUT ou jeton Moodle)
HEMO_SCODOC_URL="https://notes.example.edu" HEMO_CAS_USER="<identifiant>" HEMO_CAS_PASS="<mot-de-passe>" \
  blood run hemo.cli.main -- scodoc bulletin --live --lang fr

HEMO_MOODLE_URL="https://moodle.example.edu" HEMO_MOODLE_TOKEN="<jeton>" \
  blood run hemo.cli.main -- moodle courses --live --lang fr
```

> Si `hemo discover` détecte un moteur ENT non pris en charge ou un service manquant, la réponse JSON inclut une notice `unsupported[]` localisée contenant un [lien pré-rempli pour ouvrir une issue GitHub](https://github.com/yannouuuu/Hemo/issues/new?template=new_service.yml) et demander son ajout.

### 3. Exécuter hors-ligne sur les fixtures synthétiques

```sh
blood run hemo.cli.main -- demo --lang fr
blood run hemo.cli.main -- scodoc bulletin --semester 142 --lang fr --logs
blood run hemo.cli.main -- moodle contents --course 101 --lang fr
```

---

## Référence CLI

<details>
<summary>Toutes les commandes et options</summary>

<br>

| Commande | Description |
|---|---|
| `demo` | Démo combinée ScoDoc + Moodle + ENT + Izly + CROUS avec statistiques de cache |
| `discover <domaine\|email> [--live]` | Auto-découvre Moodle, ENT, ScoDoc, CROUS et Izly et renvoie un lien d'issue GitHub pour les portails non supportés |
| `scodoc probe [--live --url ...]` | Découvre l'URL SSO/CAS Passerelle sans identifiant |
| `scodoc init` | Charge la configuration Passerelle, les semestres et le dernier relevé |
| `scodoc semesters` | Liste normalisée des semestres |
| `scodoc bulletin [--semester <id>]` | Relevé de notes BUT/DUT (UE, Ressources, SAÉ et rangs) |
| `scodoc absences [--semester <id>]` | Bilan agrégé des absences et totaux officiels ScoDoc |
| `scodoc histograms [--semester <id>]` | Histogrammes promo en 21 tranches (`histosSemestre`) |
| `moodle public-config [--live --url ...]` | Capacités publiques du site et URL CAS |
| `moodle site-info` | Profil utilisateur Moodle authentifié |
| `moodle courses` | Cours inscrits (REST ou AJAX CAS) |
| `moodle contents [--course 101]` | Sections, modules et pièces jointes structurées |
| `moodle assignments [--course 101]` | Échéances, statuts de rendu et indicateurs de retard |
| `moodle files [--course 101]` | Liste à plat des fichiers de cours |
| `moodle announcements [--course 101]` | Annonces des forums de cours |
| `ent probe [--live --url ...] [--provider <auto\|typo3>]` | Détecte le moteur ENT, ses capacités, l'URL CAS et les accès publics |
| `ent dashboard` | Tableau de bord complet (profil, blocs, favoris, actus, cours Moodle, tâches, signets) |
| `ent apps` | Catalogue complet des applications par catégorie avec état favori |
| `ent news` | Fil d'actualités campus (à la une et standard) |
| `ent courses` | Raccourcis de cours Moodle exposés sur l'ENT |
| `ent tasks` | Tâches de la Todo List personnelle |
| `ent bookmarks` | Signets personnels (`seum`) |
| `ent spaces` | Espaces thématiques abonnables + jeton CSRF |
| `ent preferences` | Préférences de disposition des blocs + jeton CSRF |
| `izly summary` | Vue combinée Izly : solde, tarif CROUS et historique fusionné |
| `izly balance` | Solde Izly en temps réel (`IsSessionValid`) |
| `izly tariff` | Tarif CROUS et statut boursier (`GetContactDetails`) |
| `izly operations` | Paiements, rechargements et virements triés du plus récent (`GetHomePageOperations`) |
| `izly otp` | Code OTP QR de paiement HMAC-SHA1 hors-ligne et compteur suivant |
| `izly login` / `tokenize` / `refresh` | Connexion/activation SOAP en 2 étapes et rafraîchissement `LogonLight` |
| `crous regions` | Liste les 26 flux régionaux CROUS (`feeds.json`) |
| `crous restaurants [--region <slug> \| -p <fichier>]` | Catalogue complet des restos U (20 champs + menus embarqués) |
| `crous restaurant --restaurant <id>` | Détail complet d'un restaurant CROUS |
| `crous menus [--restaurant <id>]` | Menus quotidiens XML structurés et avis de fermeture (`menu2014.xml`) |
| `crous news [--region <slug> \| -p <fichier>]` | Actualités régionales CROUS (`actu.xml`) |

**Options globales :** `--live`, `--json` (automatique en pipe), `-p` / `--profile <campus.json>` (ou `HEMO_PROFILE`), `--url <url_base>`, `--moodle-url` / `--ent-url` / `--scodoc-url <url>`, `--provider <auto|typo3>` (ou `HEMO_ENT_PROVIDER`), `--region <slug>` (ou `HEMO_CROUS_REGION`), `--restaurant <id>` (ou `HEMO_CROUS_RESTAURANT`), `--lang <en|fr>` (ou `HEMO_LANG`), `--fixtures <dir>`, `--logs`, `--compact`, `-h` / `--help`.

</details>

---

## Documentation et communauté

| Ressource | Lien |
|---|---|
| Utiliser Hemo depuis tout langage (CLI JSON & `quicktype`) | [docs/usage.md](docs/usage.md) · [`schema/`](schema/) |
| Architecture et câblage des effets (EN) | [docs/architecture.md](docs/architecture.md) |
| Ajouter un service universitaire (EN) | [docs/adding-a-service.md](docs/adding-a-service.md) |
| Documentation `hemo-scodoc` | [packages/hemo-scodoc/README.fr.md](packages/hemo-scodoc/README.fr.md) · [EN](packages/hemo-scodoc/README.md) |
| Documentation `hemo-moodle` | [packages/hemo-moodle/README.fr.md](packages/hemo-moodle/README.fr.md) · [EN](packages/hemo-moodle/README.md) |
| Documentation `hemo-ent` | [packages/hemo-ent/README.fr.md](packages/hemo-ent/README.fr.md) · [EN](packages/hemo-ent/README.md) |
| Documentation `hemo-izly` | [packages/hemo-izly/README.fr.md](packages/hemo-izly/README.fr.md) · [EN](packages/hemo-izly/README.md) |
| Documentation `hemo-crous` | [packages/hemo-crous/README.fr.md](packages/hemo-crous/README.fr.md) · [EN](packages/hemo-crous/README.md) |
| Documentation `hemo-discover` | [packages/hemo-discover/README.fr.md](packages/hemo-discover/README.fr.md) · [EN](packages/hemo-discover/README.md) |
| Guide de contribution | [CONTRIBUTING.fr.md](CONTRIBUTING.fr.md) · [EN](CONTRIBUTING.md) |
| Guide pour agents IA (EN) | [AGENT.md](AGENT.md) |

<br>

<div align="center">
  <sub>Licence MIT · 100 % Blood</sub>
</div>
