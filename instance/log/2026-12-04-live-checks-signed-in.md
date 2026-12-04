# 2026-12-04 — Signed-in live checks of what shipped but was never looked at (handoff P6) (Claude, for Sonia)

Checked on the live portal at **v4.166.0** (8a7ee677), 07:00–07:30 UTC. Sonia signed in as admin in her Chrome;
signed-out and joining checks ran in a separate browser. Phone width means a 375 px frame. The pass/fail page with
screenshots went to Sonia privately (it shows members, so it isn't in the repo).

**Pass**
- **People** (#304/#325) on a phone: Cards by default, the Grid pins Name and Status, the review card's main button
  opens the side panel at Approve and Decline, and no "Sign in" flash in the header on reload.
- **Bookings**: filter row, rooms grouped, a bar opens the side panel, Manage places.
- **Stay page** (#321) at 1024, 1280 and 375: no sideways scroll, grouped phone numbers, "Own job or projects", the
  Log's Add stays in its card.
- **Payment step** (#282, Pay with Wise from v4.165.0) on PROTO-5656's private link: reference "PROTO-5656 <name>",
  the Wise link carries the amount. Not paid.
- **Agreements admin tabs** (core #203): all six tabs with counts; the selected tab is readable.
- **Joining** (#331, v4.166.0) with a new test account: Who sees you (Shared by default) → Confirm and join → You're in.
- **#330**: Sign up and Sign in fill in from a stay link opened on the device (not submitted). Opening PROTO-2286's
  link finished its account ("made their Protopia Portal account"; the stay page says "Has an account").
- **WhatsApp hello** (v4.163.2) on PROTO-3910 while it was Applied.
- **Signature** (#297): the Signed row shows on PROTO-5656 (signed by the stay-go-live test) and PROTO-2286.
- **Meetings** (v4.154.0): a pasted test transcript became a meeting; the sweep skipped it as not a community meeting
  (no tasks, note or email); the meeting was then deleted from the database.
- **Next step** (`nextStepMine`, v4.164.0): the same card on the Dashboard and in the menu.

**Not checked:** People's side panel following a checked payment: no test stay had a payment waiting to be checked.

**Fixed:** core PR regen-Tribe/myconet#216, shipped as **v4.166.1** with Sonia's yes (`2026-12-04-core-v4-166-1.md`) and checked live signed in: People's side panel Log in the community's time zone
(it used the browser's), and phone Cards group phone numbers.

**Noted, not changed:** the payment step leaves a large empty gap before Back / Pay with Wise on a phone. Closing the
side panel with a mouse opens the user menu (it opens on hover; a tap doesn't), so not a bug.

**Data left:** test account "TEST Join Dec4" (Joining, hidden from Members); one "Private link copied" line each on
PROTO-2286 and PROTO-5656; the agent's "skip_meeting" line for the deleted test meeting. No stage, money or signature
changed on any stay.
