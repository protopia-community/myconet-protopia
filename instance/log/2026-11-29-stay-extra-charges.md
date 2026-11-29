# 2026-11-29 — Stays: extra charges for food, laundry and more (PR open, not merged, migration not applied)
- Sonia: "we need a way to track food payments if they are not included in price."
- Adds `stay_charges` (migration `20270117000000_stay_charges.sql`, **not applied**) and Extra charges in a stay's Deal
  and payment, with food presets from `stays.food.perDay` ($20 a day, $140 a week). Counted in Still to pay on the
  stay page, Contacts, the guest's page and the balance reminder; paid through ordinary payments.
- Policies checked on a throwaway local Postgres 17 with stub schema (no live data): admin adds and removes (logged),
  hospitality lead reads only, others and anon see nothing, bad kind / zero amount refused, a stay's delete cascades.
- Before it reaches Protopia: apply the migration (core number, hour 00), then deploy. Until then nothing changes.
- Screenshots on branch `pr-shots/stay-extra-charges`. No secret. Not merged, not deployed.
