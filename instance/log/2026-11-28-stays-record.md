# 2026-11-28 — Stays, part 1: the record behind every stay (PR #227, not merged, not deployed)
- Sonia, 28 Nov: "ok, build it". "Coming to Protopia" step 3, built for Protopia first as a **core exception** behind
  `"stays": { "requests": false }` (off). New module M20 Stays: `stays`, `stay_people`, `stay_contacts`, `stay_emergency`,
  `stay_staff`, `stay_payments`, `stay_events`, `stay_settings`, a private `stay-payments` bucket; admins-only
  `stay_confirm`, `stay_decline`, `stay_payment_check`.
- **Migrations, not applied anywhere live:** core `20270104000000_stays.sql`, Protopia
  `20270104900000_protopia_stays.sql` (references `PROTO-1234`; the hospitality lead comes from the `hosting` duty). Apply both before
  the switch goes on; `npm run migrations:check` is clean.
- Database rules proven on a throwaway local Postgres 17 (127.0.0.1, made-up people): 90 checks pass
  (`supabase/tests/run.sh stays-boundary.sql`; 90 after merging steps 1 and 2). No live data read or written.
- Open, for Sonia: who is the general manager (reads emergency contacts; until set, only admins); children have no
  profile; a companion's placeholder is made when the booker opens their link.
- Next: part 2 (Admin › Stays), part 3 (the stay request), part 4 (Finish booking), each its own PR on top of this one.
