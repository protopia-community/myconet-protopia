# 2026-11-29 — Your account in the booking (PR open, after #293)
- Sonia's review of Who sees you: it's now **Your account**: Create account (email prefilled, choose a password) or
  Continue as a guest, why an account helps, what members see. Decision #140 (replaces #136's "no password in the
  booking"). Its own PR, on top of #293 (the email pass).
- The account is made with the request, email unconfirmed: nobody can sign in until the private link is opened
  (checked: the live project's public auth settings say `mailer_autoconfirm: false`). An existing account is left alone.
- Not tested end to end on live (no test request sent): screens checked locally with a made-up booker only.
- No migration, no new secret. Core exception: needs an upstream, drift stays red until then.
