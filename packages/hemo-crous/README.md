<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# `hemo-crous`

Effect-driven **100% pure Blood** client for the **French CROUS Mobile v2 API** (`webservices-v2.crous-mobile.fr`), covering every endpoint and field exposed by the service:

- All 26 CROUS regional feeds (`feeds.json`)
- Full restaurant / cafeteria / brasserie catalogs with **all 20 API fields** (coordinates, area, type, raw + parsed 7-day opening schedule bitmask, closure flag, accessibility, Wi-Fi, descriptions, transit access, operational hours, contact phone/email, Crous&Go URL, photo, payment methods, and embedded inline JSON menus)
- Structured daily XML menus (`menu2014.xml`) including both `<plat><nom>` dish lists and direct CDATA closure/info notices
- Regional CROUS news articles (`actu.xml`) with both raw HTML and stripped plain text

`hemo-crous` declares `caps: []`, depends **only** on `hemo-core`, and requires **no authentication** (public endpoints).

## Endpoints & Operations

| Operation | CROUS Mobile v2 Endpoint | Returns |
|---|---|---|
| `list_regions(config)` | `GET /feed/feeds.json` | `Vec<Region>` (sorted alphabetically, extracted `slug`) |
| `list_restaurants(config, region_slug)` | `GET /feed/<slug>/externe/crous-<slug>.min.json` | `Vec<Restaurant>` (all 20 fields + inline menus) |
| `get_restaurant(config, region_slug, id)` | `GET /feed/<slug>/externe/crous-<slug>.min.json` | Single `Restaurant` by numeric ID |
| `list_menus(config, region_slug, restaurant_id?)` | `GET /feed/<slug>/externe/menu2014.xml` | `Vec<DailyMenu>` sorted chronologically (meals ordered Morning → Lunch → Dinner) |
| `list_news(config, region_slug)` | `GET /feed/<slug>/externe/actu.xml` | `Vec<NewsArticle>` (HTML + clean plain text) |

## Library Usage Example (Pure Blood)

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
    hemo.core.I18n.Catalog(.En),
} {
    let regions = hemo.crous.list_regions(cfg)?
    let restaurants = hemo.crous.list_restaurants(cfg, "lille")?
    let menus = hemo.crous.list_menus(cfg, "lille", .Some(811))?
    let news = hemo.crous.list_news(cfg, "lille")?
}
```

## CLI Usage (Live & Mock)

```sh
# Live — zero credentials required! Works with `--region <slug>` or `-u <university>`
hemo crous regions --live --json
hemo crous restaurants --live -u lille --json
hemo crous restaurants --live --region aix.marseille --json
hemo crous restaurant --live -u lille --restaurant 811 --json
hemo crous menus --live -u lille --restaurant 811 --json
hemo crous menus --live -u lille --json
hemo crous news --live -u lille --json

# Offline mock fixtures (fixtures/crous/)
hemo crous regions --json
hemo crous restaurants --json
hemo crous restaurant --restaurant 811 --json
hemo crous menus --restaurant 811 --json
hemo crous news --json
```

JSON contract: [`schema/crous.schema.json`](../../schema/crous.schema.json) (`npx quicktype -s schema schema/crous.schema.json -o crous.ts`).
