<p><strong>English</strong> | <a href="README.fr.md">Français</a></p>

# `hemo-izly`

Effect-driven **100% pure Blood** client for the **Izly CROUS student payment protocol** (SOAP `Logon`, REST `IsSessionValid`, `GetContactDetails`, `GetHomePageOperations`, `LogonLight`, and offline HMAC-SHA1 HOTP payment codes).

`hemo-izly` declares `caps: []` and depends **only** on `hemo-core` — zero coupling to `hemo-scodoc`, `hemo-moodle`, or `hemo-ent`. The exact same code runs live over Blood's native TLS 1.3 (`hemo-live`) and offline against deterministic mock layers (`hemo-core`).

## Endpoints & Capabilities

| Operation | Underlying Izly Endpoint | Returns |
|---|---|---|
| `login(config, identifier, password)` | `POST soap.izly.fr/Service.asmx` (`Service/Logon`) | `LoginChallenge` (`salt`, `uid`; triggers activation email/SMS) |
| `extract_activation_url(url)` | `GET https://...` (`Location: izly://...`) | Resolved `izly://<id>/<code>` activation URI |
| `tokenize(config, activation_url)` | `POST soap.izly.fr/Service.asmx` (`Service/Logon` + `actCode`) | `TokenizeResult` (`Identification`, `Profile`, initial `balance_eur`) |
| `fetch_balance(config, ident)` | `POST rest.izly.fr/.../IsSessionValid` | `Balance` (`amount_eur`, `cash_amount_eur`, `currency`) |
| `fetch_tariff(config, ident)` | `POST rest.izly.fr/.../GetContactDetails` | `Tariff` (`tariff_number`, `society_code`, `is_scholarship`, `meal_price_eur`) |
| `fetch_operations(config, ident, group, limit)` | `GET rest.izly.fr/.../GetHomePageOperations` | `Vec<Transaction>` for `Payments` (`0`), `TopUps` (`1`), or `Transfers` (`2`) |
| `fetch_all_operations(config, ident, limit)` | All 3 operation groups merged newest-first | `Vec<Transaction>` |
| `fetch_summary(config, ident, limit)` | Balance + merged operations + best-effort tariff | `AccountSummary` |
| `refresh_session(config, ident, password)` | `POST rest.izly.fr/.../LogonLight` (`passOTP`) | Updated `Identification` (new tokens, `session_id`, `counter + 1`) |
| `generate_payment_otp(seed, counter)` | Pure offline HMAC-SHA1 + URL-safe Base64 | `PaymentOtp` (`otp_code`, `counter`, `next_counter`, `ttl_seconds: 30`) |

## Library Usage Example (Pure Blood)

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
    hemo.core.I18n.Catalog(.En),
} {
    // 1. First login + activation
    let _ = hemo.izly.login(cfg, identifier, pin)?
    let activated = hemo.izly.tokenize(cfg, activation_url)?

    // 2. Fetch balance, CROUS tariff, and full transaction history
    let summary = hemo.izly.fetch_summary(cfg, activated.identification, 100)?

    // 3. Generate offline QR payment OTP (no network required)
    let qr = hemo.izly.generate_payment_otp(activated.identification.seed, 0)?
}
```

## CLI Usage (Live & Mock)

```sh
# Offline mock fixtures
hemo izly summary --json
hemo izly balance --json
hemo izly tariff --json
hemo izly operations --json
hemo izly otp --json
hemo izly login --json
hemo izly tokenize --json
hemo izly refresh --json

# Live Step 1: trigger activation email/SMS
HEMO_IZLY_IDENTIFIER="student@example.edu" HEMO_IZLY_PASSWORD="123456" \
  hemo izly login --live --json

# Live Step 2: activate with https:// or izly:// link (save returned Identification!)
HEMO_IZLY_ACTIVATION_URL="https://..." \
  hemo izly tokenize --live --json

# Live balance / summary / operations / tariff
HEMO_IZLY_ACCESS_TOKEN="..." HEMO_IZLY_SESSION_ID="..." HEMO_IZLY_IDENTIFIER="..." \
  hemo izly summary --live --json

# Offline payment QR OTP generation from saved seed & counter
HEMO_IZLY_SEED="..." HEMO_IZLY_COUNTER="0" \
  hemo izly otp --live --json

# Refresh expired session via LogonLight (increments counter)
HEMO_IZLY_ACCESS_TOKEN="..." HEMO_IZLY_SESSION_ID="..." HEMO_IZLY_IDENTIFIER="..." \
HEMO_IZLY_SEED="..." HEMO_IZLY_COUNTER="0" HEMO_IZLY_PASSWORD="123456" \
  hemo izly refresh --live --json
```

JSON contract: [`schema/izly.schema.json`](../../schema/izly.schema.json) (`npx quicktype -s schema schema/izly.schema.json -o izly.ts`).
