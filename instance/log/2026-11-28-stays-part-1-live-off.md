# 2026-11-28 — Stays part 1 live, switched off: the record behind every stay (step 3)

- **What:** Protopia PR #227 merged on its checked head 7c10813b (merge 405e43d3) and deployed (Worker version
  fa6c4a96, `/api/version` sha 2335ee37). No screens yet; `"stays": { "requests": false }`.
- **Migrations on the live database** (dry run first, rolled back: 10 tables, all with row-level security, 17 policies,
  the private `stay-payments` bucket, prefix PROTO; 34 profiles and 32 bookings untouched), then applied and recorded:
  `20270104000000_stays` (core) and `20270104900000_protopia_stays` (prefix PROTO). The hospitality lead is read from
  the circle with the `hosting` duty (step 2).
- **Also:** `web/next-env.d.ts` back to core's version (2335ee37). Step 1 had committed the local-dev one by accident,
  so the build rewrote it and the deploy check refused the next deploy as "uncommitted changes".
- **Checked:** `/`, `/amenities`, `/join`, `/auth/login`, `/auth/signup`, `/members`, `/home`, `/admin/bookings`
  answer as before.
- **For Sonia's review:** who is the general manager (until one is added to `stay_settings.general_managers`, only
  admins read emergency contacts); children are on the stay with their age, no profile; companions get a placeholder
  when the booker opens their link; the deposit rule ($500 or 50%) is in config.
