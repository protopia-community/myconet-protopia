# 2026-11-28 — Booking on a desktop: photos keep their shape (16:10), more margin (PR #263, live)
- Sonia (to the wizard session): "we dont want them horizontal in dimensions … we can maintain more margin"; then
  "Yes, go live" (coordinator). Decision #121. CSS only (`m20-stays/book.css`, from 1024px); no migration.
- Newest main merged in; lint 0 errors, tsc clean. Merged 4736b226, deployed (Worker df2d7872).
- Checked live, signed out: `/book` at 1280×720 (16:10 photos, 1080px wide, both rows fit) and 375 (unchanged); no
  console errors.
