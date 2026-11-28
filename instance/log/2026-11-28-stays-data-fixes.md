# 2026-11-28 — Stays: live data fixes (Sonia, by hand in the database)

Who: Sonia, through a Claude session (member tiers 5.B). Data only, no code, no migration.

- **PROTO-3535**: dates 9 Nov – 9 Dec (were 8 Nov – 7 Dec), Private Room 3 booked for 2 (the bed follows), full work
  exchange for the room at 25 h/week, food not included. A line in the stay's log.
- **PROTO-4752**: moved from New (14–31 Dec, Glass house 1) to Staying, 9–30 Nov, sharing Private Room 3 (the room's
  booking is on PROTO-3535, so this stay has no booking of its own), full work exchange at 25 h/week, food not included
  (3 weeks). A line in the stay's log.
- **PROTO-2818** already Departed (out 25 Nov); **PROTO-5562** stays as Staying (still here).
- **PROTO-5950**: left on 22 Nov (Sonia): Departed, check-out and bed end 22 Nov (were 1 Dec), a line in its log.
- Open: someone who arrived today for a few days has no account, booking or stay yet.
- Gaps found: no way to record food (or any charge beyond the stay's price): `stay_payments` only knows deposit,
  balance and full. Imported stays have no hours, so their type is guessed from the nights.
- Follow-up: PR #259 (two stays can share a room). Once live, link PROTO-4752 to PROTO-3535's room booking.
