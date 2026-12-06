# 2026-12-06 — The apprentice program in the booking form: live (Claude, for Sonia)

- **What:** someone booking a stay can read about the apprentice program and apply in three short questions, or go back
  to their booking with every answer kept (Sonia's option D, "not too loud"). Until the team adds dates, the private page
  and Your stay say "Application sent". The form never makes anyone an apprentice: the team sets Type to Apprentice.
- **Shipped:** core #233 (the stay journey's five steps) as v4.169.0, then core #234 (the apprentice application) as
  v4.170.0, via update PRs #363 and #364. Protopia's words (`instance/config.jsonc` › `stays.apprentice`) came in PR #360
  (dbe87b8e), deployed with `protopia-deploy`. No migration, no new secrets.
- **Merge conflicts fixed before shipping:** #233 clashed with core main's single-look cleanup (#231) and had taken
  decision number 153, which main already used. The stay journey is now decision **#154** everywhere it's mentioned.
- **Checked live (signed out, nothing sent):** `/api/version` says v4.170.0 at dbe87b8e. At 375 wide, `/book?apprentice=1` shows the program
  (summary, $500 a month, 6 months, 3–5 people, the 8 tracks). Back to my booking goes to the Place step, which shows
  "Here for the apprentice program?". Not checked live: sending an application (it would make a stay and email the team).
- **Open:** Alban should confirm "6 months" against the website's "3–6 months". The website's apply button could link
  to `/book?apprentice=1` (Alban's change on Wix). For an application the five-step bar shows "Confirmed" as the next step.
- **Drift check:** #360's drift check failed on two leftover notes already on main (`changes/role-manuals.md`,
  `changes/stays-work-trade-month-couples-apprentices.md`), not on this change.
