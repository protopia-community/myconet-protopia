---
bump: minor
title: Pay with Wise opens with the amount filled in
public:
  - Stays (communities that turn it on): Pay with Wise opens the community's Wise page with the amount and your booking reference already filled in, for the deposit, the rest or the whole stay.
  - The team no longer has to make a Wise link for every stay; a link they paste still wins.
---
Sonia (1 Dec): "can we have it set for a specific receive amount based on the booking $ amount?" A new setting,
`stays.wise.payMe` (a Wisetag such as `yourname`, or a `https://wise.com/pay/me/…` or `/pay/business/…` link), and
`lib/wise-link.ts` builds each payment's link: `?amount=&currency=&description=`, the amount rounded to cents, the
stay's currency, and the reference (`PROTO-4821 Maya Rivers`, cut to Wise's 40 characters, code first). Wise documents
these for business links; for a personal Wisetag its payer page reads them too (read from Wise's page code, 1 Dec
2026): with an amount and a currency the account receives, the amount step is filled in and locked. Finish booking
(`book/FinishFlow.tsx`) uses an admin's pasted link first, then both pasted links for the whole stay, then the built
link, then the account details. The stay page's Approve and People's Approve panel say the links are made for you
when `payMe` is set; People's payment method reads Wise for an approved stay. `scripts/instance.mjs` checks the value.
No migration.
