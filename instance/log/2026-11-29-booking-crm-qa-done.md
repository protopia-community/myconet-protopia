# 2026-11-29 — Booking flow and CRM test pass: done, live as v4.163.0 (coordinator, for Sonia)

Follows `2026-11-29-booking-crm-qa-pass.md` and `2026-11-29-conductor-release-round.md`.

**Final re-test** (local copy of the live code on the live database, no email, phone 375 and desktop 1280): the whole
journey passed end to end — request → Approve → Copy their private link → "Your account is ready" on the first opening
→ Finish booking with signature → I paid → "Almost booked" at once → Checked → "You're coming!" ("before you arrive",
VAT said) → Members only after the deposit (Sonia: "After the deposit") → cancel releases the bed. Work-trade private
room adds up ("$554 less $390 for your hours (a dorm bed) = $164" + food). CRM: Booked before shows "Money in Alban's
sheet", side panel matches the stay page, counts agree (11 on site in People, Members and the dashboard).

**Merged and deployed after the release round:** #311 (Finish booking fixes), #312 and #325 (People panel money, one
estimate for every stay), #314 (VAT, work-trade room price), #316 (wizard leftovers; decision #145), #317 (account step:
no memoized reads in the service client, Members after the deposit), #319 (stay money 2: under 20 h $150 off a month
per full 5 h a week, decision #146; 7 on-site imports Booked before, 18 in all), #320 and #323 (prep for core), #321
(stay page at 1024, grouped phone numbers), #324 (honest email results), #326 (cancel feedback, VAT once per block).
**Core:** #203 (v4.161.1), #204 (v4.161.2), #202 (v4.161.3), round 3 #205 (v4.162.0), round 4 #206 (v4.163.0); the
Protopia updates #313, #315, #318, #322, #327 (several merged by hand: Protopia's newer side kept).
**Migrations applied** (dry run first, recorded): core `20270121000000_stays_booked_before_on_site`, Protopia
`20270121900000_protopia_booked_before_on_site`.
**Checked on live:** `/api/version` v4.163.0 (77a7fd19); `/book` and `/auth/login` 200; resized place thumbnails via
`/_next/image` (256px, 19 KB); Turnstile in the light theme; the generated env carries the hours discount;
`STAYS_SMTP_PASSWORD` is set on the Worker (local tests had no sender on purpose).
**Gotcha:** `ship.mjs --community` deploys without the Bitwarden Cloudflare token and failed once ("Failed to fetch auth
token"); deploy with `~/.local/bin/protopia-deploy` instead.

**Clean-up:** every QA stay, signature, payment record, placeholder and QA account from the passes is deleted, and so
is the QA admin `qa-admin@example.com` (its password removed from the coordinator's local env).

**Round 5 done:** core #207 shipped as v4.163.1 (#324, #325, #326), Protopia update #329 merged cleanly (prep #328),
live as v4.163.1 (11531b67). Drift now lists only #286's files (MenuV4, menu-server, DashboardV4, globals.css,
instance.mjs, stays config, decisions, its change note): Protopia only, by Sonia's choice.

**Decided 1 Dec (Sonia, "Keep member"):** a guest who paid the deposit stays a member after cancelling (decision #147; already how the code behaves, no change).

**Open:**
- Sonia: merge `protopia-community/protopia-second-brain#1` (stay agreement v0.3, balance "before you arrive").
- Alban: extra days beyond a week (daily rate vs weekly cap).
- `rpc/profile_details` 404 on admin pages (no migration defines it yet; the code falls back).
