# 2026-11-29 — Work-trade under 20 hours and on-site imports Booked before: live (#319, v4.161.3)

Who: the coordinator merged, migrated and deployed; Claude (stay money session) writes this, for Sonia.

- **Live**: #319 merged as 35b9c9c2 and deployed (the live portal reports v4.161.3). Both migrations applied and recorded:
  core `20270121000000_stays_booked_before_on_site.sql`, Protopia `20270121900000_protopia_booked_before_on_site.sql`.
  18 stays are now Booked before (the 11 future ones from #309, plus 7 that were on site at the import). PROTO-3535
  keeps its own work-exchange deal.
- The generated env carries `stays.food` `{ everyHours: 5, offPerMonth: 150 }`, so the work-trade discount under 20
  hours (USD 150 off a month per full 5 hours a week, decision #146) is in the build.
- **Not in that merge**: the last three re-test items (the stay page at 1024 wide, grouped phone numbers, "Own job or
  projects") were pushed to the branch after the merge commit was made (at 997b744b). They are in their own PR,
  `claude/stay-page-1024`, not live yet.
- Core: round 3 (regen-Tribe/myconet#205) started without #319; its session was asked to include it if it can.
- Still open for others: the stay agreement in the second brain still says "10% off for 5 hours a week" (the
  Agreements session was told); Key Facts is Alban's.
