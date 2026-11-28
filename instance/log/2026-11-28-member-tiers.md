# 2026-11-28 — Member tiers: on site, extended community, who sees whom (PR, not merged, not applied, not deployed)
- Sonia, 28 Nov: "we need a way to know who is booked for a stay already and who is not … on-site members … extended
  community … for people that are not part of the portal or not staying, only the amount of people on site and the
  amount of members". Then, answering the design: guests become on site members, private except the name; Explorer
  instead of Visitor; people on site see a hidden person's photo too. Design note in the planning session's shared
  notes (2026-11-28-member-tiers-design.md); decision #114.
- **Four tiers**, read from stays and room bookings each time: Explorer · Guest · On site · Extended community.
  Visitors, explorers and guests see two numbers (people on site now, members) on Welcome, Members and the Dashboard;
  the extended community and people on site see **On site now** first (hidden people by name; photo for people on
  site), then everyone who shows themselves with an On site pill. The Dashboard says "You're on site until 12 Jan" or
  "You're in the extended community".
- **Room bookings into Stays** (agreed with the Stays session): `private.stays_from_bookings(false)` is the dry run;
  the instance migration runs it for real once. Today's bookings → Staying, ended → Departed, ahead → Fully paid (keys on_site, left, fully_paid) ("Booked
  before Stays; money handled outside"), only confirmed ones; the booking's note goes into the stay's log (a shared
  room's second person is named there, for the team to add); ghost profiles get no email on the stay; nobody's role
  changes. From then on a room confirmed straight in Bookings gets its stay (a deferred trigger; it skips stays an
  admin confirms).
- **The team's word over the bookings** (Sonia, 28 Nov: "match the current members to whether they are on site or moved
  to extended community"): `public.presence` says on site (someone who lives here with no booking), away (a booking not
  yet corrected) or test account (left out of every number), with a note and dates; admins and the hospitality lead set
  it with `set_presence()`, each change logged in `presence_log`. Showing and setting it in People › Contacts is the Stays
  session's (asked). **Go-live seeds:** the on-site admin with no booking → on site, note "Lives on site (team), Sonia
  28 Nov 2026"; the two test accounts → test. The planning session has the names; they're not in the repo.
- Migrations: core `20270108000000_member_tiers.sql`, Protopia `20270108900000_protopia_member_tiers.sql` (sets
  `time_zone` America/Costa_Rica, keeps `member_tiers` off, runs the import). **To go live:** apply the core one, run
  the dry run and read its counts, apply Protopia's, then `member_tiers = true` and `"tiers": true`, deploy.
- Proven on a local Postgres 17 with made-up people: `supabase/tests/tiers-boundary.sql` 62/62, `stays-boundary.sql`
  still 107/107. Screenshots at 375 px with made-up people from a local preview page (not committed; local dev reads the
  live database): `design/screenshots/member-tiers-2026-11-28/`.
- Not done here: the database rule that stops visitors reading profile rows, and per-section visibility on Edit profile
  and the profile page (the "profile-visibility" session); the "Stayed at" line's function (`stayed_months`) is ready
  for that session's profile page. Admin › Stays › Contacts has no tier column yet (its stage says On site).
- No secrets. Nothing merged, applied, deployed or switched.

## Live (planning session)

- PR #241 merged (76075009) after the planning session merged main into it (decision renumbered #114; Dashboard
  and join-now.css combined with #242's buttons; lint 0 errors, tsc). Deployed (Worker 8378c787), `"tiers": false`.
- Live database: `20270108000000_member_tiers` and `20270108900000_protopia_member_tiers` dry-run then applied and
  recorded. The import (`private.stays_from_bookings(true)`) made **27 stays** from confirmed room bookings:
  8 on site today, 8 left, 11 coming (fully paid), none pending, after the 25–26 Nov corrections.
- `public.presence` seeded as postgres: 1 on site (the team member who lives on site with no booking) and 2 test
  accounts, each copied into `presence_log`.
- Tiers stay off (`community_settings.member_tiers = false`, `"tiers": false`) until Sonia has tried them.
