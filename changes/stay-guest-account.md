---
bump: patch
title: A guest who booked a stay signs up without typing their name and email again
public:
  - If you opened your stay's private link, the portal's Sign up and Sign in already have your name and email, and Sign up makes your account straight away (no email to wait for).
  - Someone who set their password another way no longer sees "Choose a password" on their stay.
---
Sonia's whole-journey test (30 Nov): booked as a guest, approved, agreed, then went to the portal's Sign up
(`/join?step=signup`) to start an account: name and email were empty, and because the email was already known
the portal sent a set-password email. After that the account was confirmed but still marked a placeholder, so
the stay page kept asking for a password and the stay never logged "made their account".

- `m20-stays/lib/known-guest.ts` (new): the private stay page remembers the person on this device (name, email,
  the link's token; localStorage `stays-guest`). `/join` Sign up fills in name and email from it, and with that
  email sets the password through the stay's own account route (`/api/stays/link/[token]/account`, the same as
  the stay page's Choose a password; 8 characters) and signs in, then carries on at the photo screen. Any other
  answer than a too-short password falls back to the usual sign-up. Sign in fills in the email.
- `m20-stays/book/private-server.ts`: opening the stay link finishes an account that was confirmed and signed
  in another way but still says placeholder (`finishAccount`: placeholder off, stays_promote, Who sees you,
  the booking's photo, the log line).
- Files: `web/src/modules/m20-stays/lib/known-guest.ts`, `web/src/modules/m20-stays/book/{PrivateStay.tsx,private-server.ts}`,
  `web/src/modules/m05-join/JoinNow.tsx`, `web/src/app/auth/login/page.tsx`. No migration.
