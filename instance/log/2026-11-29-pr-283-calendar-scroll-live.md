# 2026-11-29 — #283 live: Bookings' Calendar scrolls sideways (Claude, for Sonia)
- Sonia: "yes ship the scrolling calendar". Merged #283 into main (38322e78; main merged in first, the only conflict
  was this file's neighbour in `LOCAL-CHANGES.md`, both entries kept). Deployed with `protopia-deploy` from main
  (Worker version e5207b33); `/api/version` reports 38322e78. No migration, no secret.
- The Calendar shows three months from the chosen one at a fixed night width, scrolls sideways inside its box with
  room names pinned, and opens on today. CI: check, lint, notes pass; drift fails as on every Stays PR (core exception).
- Not yet seen signed in on the live page (checked on a test page with made-up names at desktop and 375px).
