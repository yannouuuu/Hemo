<p><a href="README.md">English</a> | <strong>Français</strong></p>

# `hemo-izly`

Client **100 % Blood** piloté par effets algébriques pour le **protocole de paiement étudiant Izly (CROUS)** (SOAP `Logon`, REST `IsSessionValid`, `GetContactDetails`, `GetHomePageOperations`, `LogonLight` et génération hors-ligne des codes OTP HMAC-SHA1).

`hemo-izly` déclare `caps: []` et dépend **uniquement** de `hemo-core` — aucun couplage avec `hemo-scodoc`, `hemo-moodle` ou `hemo-ent`. Le même code tourne en direct en TLS 1.3 natif (`hemo-live`) et hors-ligne sur des mocks déterministes (`hemo-core`).

## Endpoints et capacités

| Opération | Endpoint Izly sous-jacent | Retour |
|---|---|---|
| `login(config, identifier, password)` | `POST soap.izly.fr/Service.asmx` (`Service/Logon`) | `LoginChallenge` (`salt`, `uid` ; déclenche le lien d'activation e-mail/SMS) |
| `extract_activation_url(url)` | `GET https://...` (`Location: izly://...`) | URI résolue `izly://<id>/<code>` |
| `tokenize(config, activation_url)` | `POST soap.izly.fr/Service.asmx` (`Service/Logon` + `actCode`) | `TokenizeResult` (`Identification`, `Profile`, solde initial `balance_eur`) |
| `fetch_balance(config, ident)` | `POST rest.izly.fr/.../IsSessionValid` | `Balance` (`amount_eur`, `cash_amount_eur`, `currency`) |
| `fetch_tariff(config, ident)` | `POST rest.izly.fr/.../GetContactDetails` | `Tariff` (`tariff_number`, `society_code`, `is_scholarship`, `meal_price_eur`) |
| `fetch_operations(config, ident, group, limit)` | `GET rest.izly.fr/.../GetHomePageOperations` | `Vec<Transaction>` pour `Payments` (`0`), `TopUps` (`1`) ou `Transfers` (`2`) |
| `fetch_all_operations(config, ident, limit)` | Les 3 groupes fusionnés du plus récent au plus ancien | `Vec<Transaction>` |
| `fetch_summary(config, ident, limit)` | Solde + historique fusionné + tarif CROUS | `AccountSummary` |
| `refresh_session(config, ident, password)` | `POST rest.izly.fr/.../LogonLight` (`passOTP`) | `Identification` mise à jour (nouveaux jetons, `session_id`, `counter + 1`) |
| `generate_payment_otp(seed, counter)` | Calcul pur hors-ligne HMAC-SHA1 + Base64url | `PaymentOtp` (`otp_code`, `counter`, `next_counter`, `ttl_seconds: 30`) |

## Exemple d'intégration en Blood pur

```blood
let cfg = hemo.izly.Config {}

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
    // 1. Première connexion + activation
    let _ = hemo.izly.login(cfg, identifier, pin)?
    let activated = hemo.izly.tokenize(cfg, activation_url)?

    // 2. Récupérer solde, tarif CROUS et historique complet
    let summary = hemo.izly.fetch_summary(cfg, activated.identification, 100)?

    // 3. Générer un QR OTP de paiement hors-ligne (sans réseau)
    let qr = hemo.izly.generate_payment_otp(activated.identification.seed, 0)?
}
```

## Utilisation CLI (en direct et simulé)

```sh
# Sur les fixtures synthétiques hors-ligne
hemo izly summary --json --lang fr
hemo izly balance --json --lang fr
hemo izly tariff --json --lang fr
hemo izly operations --json --lang fr
hemo izly otp --json --lang fr
hemo izly login --json --lang fr
hemo izly tokenize --json --lang fr
hemo izly refresh --json --lang fr

# En direct étape 1 : envoyer le lien d'activation
HEMO_IZLY_IDENTIFIER="etudiant@example.edu" HEMO_IZLY_PASSWORD="123456" \
  hemo izly login --live --json --lang fr

# En direct étape 2 : activer avec le lien https:// ou izly://
HEMO_IZLY_ACTIVATION_URL="https://..." \
  hemo izly tokenize --live --json --lang fr

# En direct : solde, tarif CROUS, historique
HEMO_IZLY_ACCESS_TOKEN="..." HEMO_IZLY_SESSION_ID="..." HEMO_IZLY_IDENTIFIER="..." \
  hemo izly summary --live --json --lang fr

# Génération hors-ligne du code QR OTP de paiement
HEMO_IZLY_SEED="..." HEMO_IZLY_COUNTER="0" \
  hemo izly otp --live --json --lang fr

# Rafraîchissement de session via LogonLight (incrémente counter)
HEMO_IZLY_ACCESS_TOKEN="..." HEMO_IZLY_SESSION_ID="..." HEMO_IZLY_IDENTIFIER="..." \
HEMO_IZLY_SEED="..." HEMO_IZLY_COUNTER="0" HEMO_IZLY_PASSWORD="123456" \
  hemo izly refresh --live --json --lang fr
```

Contrat JSON : [`schema/izly.schema.json`](../../schema/izly.schema.json) (`npx quicktype -s schema schema/izly.schema.json -o izly.ts`).
