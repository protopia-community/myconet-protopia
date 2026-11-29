# 2026-11-28 — Booking wizard round 3 and the agreements in Finish booking (PRs #256, #257, live)
- Sonia: "Yes, when ready" (#256) and "Yes, ship all" (#257 after #256). Coordinator session.
- #256 (wizard): step 1 scrolls, three a row, fits the screen, "Private rooms" / "Female dorm bed"; free nights in More
  about it; desk and private-bathroom marks; centred desktop steps; circle tiles and "Did you do work exchange or
  volunteering before?"; country picker with flags and "I don't have WhatsApp" (carried to the stay page, team email,
  People); step 7 bigger, both answers required (old stays unaffected); Request sent page in the summary-card look with
  "Explore the portal" / "Go back to the portal"; Your stay shows where the stay is. Up to date with main; lint 0
  errors, tsc and icon-check clean. Merged bd871490.
- #257 (agreements): Finish booking shows the whole Community Agreements v0.5 and the filled-in stay agreement v0.2,
  read live from the community second brain (`stays.agreements.note` / `.stayNote`), one "I agree", both versions kept.
  The agreements session had merged #256 in (6e6f4e73); merged 019ff865. Lint 0 errors, tsc clean on main.
- Deployed 019ff865 (Worker cb779b45). Data: `private-bathroom` added to Glass house 1, Glass house 2, Bamboo house
  (SQL, idempotent); `desk` left empty until Sonia or Alban say which rooms have one.
- Checked live, signed out: `/book` at 1440 (three a row, fits) and 375, bathroom marks on the three houses, no console
  errors. Finish booking not yet tried on a real stay (needs a confirmed test stay).
- Still to ship, each waiting on Sonia: #261 (photo, migration `20270114000100_stay_photos`), #262 (emails), #258
  (People count).
