---
bump: patch
title: "Stays: Cancelling… while it cancels, credit on a cancelled stay, the whole stay paid by Wise"
public:
  - "Yes, cancel" on a stay's page says "Cancelling…" and can't be tapped twice.
  - A cancelled stay that was paid says what was paid and, from the stay agreement, what becomes of it (credit for a later stay, or forfeited).
  - Paying the whole stay offers the deposit's and the balance's Wise links, then "I paid".
  - Finish booking says VAT once for the stay's table and on "You paid".
---
The last re-test items after v4.162.0 (29 Nov).
- "Yes, cancel" (and "Keep my stay") disabled with "Cancelling…" until the cancelled page is in (`book/PrivateStay.tsx`,
  `book/StayStatus.tsx`).
- A cancelled stay with checked payments: "You paid $X (incl. VAT)" and the stay agreement's own lines on cancelling and
  credit, read from the second brain (`book/StayStatus.tsx`). No account card on a cancelled stay.
- One way to the account: with the account card on the page, no second Sign in or Join the portal under it.
- Whole stay with both Wise links set: two links in order (deposit, the rest) and "I paid" (`book/FinishFlow.tsx`).
- VAT: Your stay's help line says "all amounts incl. 13% VAT" once; "You paid $X (incl. 13% VAT)".
