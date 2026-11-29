# 2026-11-28 — Booking wizard: desktop size on a desktop; the nicest places first (PR #252, live)
- Sonia: "this should be desktop size on desktop and mobile maintained as the most likely way people will be looking at
  it" and "also show the nicest accommodations first"; then "Yes, go live". Decision #118. Behind `"stays"`; no migration.
- From 1024px the wizard uses up to 1320px: four places per row on step 1, question left and answers right on the others,
  two months in the calendar. Under 1024px nothing changes. Places ordered whole places → private rooms → dorm beds, by
  tag, then price (highest first).
- Already up to date with main; lint 0 errors, `npx tsc --noEmit` clean. Merged as d6d4e8bd, deployed (Worker edc1fad1).
- Checked live, signed out: `/book` at 1440 (four per row, Glass house first) and 375 (unchanged, nicest first), no
  console errors.
