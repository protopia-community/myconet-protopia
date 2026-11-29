# 2026-11-28 — Member tiers: the import checked, stays follow their beds (PR, not merged, not applied, not deployed)
- **Departures (read-only check of the live database):** Sonia said two people left on Wednesday 25 Nov and one on
  Thursday 26 Nov. All three already show as Departed: their room bookings were shortened in the 25–26 Nov corrections
  (17:13 UTC) before the import ran, so the stays came in as Departed with check-out 25, 25 and 26 Nov. No stay shows
  on site that should be Departed. Stay codes are in the PR and the session report; names stay in the database.
- **Today (28 Nov, Costa Rica):** 8 stays Staying, of which one is a test account (left out by `presence`); with the
  team's word (1 lives on site with no booking) the tiers would count 8 people on site. 8 Departed, 11 Fully paid
  (coming), plus the two test stays PROTO-5656 and PROTO-3910.
- **Stay vs room booking, tested** on the live database in rolled-back transactions as an admin, test accounts only
  (PROTO-5656, PROTO-3716, a TEST booking); nothing was kept (checked after). Before the fix, with tiers on: a stay from
  the portal ignored its bed being moved or cancelled; a stay moved to Cancelled kept its bed; an on-site stay from
  Bookings became Cancelled when its bed was cancelled. With tiers off (as live today) nothing follows at all.
- **Fix:** core migration `20270112000000_stays_follow_beds.sql` + the menu's name pill shows the tier. Dry-run on the
  live database (rolled back): the portal stay follows its bed's new dates and gets a "no bed" warning when the bed is
  cancelled; the on-site test stay becomes Departed today. Local Postgres 17: tiers 72/72, stays 118/118.
- **To go live:** apply `20270112000000` (dry run first, then record it in `schema_migrations`), merge, deploy. Then,
  before switching tiers on, rerun `private.stays_from_bookings(false)`: beds confirmed in Bookings since the import
  have no stay while tiers are off.
- No secrets. Nothing applied, deployed or switched.
