<p><a href="README.md">English</a> | <strong>Français</strong></p>

# `hemo-ent`

Client **multi-fournisseurs** piloté par effets algébriques pour les **portails ENT universitaires**, écrit **100 % en Blood**.

Plutôt que de figer le moteur d'une seule université, `hemo-ent` expose un **modèle de domaine et une façade uniques** (`hemo.ent.*`) appuyés sur des adaptateurs isolés par moteur dans `src/providers/<moteur>/`, une détection automatique du portail (`ProviderKind.Auto`), une matrice de capacités (`ProviderCapabilities`) et des surcharges de routes par instance (`EndpointPaths`).

`hemo-ent` déclare `caps: []` et dépend **uniquement** de `hemo-core` — aucun couplage avec `hemo-moodle`, `hemo-scodoc` ni aucun domaine universitaire particulier. Exactement le même code tourne en direct en TLS 1.3 natif + CookieJar + CAS (`hemo-live`) et hors-ligne sur des mocks déterministes (`hemo-core`).

## Fournisseurs ENT pris en charge

| Fournisseur (`ProviderKind`) | Option CLI / Env | Namespace adaptateur | Statut |
|---|---|---|---|
| `.Auto` (par défaut) | `auto` | Détecte automatiquement depuis le HTML d'accueil et met en cache `ent:provider:<base_url>` | Prêt |
| `.Typo3Portal` | `typo3` | `hemo.ent.typo3` (`ul2fecas`, `umyapps`, `news`, `umoodle`, `todolist`, `seum`, `udashboard`) | Lecture et écriture CRUD complètes |

Lorsqu'un moteur de portail n'est pas encore pris en charge ou qu'une mutation n'existe pas sur un fournisseur donné, `hemo-ent` renvoie une erreur typée `hemo.core.Error` de type `.Unsupported` (`MessageKey.ErrorUnsupported`), permettant à votre application d'adapter son interface grâce à `portal.capabilities`.

## Organisation du package

```text
packages/hemo-ent/src/
├── types.blood                  # Modèles agnostiques, ProviderKind, ProviderCapabilities, EndpointPaths, Config
├── detect.blood                 # Détection automatique (`detect_provider_from_html`), capacités et mise en cache
├── html_scan.blood              # Outils purs HTML/URL/RFC 3986 partagés entre tous les adaptateurs
├── client.blood                 # Façade unifiée `hemo.ent.*` routant vers l'adaptateur résolu
├── ent_tests.blood              # Tests de détection, capacités, parseurs et CRUD sur mocks
└── providers/
    └── typo3/                   # Adaptateur isolé `namespace hemo.ent.typo3`
        ├── request.blood        # Constructeurs d'URL et formulaires TYPO3 (respectant `config.paths`)
        ├── parse_dashboard.blood
        ├── parse_pages.blood
        └── adapter.blood        # Opérations de lecture et CRUD TYPO3
```

Les fixtures synthétiques suivent la même structure par moteur dans `fixtures/ent/<fournisseur>/` (par ex. `fixtures/ent/typo3/`).

## Fonctionnalités et opérations

### Découverte et opérations de lecture

| Opération | Retour | Notes |
|---|---|---|
| `discover_portal_info(config)` | `PortalInfo` | Détecte automatiquement `provider`, expose `capabilities`, titre, URL CAS dynamique `login_url` et accès rapides anonymes |
| `resolve_provider(config)` | `ProviderKind` | Retourne le fournisseur explicite immédiatement ou sonde et met en cache `.Auto` |
| `capabilities_for(provider)` | `ProviderCapabilities` | Indicateurs de fonctionnalités (`dashboard`, `apps`, `favorites_write`, `news`, `moodle_links`, `tasks_crud`, `bookmarks_crud`, `spaces_crud`, `layout_write`) |
| `get_dashboard(config)` | `Dashboard` | `provider` résolu, profil, blocs, favoris, actualités, raccourcis Moodle, tâches, signets et jeton CSRF |
| `get_apps(config)` | `AppCatalog` | Favoris, catégories, catalogue complet des applications avec état favori et lien fiche |
| `get_news(config)` | `Vec<NewsItem>` | Actualités à la une et fil standard |
| `get_moodle_courses(config)` | `Vec<MoodleCourseLink>` | Raccourcis Moodle avec identifiant numérique `course_id` extrait |
| `list_tasks(config)` | `Vec<TodoTask>` | Tâches de la Todo List personnelle |
| `list_bookmarks(config)` | `Vec<Bookmark>` | Signets personnels du portail |
| `list_spaces(config)` | `SpaceCatalog` | Espaces thématiques abonnables + jeton anti-CSRF |
| `get_preferences(config)` | `DashboardPreferences` | Disposition des blocs + jeton anti-CSRF |

### Opérations d'écriture / mutations (pour votre propre application)

| Opération | Endpoint TYPO3 | Notes |
|---|---|---|
| `add_favorite_app(config, app_id)` | `GET /?tx_umyapps_allapp[action]=add&...` | Invalide le cache apps & dashboard |
| `remove_favorite_app(config, app_id)` | `GET /?tx_umyapps_allapp[action]=remove&...` | Invalide le cache apps & dashboard |
| `reorder_favorite_apps(config, app_ids)` | `GET /?no_cache=1&tx_umyapps_favorite[action]=move&...` | Enregistre l'ordre des applications favorites |
| `refresh_moodle_courses_cache(config)` | `GET /?tx_umoodle_umycourses[action]=removeCache&...` | Vide le cache serveur du bloc Moodle |
| `save_task(config, input)` | `POST /?tx_todolist_todolist[action]=task&...` | Crée (`task_id` vide) ou modifie une tâche ; renvoie `TodoActionResult` |
| `set_task_done(config, task_id, done)` | `POST /?tx_todolist_todolist[action]=done&...` | Coche ou décoche une tâche (`done=1\|0`) |
| `delete_task(config, task_id)` | `POST /?tx_todolist_todolist[action]=delete&...` | Supprime une tâche et renvoie la confirmation JSON |
| `sort_tasks(config, task_ids)` | `POST /?tx_todolist_todolist[action]=sort&...` | Enregistre l'ordre de la Todo List (`sort[0]=...`) |
| `dismiss_task_reminders(config)` | `POST /?tx_todolist_todolist[action]=reminder&...` | Acquitte les rappels de tâches en attente |
| `create_bookmark(config, page_id, sys_id, title)` | `GET /?tx_seum_mysignet[action]=create&...` | Ajoute une page ENT aux signets personnels |
| `delete_bookmark_by_page(config, page_id)` | `GET /?tx_seum_mysignet[action]=delete&...` | Supprime un signet par identifiant de page |
| `delete_bookmark_from_home(config, signet_id)` | `GET /?tx_seum_mysignet[action]=deleteFromHome&...` | Supprime un signet depuis l'accueil |
| `subscribe_space(config, space_id, csrf_token)` | `POST /?tx_udashboard_page[action]=add&...` | Envoie `X-TYPO3-RequestToken` (récupéré auto si vide) |
| `unsubscribe_space(config, space_id, csrf_token)` | `POST /?tx_udashboard_page[action]=removepage&...` | Envoie `X-TYPO3-RequestToken` (récupéré auto si vide) |
| `add_dashboard_widget(config, widget_id, csrf_token)` | `POST /?tx_udashboard_content[action]=add&...` | Ajoute un bloc au tableau de bord avec jeton CSRF |
| `remove_dashboard_widget(config, widget_id, csrf_token)` | `POST /?tx_udashboard_content[action]=remove&...` | Retire un bloc du tableau de bord avec jeton CSRF |
| `reorder_dashboard(config, columns, moved_id, csrf_token)` | `POST /?tx_udashboard_content[action]=reorder&...` | Enregistre la disposition multi-colonnes du tableau de bord |
| `logout(config)` | `GET /?logintype=logout&tx_ul2fecas_pi1[cmd]=CASOFF` | Ferme la session CAS et invalide l'état d'auth local |

## Exemple d'intégration dans votre propre application Blood

```blood
// `provider: .Auto` par défaut : détecte automatiquement le moteur du portail.
// Ne surchargez `provider` ou `paths` que si une université utilise des routes spécifiques.
let ent = hemo.ent.Config {
    base_url: "https://ent.example.edu",
    provider: .Auto,
    paths: hemo.ent.EndpointPaths {
        news: "/actualites", // surcharge optionnelle par université
    },
}

provide {
    http.DnsLookup,
    http.Client.Live,
    http.Client.Cookies(jar),
    http.Client.Decompress(16_777_216),
    hemo.live.Http.Live,
    hemo.live.Clock.Live,
    hemo.core.Cache.Memory(),
    hemo.live.Retry.Live(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.Fr),
} {
    let portal = hemo.ent.discover_portal_info(ent)?
    let _ = hemo.live.perform_cas_login(portal.login_url, username, password)?

    provide { hemo.live.Auth.Anonymous } {
        let dashboard = hemo.ent.get_dashboard(ent)?
        let catalog = hemo.ent.get_apps(ent)?

        // Activez les mutations proprement selon les capacités de l'ENT :
        if portal.capabilities.tasks_crud {
            let _ = hemo.ent.save_task(ent, hemo.ent.TodoTaskInput {
                name: "Rendre le compte-rendu de TP",
                color: "blue",
            })?
        }
    }
}
```

## Commandes CLI (en direct et simulées)

```sh
# Découverte publique du portail et détection automatique du moteur (sans identifiant)
blood run hemo.cli.main -- ent probe --live --url https://ent.example.edu --lang fr

# Forcer un fournisseur explicite via drapeau ou HEMO_ENT_PROVIDER
blood run hemo.cli.main -- ent probe --live --url https://ent.example.edu --provider typo3 --lang fr

# En direct via Blood TLS 1.3 natif + SSO CAS dynamique
HEMO_ENT_URL="https://ent.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent dashboard --live --lang fr

HEMO_ENT_URL="https://ent.example.edu" HEMO_ENT_PROVIDER="auto" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent apps --live --lang fr

# Sur les fixtures hors-ligne (fixtures/ent/typo3/)
blood run hemo.cli.main -- ent dashboard --lang fr
blood run hemo.cli.main -- ent apps --provider typo3 --lang fr
blood run hemo.cli.main -- ent news --lang fr
blood run hemo.cli.main -- ent courses --lang fr
blood run hemo.cli.main -- ent tasks --lang fr
blood run hemo.cli.main -- ent bookmarks --lang fr
blood run hemo.cli.main -- ent spaces --lang fr
blood run hemo.cli.main -- ent preferences --lang fr
```

## Ajouter un nouveau fournisseur ENT (ex. uPortal, OpenENT)

Prendre en charge un nouveau moteur d'ENT universitaire ne demande **aucune modification** dans `hemo-core` ni chez les consommateurs :

1. **Ajouter la variante** dans `src/types.blood` (`ProviderKind`, `.code()`, `.from_str()`).
2. **Enregistrer la détection et les capacités** dans `src/detect.blood` (signature dans `detect_provider_from_html` + matrice `capabilities_for`).
3. **Créer un adaptateur isolé** dans `src/providers/<moteur>/` (`namespace hemo.ent.<moteur>`) qui normalise vers `hemo.ent.*` (et renvoie `hemo.core.Error.unsupported(...)` pour les capacités absentes).
4. **Router chaque opération** dans `src/client.blood` (le `match` exhaustif sur `resolve_provider(config)?` garantit qu'aucune opération n'est oubliée).
5. **Ajouter des fixtures anonymisées et des tests** dans `fixtures/ent/<moteur>/` et `src/ent_tests.blood`.

## Tests

```sh
blood check
blood lint
blood test packages/hemo-ent
```
