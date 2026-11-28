---
bump: patch
title: Finish booking reads well on a phone, and asks for WhatsApp like the booking form
public:
  - On a phone, the values in Finish booking are one column, each with its first sentence and More for the rest.
  - Check your answers in Finish booking has the same country-code picker with flags and "I don't have WhatsApp" box as the booking form.
---
The coordinator's 375px check of the live flow. Decision #123. Only with `"stays": { "requests": true }`; no migration.
- **How we live here**: under 480px wide the value cards are one column (were two of about 150px with the whole text).
  Each shows its title and first sentence; **More** after it (or a tap anywhere on the card) shows the rest, **Less**
  folds it. Wider screens keep two or three columns with the whole text. `ValueCards` in `m20-stays/book/AgreementText.tsx`,
  `m20-stays/agreements.css`.
- **Check your answers**: the WhatsApp box is `PhoneField` (the wizard's step 6: country code with flags, Costa Rica
  first, then the number) with the **I don't have WhatsApp. This is my phone number** box under it; ticked, the question
  says "Your phone number". The tick is saved as the stay's `answers.no_whatsapp`, as the wizard saves it, so the team
  calls or texts. `m20-stays/book/FinishFlow.tsx`, `app/api/stays/link/[token]/finish/route.ts`.
