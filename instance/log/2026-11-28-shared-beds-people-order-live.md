# 2026-11-28 — Two stays can share a room; People ordered by what needs action (PRs #259, #260, live)
- Sonia: "Yes, ship all". Coordinator session; each PR had the newest main merged in, lint 0 errors, `npx tsc --noEmit`
  clean. Core drift red as on every Stays PR.
- #259: migration `20270114000000_stays_shared_beds` dry run on the live database (rolled back), applied and recorded in
  `schema_migrations`; merged 9c998739. Also changes the guest's Cancel route and the daily job's hold step.
- #260: People sorted by what needs action (Applied, then Fully paid, then Staying). LOCAL-CHANGES conflict with #259:
  both entries kept. Merged 0de20233.
- Deployed 0de20233 (Worker 4828c10f). Checked live as admin: People shows the new order, no console errors.
- Waiting on Sonia: link PROTO-4752's booking to PROTO-3535's room booking (they share Private Room 3).
- Still to ship: #256 (wizard, being finished), then #257 (agreements), and #258 (People badge, not yet approved).
