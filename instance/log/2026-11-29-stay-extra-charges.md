# 2026-11-29 — Stays: extra charges for food, laundry and more (PR #278, live)
- Sonia: "we need a way to track food payments if they are not included in price." Sonia said go: "Yes, both" (29 Nov).
- Adds `stay_charges` (migration `20270117000000_stay_charges.sql`) and Extra charges in a stay's Deal and payment, with
  food presets from `stays.food.perDay` ($20 a day, $140 a week). Counted in Still to pay on the stay page, Contacts,
  the guest's page and the balance reminder; paid through ordinary payments. A food charge replaces the automatic food
  in a work-trader's "To be paid" (coordinator's decision).
- Policies checked on a throwaway local Postgres 17 with stub schema (no live data): admin adds and removes (logged),
  hospitality lead reads only, others and anon see nothing, bad kind / zero amount refused, a stay's delete cascades.
- Migration: dry run on Protopia's database in a rolled-back transaction (2 policies, RLS on, a test charge on the test
  stay logged "Charge added: food USD 140.00 (a week)", nothing kept), then applied and recorded in
  `supabase_migrations.schema_migrations` (20270117000000 stay_charges). `npm run migrations:check`: no clashes, nothing
  else pending.
- Merged as 347de954 and deployed with `protopia-deploy` (Cloudflare version 29cb8c24); live reports v4.155.0 at 347de954. The deploy carried all of main at that commit
  (#285 too).
- Not checked on screen: the live stay page needs an admin sign-in (Sonia to look). In core as regen-Tribe/myconet#199, released as v4.158.0 and live on Protopia (update PR #305); its files no longer drift. No secret.
