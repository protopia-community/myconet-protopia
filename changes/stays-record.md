---
bump: minor
title: Stays, the record behind every stay (switched off)
public: Nothing changes yet. Behind the scenes, the portal can now keep a record for every stay, ready for booking without an account.
---
Sonia, 28 Nov ("ok, build it"; "Coming to Protopia", step 3). A new optional module, M20 Stays
(`web/src/modules/m20-stays/`), off unless a community sets `"stays": { "requests": true }` (`lib/config.ts`,
`NEXT_PUBLIC_STAY_REQUESTS` from `web/scripts/instance.mjs`). This release adds only the record and its rules; the
screens come in the next ones.

- **Migration `20270104000000_stays.sql`:** `stays` (dates, the room wanted or the waiting list, hours and skills,
  answers, source, stage, deal, hold, agreements), `stay_people` (everyone coming, children with ages, the private
  link's first sent and opened times), `stay_contacts` (phone, arrival), `stay_emergency`, `stay_staff` (next step), `stay_payments`,
  `stay_events` (the log), `stay_links`, `stay_request_log`, `stay_settings` (general managers, reference prefix), a private
  `stay-payments` bucket. Functions for admins only: `stay_confirm` (books the room and holds it), `stay_decline`,
  `stay_payment_check`; `stays_profile_by_email` for the server only.
- **Rules in the database:** a person reads their own stays; admins everything; the hospitality lead reads all but
  emergency contacts, writes notes and the next step, and moves a stay between New, Talking and Call booked; only
  admins confirm, decline, set the total or check a payment. Proven on a local Postgres:
  `supabase/tests/run.sh stays-boundary.sql` (90 checks). The harness (`supabase/tests/`) runs every core migration
  on a plain Postgres 17, with Supabase's auth, storage, pg_cron and pg_net stubbed.
- **Retention:** phone, arrival and emergency contact 12 months after a stay ends; a declined request after 6
  (`purge_after`, `private.stays_forget()`, not scheduled yet).
- **Placeholder profiles** made by the server once an email is proven (`lib/server.ts`).
