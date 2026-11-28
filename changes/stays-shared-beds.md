---
bump: patch
title: Two stays can share a room
public:
  - When two people share a room and one cancels or leaves early, the room stays booked for the other.
  - When a shared room moves in Bookings, each stay moves with it and keeps its own last day.
---
Follow-up to `stays-follow-beds` (Protopia, 28 Nov: two people on work exchange share a private room, one leaving
earlier). Several stays can point at one room booking; until now one of them moved to Not coming cancelled the room for
both, Departed early shortened it for both, and a change in Bookings reached only one stay. Migration
`20270114000000_stays_shared_beds.sql` adds `private.stay_let_bed_go()` (cancels the room only when no other open stay
has it, otherwise one fewer guest and a line in the log), makes `stays_follow_booking()` reach every open stay on the
room (a shared stay moves only the ends it had in common with the room), makes `stays_free_bed()` shorten the room only
to the last day another stay needs and say the real day ("now end on 22 Nov", not "today"), and has `stay_confirm` /
`stay_decline` hand the room back through the same rule. The guest's Cancel route no longer cancels the room itself,
and the daily job's ended hold keeps a room someone else shares. Proven on a local Postgres 17: `tiers-boundary.sql`
80/80 (8 new), `stays-boundary.sql` 118/118.
