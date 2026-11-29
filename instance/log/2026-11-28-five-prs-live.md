# 2026-11-28 — People and Bookings, stay page, wizard, stays follow beds, profile eyes (PRs #245, #248, #251, #250, #243, live)
- Sonia: "Yes, in that order". Coordinator session after the subscription switch; each PR had the newest main merged in
  first, `npm run lint` (0 errors) and `npx tsc --noEmit` clean. Core drift red as on every Stays PR (workstream E).
- #245 People and Bookings design pass → 45b784e1 · #248 stay page in sections, team email never to anyone on the stay,
  whole dollars → a4ef34f5 · #251 booking wizard (experience panel, country code + number, Who sees you, visual pass,
  decision #117) → 7e3cc9b5. Conflicts: LOCAL-CHANGES and decisions (all entries kept), `BookFlow.tsx` estimate line
  (the wizard's, which rounds). Deployed 7e3cc9b5 (Worker 88063114).
- #250 stays follow their beds: migration `20270112000000_stays_follow_beds` dry run (rolled back), applied and recorded
  in `schema_migrations`, merged a26f7a2a. #243 profile eyes: `20270111000000_profile_visibility` dry run, applied and
  recorded, merged 2bd9656a. Deployed 2bd9656a (Worker 8118945f).
- Switches unchanged: `tiers` false, `sectionVisibility` false (and `section_visibility` false in the database).
- Checked live: signed out, `/book` on a phone shows the new wizard (Step 1 of 8). Signed in as admin (Chrome): People
  (review strip, phase chips, grid, side panel), a stay page in sections (whole dollars, no React #418) and Bookings
  (filter row, room groups with free beds, Manage places) load with no console errors. Not tried: the presence override.
- Next: signed-in check; before switching tiers on run `private.stays_from_bookings(false)`; switch the eyes on
  (`section_visibility = true` + `"sectionVisibility": true`, deploy) when Sonia wants; test the whole stay journey.
