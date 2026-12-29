<p><a href="README.md">English</a> | <strong>Français</strong></p>

# `hemo-crous`

Client **100 % Blood** piloté par effets algébriques pour l'**API CROUS Mobile v2** (`webservices-v2.crous-mobile.fr`), couvrant chaque endpoint et chaque champ renvoyé par le service :

- Les 26 flux régionaux CROUS (`feeds.json`)
- Le catalogue complet des restaurants universitaires / cafétérias / brasseries avec **l'ensemble des 20 champs API** (coordonnées GPS, secteur, type, bitmask d'ouverture 7 jours brut et décodé, état de fermeture, accessibilité PMR, Wi-Fi, descriptions, accès transports, horaires, contact téléphone/e-mail, lien Crous&Go, photo, moyens de paiement et menus JSON embarqués)
- Les menus quotidiens XML structurés (`menu2014.xml`) gérant à la fois les listes `<plat><nom>` et les avis de fermeture/information en CDATA direct
- Les actualités régionales CROUS (`actu.xml`) avec contenu HTML brut et texte nettoyé

`hemo-crous` déclare `caps: []`, dépend **uniquement** de `hemo-core` et ne nécessite **aucune authentification** (flux publics).

## Endpoints et opérations

| Opération | Endpoint CROUS Mobile v2 | Retour |
|---|---|---|
| `list_regions(config)` | `GET /feed/feeds.json` | `Vec<Region>` (triées alphabétiquement, `slug` extrait) |
| `list_restaurants(config, region_slug)` | `GET /feed/<slug>/externe/crous-<slug>.min.json` | `Vec<Restaurant>` (tous les 20 champs + menus embarqués) |
| `get_restaurant(config, region_slug, id)` | `GET /feed/<slug>/externe/crous-<slug>.min.json` | Un `Restaurant` par identifiant numérique |
| `list_menus(config, region_slug, restaurant_id?)` | `GET /feed/<slug>/externe/menu2014.xml` | `Vec<DailyMenu>` triés chronologiquement (Matin → Midi → Soir) |
| `list_news(config, region_slug)` | `GET /feed/<slug>/externe/actu.xml` | `Vec<NewsArticle>` (HTML + texte brut nettoyé) |

## Exemple d'intégration en Blood pur

```blood
let cfg = hemo.crous.Config {}
let fetch_cfg = http.ClientFetchConfig.default().with_allow_http(true)

provide {
    http.DnsLookup,
    http.ClientFetch(fetch_cfg),
    http.Client.Decompress(16_777_216),
    hemo.live.Http.Live,
    hemo.live.Clock.Live,
    hemo.core.Cache.Memory(),
    hemo.live.Retry.Live(hemo.core.RetryPolicy {}),
    hemo.core.Logger.Memory(),
    hemo.core.I18n.Catalog(.Fr),
} {
    let regions = hemo.crous.list_regions(cfg)?
    let restaurants = hemo.crous.list_restaurants(cfg, "lille")?
    let menus = hemo.crous.list_menus(cfg, "lille", .Some(811))?
    let news = hemo.crous.list_news(cfg, "lille")?
}
```

## Utilisation CLI (en direct et simulé)

```sh
# En direct — sans aucun identifiant ! Marche avec `--region <slug>` ou `-u <université>`
hemo crous regions --live --json --lang fr
hemo crous restaurants --live -u lille --json --lang fr
hemo crous restaurants --live --region aix.marseille --json --lang fr
hemo crous restaurant --live -u lille --restaurant 811 --json --lang fr
hemo crous menus --live -u lille --restaurant 811 --json --lang fr
hemo crous menus --live -u lille --json --lang fr
hemo crous news --live -u lille --json --lang fr

# Sur les fixtures synthétiques hors-ligne (fixtures/crous/)
hemo crous regions --json --lang fr
hemo crous restaurants --json --lang fr
hemo crous restaurant --restaurant 811 --json --lang fr
hemo crous menus --restaurant 811 --json --lang fr
hemo crous news --json --lang fr
```

Contrat JSON : [`schema/crous.schema.json`](../../schema/crous.schema.json) (`npx quicktype -s schema schema/crous.schema.json -o crous.ts`).
