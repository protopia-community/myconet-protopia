# 2026-11-29 — #279 live: People grid with hours and food (coordinator, for Sonia)

- Sonia: "Yes, ship #279". Merged onto a ship branch from main with no conflicts, pushed to main (7c761f09), GitHub
  marked it merged. Lint 0 errors, `tsc` clean. Deployed via `protopia-deploy` (Worker version 478d2ba3);
  `/api/version` reports 7c761f09. No migration, no secret.
- What: Sonia's review of the live People grid (from the "Volunteer hours and database UI review" session): Hours a
  week and Food columns, every field in the side panel, one word per idea (LEXICON). Its totals come from #280's
  `stayPrice`: the stay page's Bed and food and Approve's suggested total, and People's To be paid before a total is
  set ("food" or "difference + food"). Decision #129 (#127 is used by another open branch).
- Live check as admin: People › Contacts loads with the Hours a week column ("not asked" on the imported stays, which
  have no hours).
- Ready, not shipped: #281 (Work-trade tab lists who's here and coming with their hours). Draft: #278 (extra charges,
  migration not applied).
