---
bump: minor
title: "Stays: Your account in the booking, one money breakdown, People on a phone, and the booking QA pass"
public:
  - "Stays (communities that turn it on): booking has a Your account step (an account with email and password, or continue as a guest); the first opening of the stay link says your account is ready, and the stay page offers Sign in."
  - "Stays: a stay's money is said once, in Deal and payment: a deal the team set beats the price list, the estimate says when VAT is included, stays booked before the portal show where their money is kept, and admins set or change a total without approving again."
  - "Stays: booking says VAT out loud, Change goes back to the summary, work-trade adds up for a private room, the step count stays steady, prices are never cut off and place photos load fast; after sending you see your reference and can ask for the email again."
  - "Stays: People works on a phone (cards, a side panel in the stay page's order, Approve and Decline there), test accounts are left out of every count, and the next action follows what the guest already did."
  - "Stays: emails and the stay's pages say the same thing at each step; Finish booking shows your answers with Change and says what happens to what you paid if you cancel."
  - "The top bar shows your name and photo straight away."
---
From the Protopia community repo (Protopia PRs #293, #299, #300, #306, #309, #311, #312, #314, #316, #317; 29 Nov
2026, Sonia), behind the same switches as v4.155.0, **off by default**. Protopia's #286 (the next step) stays a
Protopia exception and is not here.

- **Your account (#306, #317):** a step in the booking (`book/BookFlow.tsx`, `lib/account.ts`,
  `api/stays/link/[token]/account`); a guest's account joins Members only once their deposit is checked.
- **Money (#309, #312):** `lib/money.ts` is the one breakdown (stay page, People's side panel, grid); `lib/clash.ts`
  finds two requests for the same place and nights; `admin/estimate.ts`; admins change the money with
  `api/stays/admin/[id]/money`; **Copy their private link** (`api/stays/admin/[id]/link`). Migration
  `20270119000000_stays_booked_before.sql`: a `booked_before` flag on stays (left out of every money figure); used
  only by Stays.
- **Booking QA (#299, #314, #316):** VAT from `stays.vatPercent` on the place step and every total, Change back to the
  summary, a steady step count, small photo copies (`book/Thumb.tsx`), the done screen with the reference.
- **People (#311, #312):** phone layout, the side panel in the stay page's order, test accounts
  (`lib/test-accounts.ts`, `presence = 'test'`) out of every list and count.
- **Emails and screens (#293)** agree at each step; **the top bar (#300)** renders the signed-in name on the server
  (`AppShell`, `AppTopBar`), for everyone.
