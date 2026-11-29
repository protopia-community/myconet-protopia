# 2026-11-28 — Booking: each glass house its own card (PR #254, live)
- Sonia: "glass houses should show up as separate rooms"; then "Yes, go live". Behind `"stays"`; no migration.
- Whole places (any place with the `cabin` tag) get one card each, with their own calendar; private rooms and dorm beds
  stay grouped. Check and send and the team email name the exact house ("in Glass house 2").
- Already up to date with main (v4.153.0 core update in); lint 0 errors, `npx tsc --noEmit` clean. Merged as af317d0b,
  deployed (Worker 72bfae40).
- Data: Glass house 1 had no tags; added `cabin` in Bookings › Manage places › Inventory › Edit (as admin, via the form;
  the Management API answered 502 at that moment and its update did not apply). Both glass houses now have `cabin`.
- Checked live: `/book` shows Glass house 1, Glass house 2, Bamboo house, Private Room, then the dorms; no console errors.
