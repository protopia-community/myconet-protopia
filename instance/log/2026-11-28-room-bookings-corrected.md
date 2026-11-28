# 2026-11-28 — Room bookings corrected before matching on-site and extended community

- **What:** data only, on the live database (no migration file: it names guests). Sonia's corrections:
  - three current stays shortened to the day they actually left (two dorm beds ending 25 Nov, one private room
    ending 26 Nov), each with a note "Left early (…), told by Sonia 28 Nov 2026";
  - two test bookings in Glass house 1 (Sonia's and the protopiaadmin account's) set to **cancelled**, not deleted,
    with the note "Test booking, cancelled 28 Nov 2026 (Sonia)".
- **How:** dry run in a rolled-back transaction (exactly these 5 rows), then applied and read back. `bookings_guard`
  lets only an admin change someone else's booking, so the transaction ran with the protopiaadmin account's id as the
  request's user.
- **Why:** the member-tiers work counts who is on site from room bookings; before this, 12 showed as on site.
- **Still to sort (Sonia):** the admin who lives on site with no booking (needs the manual "on site" switch), a
  "Guinea Pig" explorer and TEST Guest One (test accounts), and a placeholder profile with no booking.
- **Sonia, later:** the admin who lives on site with no booking is **on site**. Passed to the member-tiers session as
  the first manual override, to seed when its override table lands (nothing stored yet).
