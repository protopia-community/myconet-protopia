# 2026-12-06 — Stay journey test: daily-job results, cleanup (Claude, for Sonia)

Sonia, through the parent session: "Yes, finish it". Follows `2026-12-04-stay-go-live-settings.md` (the end-to-end test
of 4 Dec with PROTO-5656 and PROTO-3910).

**The daily job did what it should** (stay log, cron at 12:00 UTC):
- PROTO-5656 (fully paid, arriving 6 Dec): moved to **Ready to arrive** on 4 Dec.
- PROTO-3910 (deposit paid, arriving 7 Dec): the guest got the **balance reminder** on 4 Dec ("The rest of your stay,
  $178, is due by 7 Dec") and again on 5 Dec, then moved to Ready to arrive on 5 Dec. By design: the job moves a stay
  with its deposit paid two days before arrival, even if the rest is unpaid. No team email for the test stay.

**Cleaned (live database, each step tried first in a transaction that was rolled back):**
- Both test stays set to **Cancelled** (`not_coming`, closed as cancelled, hold cleared), with a line in each stay's log.
- Female dorm beds 9 (PROTO-5656) and 8 (PROTO-3910) freed: their bookings cancelled with `private.stay_let_bed_go`.
- **All private links** of the two stays' people removed (the hand-made ones and those the portal made). Both stays are
  closed, so no link was needed.
- Test account **TEST Join Dec4** (`+join4dec`, Joining, hidden from Members) **deleted**. Checked first: nothing
  pointed at it but its login and its profile (every uuid column in `public` and `private`, and storage).
- Not removed: the account **TEST Guest One** (`+guest1`, made 28 Nov). It wasn't on the list and it holds PROTO-5656.

**Found while checking (not fixed):**
- **Private links pile up.** `GET /stay/me` makes a new link every time it's opened (`web/src/app/stay/me/route.ts`),
  and the menu (`MenuV4.tsx`) and `StayButtons.tsx` link to it with a Next.js `<Link>`, which loads it ahead of a
  click. 332 links in 8 days, 297 never used. A core fix: no prefetch on those links, or reuse a recent link.
- **Money in emails is rounded**: a $177.50 deposit reads $178 (`m20-stays/lib/messages.ts`, `whole()`).
- From the 4 Dec walk, waiting on **Sonia** to pick what to fix first:
  1. The guest emails (Confirmed, Almost booked, You're coming) were logged as sent but didn't show in Sonia's inbox on
     4 Dec. They did arrive on 28–29 Nov. Spam? Not checked in Gmail.
  2. For a last-minute stay the hold and the deposit date end after arrival (arrival 6 Dec, "held until 7 Dec").
  3. "We'll remind you 3 days before" shows when arrival is 2 days away.
  4. After paying the balance, the guest sees and gets "Almost booked!", though they're already "You're coming!"
     (`m20-stays/book/FinishFlow.tsx`, `lib/messages.ts` almostBooked).
  5. Half deposits can have cents ($177.50); rounding is a money rule for Sonia.
  6. "I paid" sends the team an email even for a test stay (the daily job leaves test stays out).
  7. Guests see a "Draft" badge on both agreements (front matter `status: draft`). Decide before real guests sign.
  8. The private page's "Your place: $320" is the total after work-trade, not the place's price.

No code, config, migration or secret changed.
