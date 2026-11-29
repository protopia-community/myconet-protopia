---
bump: patch
title: Your account in the booking, and the guest's emails and screens saying the same thing at each step
public:
  - Booking a stay now has a Your account step: create your account with your email and a password, or continue as a guest, with why an account helps and what members see.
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

**Your account** (decision #136; Sonia, 29 Nov: "it is not clear whether they actually join - if they do we need them
to set up a password"): Who sees you becomes **Your account**, with **Create account** (email from Your details and a
password) or **Continue as a guest**, why an account helps, and what members see (who members are, the preview, who
sees what, "Do not show my profile"). The request makes the account (`lib/account.ts › startAccount`) with the email
**not confirmed**: Supabase signs in no unconfirmed email (the project's `mailer_autoconfirm` is false), and the stay
isn't joined to it. Opening the private link confirms it (`finishChosenAccount`, only for the request the password
was chosen on; a password from another, never-opened request stops counting). An email with an account already is
left alone. The password is never kept in the answers saved for a reload. Emails and the done screen say it by the
choice ("Open your private link to confirm it's you: that starts your account" / "Keep this email: your private link
is how you come back"; signed in: "It's also in your Dashboard"), and the join email adds "If you didn't ask, ignore
this email: no account starts without the link". The private page's first card is **Sign in** with an account, and
closed for a guest. The private link's own Choose a password and the booking now share `finishAccount`.

Files: `m20-stays/lib/account.ts` (new), `lib/server.ts`, `lib/input.ts`, `lib/types.ts`, `book/BookFlow.tsx`,
`book/AccountBox.tsx`, `book/private-server.ts`, `book.css`, `app/api/stays/request/route.ts`,
`app/api/stays/link/[token]/account/route.ts`, `m20-stays/lib/messages.ts`, `book/StayStatus.tsx`, `book/FinishFlow.tsx`, `admin/next-action.ts`,
`app/api/stays/daily/route.ts`. No migration.
