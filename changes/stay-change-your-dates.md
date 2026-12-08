---
bump: minor
title: Guests ask to change their dates; the team approves with one tap
public:
  - On your stay's page, Change your dates: stay longer or leave earlier, from the time your stay is booked until you leave. The calendar shows what's available and roughly what it changes in the price; the team confirms.
  - The team sees the request at the top of the stay and in Today, with the new nights, the price difference and whether the bed is free, and answers with Approve, Change first or Decline. The guest gets an email either way.
---
Sonia, 8 Dec 2026: a guest on site couldn't change their leaving day ("It says I'm leaving tomorrow"); only an admin
could, with Change dates. Decided with Sonia: either end can change (on site only the leaving day), the asked nights
aren't held while the team decides, and Approve adds the price-list difference to the total (a tick, on by default).

- **Guest** (`m20-stays/book/AskDates.tsx`, `StayStatus.tsx`, `PrivateStay.tsx`): **Change your dates** under the stay's
  card on the private page (and so on Your stay / `/stay/me`), for the booker from Deposit paid to On site. The
  booking's calendar for their kind of place, without their own nights; on site the arrival is fixed. It shows the new
  nights, the price difference and, when their own bed is booked on some new nights, that another one like it is
  available. Sent, the page says what was asked, with **Withdraw it**. `/api/stays/link/[token]/dates` (POST, DELETE).
- **Price** (`lib/asked-dates.ts › priceChange`): the whole stay priced again with the new dates (`stayPrice`: months,
  weeks, nights, the long-stay discount, work-trade, VAT) minus as it is, never the extra nights alone.
- **Team** (`admin/StayPage.tsx › AskedDatesCard`, `/api/stays/admin/[id]/asked-dates`): a card first on the stay page
  (now, asked, their note, the price difference, a clash with another stay in the bed); **Approve** runs
  `stay_change_dates` and, ticked, puts the difference on the total (never below 0); **Change first** opens Change dates
  with their dates; **Decline** with an optional line to them. Emails: `toTeam.asksDates`, `toGuest.datesApproved`,
  `toGuest.datesDeclined`. Next action **Answer: <dates>**, due today (`admin/next-action.ts`); log kinds
  `dates_asked`, `dates_answered`.
- **Migration** `20270127000000_stay_asked_dates.sql`: `stays.asked_check_in`, `asked_check_out`, `asked_at`,
  `asked_note` (both days or neither); `stay_change_dates` clears them whenever the dates change. Proven on a local
  Postgres: `supabase/tests/stay-asked-dates-boundary.sql` (15 checks); `stay-dates-boundary.sql` and
  `stays-boundary.sql` still pass. Apply it before deploying.
