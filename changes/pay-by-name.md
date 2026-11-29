---
bump: patch
title: Pay for your stay with your name in the reference
public:
  - Paying for a stay, you write your full name in the payment's reference; the stay's code is no longer needed to find your payment.
---
Sonia, 29 Nov: "we have maybe 20 people a month… let's make it accessible". A guest remembers their name; the PROTO-4821
code had to be copied, and a payment without it waited for an admin to match it by hand.
- Finish booking's payment step says "In the payment's reference, write your full name"; Copy gives the code and the
  name (`PROTO-4821 Maya Rivers`, the code first so a bank that cuts the reference short keeps it). The balance email
  says the same.
- The payments reader (`lib/incoming.ts`) matches by the code first; without one, by a stay that can still receive
  money (Confirmed, Deposit paid, Ready to arrive, Staying) with a guest whose first and last name are in the reference
  (accents and case ignored), or else in the sender's name. Several stays fit: the amount (deposit, whole stay or the
  rest) decides. Still unclear: it waits for an admin, as before. The team's email says "matched by the guest's name",
  and the stay's log "(matched by name, no reference)". Nothing is marked Checked by itself.
`m20-stays/{lib/incoming.ts,lib/messages.ts,book/FinishFlow.tsx}`. Only with `"stays": { "requests": true }`; no migration. Decision #130.
