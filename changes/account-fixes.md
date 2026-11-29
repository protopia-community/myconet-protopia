---
bump: patch
title: Your account fixes on the stay page
public:
  - After Create account in the booking, the first opening of your stay link says "Your account is ready", not "Choose a password".
  - With an account, the stay page offers Sign in, not Join the portal.
  - A guest who makes an account while booking appears in Members once their deposit is checked.
  - "Send it again" and "Get a new link" say so when we didn't send one because you asked several times already.
---
The coordinator's re-test of #306 (Your account step), 29 Nov. **First opening:** the private page read the person,
the stay and the account, wrote the account, then read them again, and Next.js answered the second identical GETs
from the first ones (request memoization), so the page showed "Choose a password" and a placeholder until a reload.
The service client (`core/lib/supabase/service.ts`) now never memoizes (its own `AbortController` signal and
`no-store`), so any read after its own write sees the write. Only one opening counts as the first (an atomic update of
`link_opened_at` in `openByToken`), so two at once (a browser loading the page ahead, an email scanner) no longer log
it twice or invite companions twice; a later opening waits a few seconds for the first to finish the account
(`chosenAccountSettled`), or finishes it if it failed. The log says "Joined to the account they chose with this
request", not "stayed before". **Admin's Account:** it said "Placeholder profile" because it read `approved` (the Members
switch); it now reads the account itself (a confirmed email that isn't a placeholder: `admin-server.ts ›
withAccounts`). **In Members after the deposit** (Sonia, 29 Nov: a guest who makes an account while booking can sign in
at once, but appears in Members only after the deposit is checked): the Checked route sets `approved = true` for
everyone on the stay whose account is their own (`showInMembers`; `stays_make_members` changes the role only), and
an account made after the deposit is in is shown at once. The booking says "where you appear once your deposit is in".
**Almost booked and other waiting states:** with an account, Sign in instead of Join the portal. **Send it again:**
`/api/stays/lost-link` answers `limited: true` when the limits stopped it (that says nothing about the email), and
the done screen and Get a new link say nothing was sent. No migration.
