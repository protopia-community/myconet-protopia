---
bump: minor
title: Stay emails look like the portal, with a summary of the stay
public:
  - Every stay email has the same clear layout: the place's photo, your dates, nights, who's coming, the reference and the estimate, one button and what happens next.
  - Subjects say the place, the dates and the reference, like "Your request for Glass house 1, 14–31 Dec · PROTO-4752".
  - You get an email when you say you paid ("Almost booked") and when you cancel a stay.
  - The team's stay emails put the facts first, with one action (Open the stay, Check payment) and a WhatsApp or call link.
---
Sonia, 28 Nov, after the guest's "We got your request" email in Gmail (two plain lines, a button, a grey footer):
"let's improve the formatting of the emails". Only with `"stays"` on; no migration, no new secret.
- **One email-safe layout** (`m20-stays/lib/email-layout.ts`): tables and inline styles, 600px at most, the logo
  header, a short headline, at most three lines, a summary card, one bulletproof button (Outlook too), "What happens
  next", a footer saying how to reach the team and why they got it. Dark version for mail apps that ask; plain-text
  part for every email. "Protopia Portal", never MyCoNet.
- **The summary card** (`lib/email-facts.ts`, read once per email by `sendStayMessage`, two queries; never fails): the
  place as the guest chose it and its photo, dates, nights, who's coming, the reference, the estimate (or the team's
  total), where the stay stands in the guest's words. The team's card: who (children with age), when, where, hours,
  skills, how they found us, estimate, phone, reference; WhatsApp link, or Call · Text when `answers.no_whatsapp`.
- **The team's emails, made to act fast** (Sonia: "both for members and admins"): the facts card right under the
  headline, what happened first ("Says they paid: $500", "Wise received", "Hold: ran out"), one action (Open the
  stay, Check payment, See the change) and the WhatsApp or call link. The morning summary is a card of counts
  (Applied, Payments to check, Ready to arrive, …).
- **Subjects** carry the place, the dates ("14–31 Dec") and the reference. Whole dollars; a hold's end date in the
  community's time zone (it read the UTC day before).
- **Two new guest emails**: "Almost booked: we're checking your payment" after "I paid", and "Your stay is cancelled"
  when the booker cancels on their private link (the team was told before; the guest wasn't).
- The message builders keep their signatures (they now return a function of the stay's facts), so the routes only
  change for the two new emails; the Wise reader's team email moves into `messages.ts` (`toTeam.wiseReceived`).
- Preview with a made-up guest: `instance/scripts/stay-emails-preview.ts`; screenshots of all 20 emails at 800px and
  390px (and two in dark mode) in `design/screenshots/stay-emails-2026-11-28/`.
