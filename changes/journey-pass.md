---
bump: patch
title: The guest's emails and screens say the same thing at each step
public:
  - Stay emails and the stay's pages now agree: open your private link to choose a password, write your full name in the payment's reference, and we message you two days before you arrive.
---
Sonia, 29 Nov: "make sure all is cohesive in the user journey and email make sense". A read of every stay email
(rendered with a made-up guest) against the wizard, the private page and Finish booking.
- **The first emails say why to open the private link**, in the same words as the done screen (#289): "Open your
  private link and choose a password: that's your <community> Portal account, where your stay and your profile live."
  (request received, waiting list).
- **The footer offers a way back that exists.** Before the team has written, there's no WhatsApp number to write to:
  "Questions? Just reply to this email: it reaches the team." After, "Reply to this email, or to our WhatsApp messages"
  (or "call or text us back" for someone without WhatsApp).
- **Arrival:** "48 hours before you arrive we'll ask a few last details" was promised by the email and Finish booking,
  and nothing did it. Now both say "Two days before you arrive, we'll message you on WhatsApp about your arrival time"
  (call or text without WhatsApp), and the team's next action on an Arriving stay is **Ask about their arrival**.
- **The payment reference is your full name everywhere** (decision #130): the balance email and the private page's
  yellow line no longer say "use the reference PROTO-…".
- Team emails: "The room hold ran out for Maya Rivers + 1" (was "Maya Rivers + 1's room hold…"); the morning summary
  says "1 payment to check", "1 next step due".
Files: `m20-stays/lib/messages.ts`, `book/StayStatus.tsx`, `book/FinishFlow.tsx`, `admin/next-action.ts`,
`app/api/stays/daily/route.ts`. No migration.
