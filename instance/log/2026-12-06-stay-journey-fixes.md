# 2026-12-06 — Stay journey fixes: live as v4.168.4 (core PR #229), unused private links cleared, emails checked (Claude, for Sonia)

Sonia, through the parent session: "Yes, fix them", about the findings in `2026-12-06-stay-test-cleanup.md`.

**Core PR [regen-Tribe/myconet#229](https://github.com/regen-Tribe/myconet/pull/229)**, shipped as **v4.168.4** and live
(see `2026-12-06-core-v4-168-4.md`):
- `/stay/me` no longer makes a private link when a page loads it ahead of a click.
- A last-minute stay's hold, and so its "deposit by" date, ends on the arrival day at the latest.
- "We'll remind you 3 days before" only when arrival is more than 3 days away; closer, the arrival date.
- After paying the rest, the guest sees and gets "You're coming!" (new email `restPaid`), not "Almost booked!". "I paid"
  for the rest also works once the stay is Ready to arrive (before, the page offered it and the route refused).
- "I paid" on a test account's stay doesn't email the team.
- "Your place" shows the place's price; the Work-trade line shows what the hours take off; Total unchanged.
- Checked: lint, type check, icon check; a local run with the test stay PROTO-5656 (screenshots in the PR). PROTO-5656
  was put back exactly as it was afterwards (Cancelled, its payments and log as before, no link).
  **Not checked:** Approve for a last-minute stay in a running app (only the date maths), the new email in an inbox.

**Private links cleared (live database):** 250 never-opened links deleted. Rule: every opened link kept, and each
person's newest unopened one (an emailed link may be the one they have). Only for people with a real account who have
signed in (all 8 who had links), so the Your stay button still gets them in. Left: 35 links.

**The emails of 4 Dec:** stay emails go through Gmail's SMTP from `protopiaregenhood@gmail.com` (not Resend), and Gmail
accepted every one (the stay log has no failure). In Sonia's mailbox (the Gmail connector, which can't see Spam): of the
4 Dec guest emails only one balance reminder (PROTO-3910) is there; none of Confirmed, Almost booked or You're coming, and
nothing sent to the test account's `+guest1` address at all. The 28–29 Nov ones arrived. Likely Gmail's spam filter
(many near-identical emails in a short time). **Waits on Sonia:** look in Spam for "PROTO-5656" / "PROTO-3910", and in
protopiaregenhood's inbox for bounce messages.

**Waits on Sonia (money and legal rules, not chosen by Claude):**
- Rounding: a $177.50 deposit shows as $178 in emails (and $177.50 on the page and the Wise link). Round deposits to
  whole dollars, or show cents everywhere?
- The "Draft" badge on both agreements: remove it (mark them in force) before real guests sign, or keep it until Alban
  and a lawyer have read the stay agreement?

**Live:** Sonia: "Yes, ship it". `npm run ship -- 229` merged it (df849dc), tagged v4.168.4, merged update PR #357 and
deployed. Checked on the live portal: `/api/version` says v4.168.4; `/stay/me` with a prefetch header answers 204 (no
link), without one it still redirects.
