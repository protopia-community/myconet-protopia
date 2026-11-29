---
bump: minor
title: Your account in the booking
public:
  - Booking a stay now has a Your account step: create your account with your email and a password, or continue as a guest, with why an account helps and what members see.
---
**Your account** (decision #140; Sonia, 29 Nov: "it is not clear whether they actually join - if they do we need them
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

Files: `m20-stays/lib/account.ts` (new), `lib/server.ts`, `lib/input.ts`, `lib/types.ts`, `lib/messages.ts`,
`book/BookFlow.tsx`, `book/AccountBox.tsx`, `book/StayStatus.tsx`, `book/private-server.ts`, `book.css`,
`app/api/stays/request/route.ts`, `app/api/stays/link/[token]/account/route.ts`. No migration.
