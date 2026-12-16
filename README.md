# Spending Ledger

A private, phone-first money ledger in baht. Each person signs in and sees only their own accounts, monthly pages, balances today, month-end projections, card statements and limits.

- **Hosting:** Netlify, static files, no build step (`netlify.toml`).
- **Sign-in and data:** Supabase. One row per person in `public.ledgers` (`doc` = the ledger, `settings` = the chosen look). Row level security limits each person to their own row (`supabase/schema.sql`).
- **Config:** `config.js` holds the Supabase project URL and the *publishable* key. Never put the secret / service_role key in this repo.
- **Themes:** Luxury Daylight (default), Luxury Dark, Neon Nightlife. All styles live in the `<style>` block of `index.html`, driven by `:root[data-theme="…"]` variables.

## Files
- `index.html` — the whole app (styles, markup, ledger logic).
- `supa.js` — sign-in screen logic and the storage adapter for Supabase.
- `config.js` — public Supabase settings.
- `cards/` — card pictures, `icons/` — home-screen icons, `manifest.webmanifest` — install as an app.

## Editing visuals
Change colours and component styles in the `<style>` block. Do not change the calculation functions (`parseAmt`, `calcAll`, `parseDate`, `asOf`, `viewBal`) or the storage format without care: they hold real financial data.

## Accounts
Each person's accounts are stored in their ledger as `doc.accounts`, e.g.
`[{ "key": "k", "short": "Kasikorn", "name": "Kasikorn", "type": "Debit account", "img": "k" }, { "key": "u", "short": "UOB", "name": "UOB PRIVI Miles", "type": "Credit", "limit": 145000, "img": "u" }]`.
A `limit` makes it a credit card. `doc.monthly` lists rows added to every new month, e.g. `[6, "Salary"]` or `[6, "Bills", "k", "35000"]`.
