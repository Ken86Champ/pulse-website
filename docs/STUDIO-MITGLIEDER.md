# Mitglieder über ein Studio

Kens Entscheid vom 20.12.2026: Das Mitglied zahlt CHF 29 pro Monat nach 7 Tagen Test, das Studio zahlt nichts. Ohne Karte kein Coach.

Ablauf: QR-Code des Studios → `/studio/<code>` (eigene Seite mit Name und Logo) → Karte bei Stripe → das Dashboard ordnet den Kauf dem Studio zu → der Test beginnt, sobald der Trainer das Coaching eingerichtet hat und das Mitglied verbunden ist.

- Direktkunden bleiben bei CHF 98 über `onboarding.html?flow=trial`. Beide Preise prüft der Code (`lib/pulse-trial.js`).
- Name, Logo und Kennung des Studios liefert das Dashboard (`/api/studio-seite`), nie der Browser.

## Einschalten (in dieser Reihenfolge)

1. Migrationen `20261127133559` und `20261220150000` in der Supabase-Datenbank der Website ausführen.
2. In Stripe einen Monatspreis von CHF 29 anlegen.
3. In Vercel setzen: `PULSE_STUDIO_PRICE_ID`, `PULSE_DASHBOARD_ORIGIN`, zuletzt `PULSE_STUDIO_ENABLED=true`. Der Gratis-Test (`PULSE_B2C_TRIAL_ENABLED`) muss laufen.
4. Im Dashboard `PULSE_STUDIO_MITGLIEDER=true` setzen.

Vorher offen: Bedingungen `pulse-studio-2026-12-20-v1` rechtlich prüfen lassen, Durchlauf mit Stripe-Testkarte, Apple- und Google-Regeln zu Abos von der Website.
