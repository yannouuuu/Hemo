<p><a href="README.md">English</a> | <strong>Français</strong></p>

# `hemo-ent`

Client agnostique d'instance et piloté par effets algébriques pour les **portails ENT universitaires TYPO3 / CAS** (`ul2fecas`, `umyapps`, `news`, `umoodle`, `todolist`, `seum`, `udashboard`), écrit **100 % en Blood**.

`hemo-ent` déclare `caps: []` et dépend **uniquement** de `hemo-core` — aucun couplage avec `hemo-moodle`, `hemo-scodoc` ni aucun domaine universitaire particulier. Exactement le même code tourne en direct en TLS 1.3 natif + CookieJar + CAS (`hemo-live`) et hors-ligne sur des mocks déterministes (`hemo-core`).

## Fonctionnalités et endpoints couverts

### Découverte et opérations de lecture

| Opération | Endpoint TYPO3 / ENT sous-jacent | Retour |
|---|---|---|
| `discover_portal_info(config)` | `GET /` (non authentifié) | `PortalInfo` (titre, URL CAS `login_url` dynamique, accès rapides anonymes) |
| `get_dashboard(config)` | `GET /` | `Dashboard` (profil, blocs, favoris, actualités, raccourcis Moodle, tâches, signets, jeton CSRF de réorganisation) |
| `get_apps(config)` | `GET /mes-applications` | `AppCatalog` (favoris, catégories, catalogue complet des applications avec état favori et lien fiche) |
| `get_news(config)` | `GET /etu/actualites` | `Vec<NewsItem>` (actualités à la une et fil complet) |
| `get_moodle_courses(config)` | `GET /mes-cours-moodle` | `Vec<MoodleCourseLink>` (avec identifiant numérique `course_id` extrait) |
| `list_tasks(config)` | `GET /` (`tx_todolist_todolist`) | `Vec<TodoTask>` |
| `list_bookmarks(config)` | `GET /` (`tx_seum_mysignet`) | `Vec<Bookmark>` |
| `list_spaces(config)` | `GET /espaces-thematiques` | `SpaceCatalog` (espaces thématiques + jeton `X-TYPO3-RequestToken`) |
| `get_preferences(config)` | `GET /preferences` | `DashboardPreferences` (disposition des blocs + jeton `X-TYPO3-RequestToken`) |

### Opérations d'écriture / mutations (pour votre propre application)

| Opération | Endpoint sous-jacent | Notes |
|---|---|---|
| `add_favorite_app(config, app_id)` | `GET /?tx_umyapps_allapp[action]=add&tx_umyapps_allapp[app]=<id>&...` | Invalide le cache apps & dashboard |
| `remove_favorite_app(config, app_id)` | `GET /?tx_umyapps_allapp[action]=remove&tx_umyapps_allapp[app]=<id>&...` | Invalide le cache apps & dashboard |
| `reorder_favorite_apps(config, app_ids)` | `GET /?no_cache=1&tx_umyapps_favorite[action]=move&tx_umyapps_favorite[applist]=<csv>&...` | Enregistre l'ordre des applications favorites |
| `refresh_moodle_courses_cache(config)` | `GET /?tx_umoodle_umycourses[action]=removeCache&...` | Vide le cache serveur du bloc Moodle |
| `save_task(config, input)` | `POST /?tx_todolist_todolist[action]=task&...` | Crée (`task_id` vide) ou modifie une tâche ; renvoie `TodoActionResult` |
| `set_task_done(config, task_id, done)` | `POST /?tx_todolist_todolist[action]=done&...` | Coche ou décoche une tâche (`done=1\|0`) |
| `delete_task(config, task_id)` | `POST /?tx_todolist_todolist[action]=delete&...` | Supprime une tâche et renvoie la confirmation JSON |
| `sort_tasks(config, task_ids)` | `POST /?tx_todolist_todolist[action]=sort&...` | Enregistre l'ordre de la Todo List (`sort[0]=...`) |
| `dismiss_task_reminders(config)` | `POST /?tx_todolist_todolist[action]=reminder&...` | Acquitte les rappels de tâches en attente |
| `create_bookmark(config, page_id, sys_id, title)` | `GET /?tx_seum_mysignet[action]=create&...` | Ajoute une page ENT aux signets personnels |
| `delete_bookmark_by_page(config, page_id)` | `GET /?tx_seum_mysignet[action]=delete&...` | Supprime un signet par `pageid` TYPO3 |
| `delete_bookmark_from_home(config, signet_id)` | `GET /?tx_seum_mysignet[action]=deleteFromHome&...` | Supprime un signet depuis l'accueil (`data-suid`) |
| `subscribe_space(config, space_id, csrf_token)` | `POST /?tx_udashboard_page[action]=add&...` | Envoie `X-TYPO3-RequestToken` (récupéré auto si vide) |
| `unsubscribe_space(config, space_id, csrf_token)` | `POST /?tx_udashboard_page[action]=removepage&...` | Envoie `X-TYPO3-RequestToken` (récupéré auto si vide) |
| `add_dashboard_widget(config, widget_id, csrf_token)` | `POST /?tx_udashboard_content[action]=add&...` | Ajoute un bloc au tableau de bord avec jeton CSRF |
| `remove_dashboard_widget(config, widget_id, csrf_token)` | `POST /?tx_udashboard_content[action]=remove&...` | Retire un bloc du tableau de bord avec jeton CSRF |
| `reorder_dashboard(config, columns, moved_id, csrf_token)` | `POST /?tx_udashboard_content[action]=reorder&...` | Enregistre la disposition multi-colonnes du tableau de bord |
| `logout(config)` | `GET /?logintype=logout&tx_ul2fecas_pi1[cmd]=CASOFF` | Ferme la session CAS et invalide l'état d'auth local |

## Exemple d'intégration dans votre propre application Blood

```blood
let ent = hemo.ent.Config {
    base_url: "https://ent.example.edu"
}

// Exécutez en direct via TLS 1.3 natif Blood + CookieJar + CAS (`hemo.live.Http.Live`),
// ou remplacez par `hemo.core.Http.Mock(move table)` pour des tests déterministes hors-ligne.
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
        let news = hemo.ent.get_news(ent)?
        let created = hemo.ent.save_task(ent, hemo.ent.TodoTaskInput {
            name: "Rendre le compte-rendu de TP",
            color: "blue",
        })?
    }
}
```

## Commandes CLI (en direct et simulées)

```sh
# Découverte publique du portail et de son URL CAS (sans identifiant)
blood run hemo.cli.main -- ent probe --live --url https://ent.example.edu --lang fr

# En direct via Blood TLS 1.3 natif + SSO CAS dynamique
HEMO_ENT_URL="https://ent.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent dashboard --live --lang fr

HEMO_ENT_URL="https://ent.example.edu" HEMO_CAS_USER="..." HEMO_CAS_PASS="..." \
  blood run hemo.cli.main -- ent apps --live --lang fr

# Sur les fixtures hors-ligne
blood run hemo.cli.main -- ent dashboard --lang fr
blood run hemo.cli.main -- ent apps --lang fr
blood run hemo.cli.main -- ent news --lang fr
blood run hemo.cli.main -- ent courses --lang fr
blood run hemo.cli.main -- ent tasks --lang fr
blood run hemo.cli.main -- ent bookmarks --lang fr
blood run hemo.cli.main -- ent spaces --lang fr
blood run hemo.cli.main -- ent preferences --lang fr
```

## Tests

```sh
blood check
blood lint
blood test packages/hemo-ent
```
