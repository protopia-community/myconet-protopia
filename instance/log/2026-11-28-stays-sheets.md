# 2026-11-28 — Stays matches Alban's sheets (PR #239, not merged, not deployed)
- Sonia: "let's try to match the files Alban is already using" (relayed by the planning session, with what his
  Protopia_CRM and Availability and Occupancy sheets hold).
- Contacts › **Sheet view** in his columns, export in his Contacts tab's order (CSV / Copy for Google Sheets);
  **Calendar** a month by bed with "?Name" requests and free-bed counts; **Months**, **Contributions**, **Log** tabs; a
  stay's **type** (worked out from nights and hours, or set). On top of #237 (the two-item Admin variant).
- **Migration pending** (core, not applied anywhere): `20270109000000_stays_guest_type.sql`, two columns on stay_staff.
  Member tiers has 20270108000000 (the bookings → stays import).
- Stand-in emails (`@unclaimed.protopia.invalid`, ghost profiles) count as no email: no Email action, nothing sent.
- Checked at 1280 and 375 px with made-up people (a local preview page, not committed); boundary test 116 pass.
- Then: **Name** added as the export's second column (to confirm with Alban). Tried in local dev with made-up stays:
  Download as CSV gives `stays-contacts-<date>.csv` (UTF-8 with BOM, quotes and commas escaped, people with no stay
  left out, no email left blank); Copy for Google Sheets gives the same rows tab-separated and says "Copied".
