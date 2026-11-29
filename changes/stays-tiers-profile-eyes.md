---
bump: minor
title: Stays, member tiers and who sees each part of a profile (communities that turn them on)
public:
  - Nothing changes unless your community turns these on.
  - Stays (a new module, M20): book a stay from a public link with no account, place first and then the dates, and follow it on a private page; the team runs every request in Admin › People (a CRM with one next action per person) and every bed in Admin › Bookings (a calendar by bed); Finish booking takes the agreements, the deposit and "I paid"; emails for the guest and the team.
  - Member tiers: who is on site now, extended community, guest or explorer, read from stays and room bookings and corrected by the team.
  - Each person chooses who sees each part of their profile, with an eye on every Edit profile tab.
  - Stay with us, Join the portal and Your stay show as buttons on the Welcome, the Dashboard and the menu once Stays is on.
---
From the Protopia community repo (protopia-community/myconet-protopia), where these were built behind switches as
core exceptions between 26 and 29 Nov 2026 (Sonia; Protopia first). Sent together so the Core drift check is green
again and core releases stop conflicting with Protopia. Every part is **off by default**:

- **Stays (M20, `web/src/modules/m20-stays/`, README is the spec):** on only with `"stays": { "requests": true }` in
  `instance/config.jsonc`; otherwise its pages answer 404 and nothing in the menu mentions it. Public booking link
  (`/book`, Cloudflare Turnstile), a private link per request (`/stay/<token>`, inside the portal's menu when signed in), Admin › **People** (applications to
  review, contacts as a grid with a side panel, Pipeline, Payments, Log, Months, Roles) and Admin › **Bookings**
  (Calendar by bed, Arriving & leaving, Work-trade, Manage places), the stay page in sections, Finish booking
  (agreements read from the second brain with a saved copy, deposit, "I paid", "You're coming!"), work-trade pricing
  (`stays.food`) and a Work-trade list (Here now · Coming · Asking, hours set in the list), payments found by the
  guest's full name in the reference as well as by the stay's code, a Calendar that scrolls sideways over three
  months, shared rooms, a stay and its bed kept in step, team emails (to one shared inbox with
  `stays.teamEmail`), a morning job (`POST /api/stays/daily`, `STAYS_DAILY_SECRET`) and an optional Wise payments
  reader (`payments-reader/`, `STAYS_PAYMENTS_SECRET`). New settings: `stays.requests`, `meetLink`, `deposit`,
  `holdDays`, `wise.details`, `agreements`, `turnstileSiteKey`, `email`, `teamEmail`, `food`, `sheetName`
  (`instance.example/config.jsonc`). Secrets: `TURNSTILE_SECRET_KEY`, `STAYS_SMTP_PASSWORD`, `STAYS_DAILY_SECRET`,
  `STAYS_PAYMENTS_SECRET`. The reference prefix lives in the database (`stay_settings.ref_prefix`, default `STAY`).
- **Member tiers:** `"tiers": true` and `community_settings.member_tiers = true` (`core/lib/tiers.ts`,
  `core/components/tiers/`). A room confirmed in Bookings makes a stay only with tiers on.
- **Profile visibility:** `"sectionVisibility": true` and `community_settings.section_visibility = true`
  (`core/lib/public-profile.ts`, `m01-network/SectionEye.tsx`).
- With Stays on, `/admin/users` and `/admin/permissions` open People › Roles; Admin is Bookings, then People.

**Migrations (13, core numbers):** `20270104000000_stays` to `20270116000000_stays_agreement_copies`, plus
`20270108000000_member_tiers` and `20270111000000_profile_visibility`. They add tables, functions, two storage
buckets (`stay-payments`, `stay-photos`) and two `community_settings` columns that default to false; nothing runs for a community that never
switches them on. Database boundary tests in `supabase/tests/` (`run.sh`).
