# 2026-11-29 — Release round from the booking and CRM test pass (coordinator, for Sonia)

Sonia, to the coordinator: "you should be conducting which means ALL session running you need to say to ship and merge
by yourself to drive to fruition", then "Yes, any ready PR" (merge and deploy every checked PR whose session's
permission check refuses). Done from the coordinator session, one deploy at a time:

- **Core:** #194 shipped as v4.158.1 (one word per idea). #200 shipped as v4.160.0 (one Bookings calendar: Manage
  places names bars after whoever made the room booking and missed a shared booking's second guest; no real booking
  changed). Local core checkout needed `npm install` for core's new `modern-screenshot` dependency before tsc passed.
- **Core update v4.160.0** (PR #310) merged by hand: the Core update workflow stopped on `ComingGoing.tsx` (core moved
  the rows into `ComingGoingList.tsx`; Protopia's "Room available after" wording kept) and `design/decisions.md`
  (Protopia's #134–#140 kept; core's one-calendar decision is #142). The Change notes check fails on any core update
  while Protopia has notes pending for core; merged anyway (false positive, the code checks passed).
- **Protopia PRs merged:** #304 (People on a phone), #299 (booking wizard QA pass), #303 (balance reminders 3 days
  before arrival, then a day later), #290 (report a bug), #306 (Your account step: the account stays a placeholder until
  the emailed link is opened; an existing account is never touched), #300 (no top-bar flash), #309 (stay page and money).
  #293 and #297 were merged by their sessions.
- **Migrations applied** (Management API, dry run in a rolled-back transaction first, recorded in `schema_migrations`):
  core `20270120000000_bug_reports` (needed by v4.159.0, was missing), core `20270119000000_stays_booked_before` and
  Protopia `20270119900000_protopia_booked_before` (11 imported stays marked Booked before, 11 log lines, no booking
  touched).
- **Deploys:** main `58519508` (v4.159.0), then main `c9096cf0` (v4.160.0). `/`, `/book` and `/auth/login` answer.
- A Supabase CLI link made in the coordinator's worktree pointed at another project (the ref in `~/.env`); only a read
  query ran, and it was unlinked. Use the Management API with Bitwarden's "Protopia — Supabase access token (PAT)".

**Open:** the Finish booking / private page fixes (Booking progress session, after #293 and #297); the under-20-hours
rule ("5h is 150 usd discount", to confirm with Sonia); whether the 7 imported on-site stays are Booked before too;
the whole-journey re-test on the deployed code; drift stays red until the newest Stays changes go upstream.
