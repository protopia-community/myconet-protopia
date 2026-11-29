# 2026-11-29 — Booking flow and CRM test pass, data cleanup (coordinator, for Sonia)

Sonia's goal: "polish and test the whole booking flow and crm extensively both mobile and desktop and admin view of
the applications and database crm organization".

**How:** a local copy of the portal (main 7b158a98) on the live database, with no email sending (each message is
written into the stay's log) and Cloudflare's always-pass Turnstile test keys, so the public `/book` link works locally.
A test admin account `qa-admin@example.com` (presence = test, so it's left out of every list and count) was made for
the admin views; its password lives only in the git-ignored `web/.env.local` of the coordinator's worktree.
Three passes: the whole booking journey on a phone (375) and a desktop (1280); the admin CRM (People, side panel, stay
page, Bookings) at both sizes; a read-only review of the CRM data.

**Data fixed (Sonia's answers, by hand, each written in that stay's log):**
- A real guest's profile was marked as a test account, which hid their on-site stay (PROTO-3716): mark removed with
  `set_presence` (logged in `presence_log`).
- Test stay PROTO-5656 cancelled; its Dec 14–21 bed and calendar booking released.
- PROTO-3910 (cancelled test): its $447 test deposit removed, so money totals are right.
- PROTO-1154 (a test request): already gone when checked.
- The three QA stays from this pass (PROTO-6677, PROTO-3638, PROTO-5655), their cancelled calendar rows and the QA
  guest's placeholder account: deleted.

**Main findings** (full reports went to the sessions below):
- P1: on a phone the People grid's two sticky columns fill the screen, so nothing else can be seen; the old Manage places
  calendar disagrees with Bookings about who is in which room; after "I paid", "Back to your stay" shows the old screen
  (asks to pay again) until a reload; the team has no way to hand over a guest's private link without email.
- Data: 11 imported stays say Fully paid with no money recorded (29 of 31 booked stays have no money in the portal);
  the daily job (`/api/stays/daily`) has never run (no Ready to arrive, holds never expire, no reminders); no real guest
  has a phone number in the CRM; hours recorded for only 4 stays.
- Money: 13% VAT added without saying so; the agreement's "10% off for 5 hours a week" vs nothing under 20 h in the code.
  Sonia decided: "5h is 150 usd discount" (read as $150 a month, $1 a night per weekly hour; to confirm). Extra days
  beyond a week (daily rate vs weekly cap): waiting on Alban.
- Many P2/P3 words and layout items (wizard, private page, People, calendar, "Protopia on MyCoNet" in the menu/footer).
- `rpc/profile_details` answers 404 on every page (no migration defines it); the fallback works.

**Where the fixes went (each a PR with screenshots, merged only on Sonia's yes in that session):**
- Booking wizard → the Hidden survey session (PR #289). Private page and Finish booking → the Booking progress session
  (PR #294). Agreement text → the Agreements session.
- New sessions proposed to Sonia: stay page and money (with the Booked before status and the under-20-hours rule),
  People on a phone with the side panel and review card, one Bookings calendar, the daily job every morning.

**Open:** delete `qa-admin@example.com` after the re-test; re-test the whole journey once the fixes are live.
