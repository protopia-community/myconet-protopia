---
bump: patch
title: A stay and its bed stay in step
public:
  - When the team cancels or moves a room booking, the stay follows; a stay from the booking link that loses its bed says so in its log.
  - A stay moved to Cancelled lets its bed go, and Departed before the last night ends the stay and its bed today.
  - With member tiers on, the name at the foot of the menu shows where you are (Explorer, Guest, On site, Extended community) instead of Joining member or Member.
---
Member tiers, workstream 5.B (28 Nov): "the stay is the truth; the room booking is its bed". Tested on the live
database in rolled-back transactions with test accounts, the rule had four gaps: a stay from the portal ignored its
bed being cancelled or moved in Bookings; a stay moved to Cancelled by hand kept its bed; a guest who had arrived, on a
stay brought in from Bookings, became Cancelled (no longer "has stayed") when the bed was cancelled; and with tiers off
nothing followed. Migration `20270112000000_stays_follow_beds.sql` replaces `private.stays_follow_booking()` (follows
for any linked stay, tiers on or off; creates stays only with tiers on; reacts only to what the update changed on the
bed) and adds `stays_left_early` and `stays_free_bed` on `stays`. The guest's Cancel and the daily job's ended hold now
update the stay before the bed (`app/api/stays/…`). The menu's name pill reads the tier (`app/layout.tsx`,
`core/lib/menu-server.ts`, `core/components/shell/MenuV4.tsx`) for explorers, joining members and members; leads and
admins keep their role. Proven on a local Postgres 17: `tiers-boundary.sql` 72/72 (10 new), `stays-boundary.sql`
118/118.
