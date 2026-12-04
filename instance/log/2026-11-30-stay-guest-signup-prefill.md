# 2026-11-30 — A stay guest's Sign up fills in name and email (PR open, not live)

Who: Claude, for Sonia. Sonia's whole-journey test account (a test stay booked as a guest, approved, agreements
signed, not paid) went to the portal's Sign up to start an account: name and email were empty. The database showed
why it got worse after: the email was known, so Sign up sent a set-password email; the account was then confirmed
but still a placeholder, so the stay page kept saying "Choose a password" and the stay has no "made their account" line.

- Fix in a PR (core exception, `instance/LOCAL-CHANGES.md`; note `changes/stay-guest-account.md`): Sign up and Sign
  in fill in from the stay link opened on this device, Sign up makes the account from the stay, and opening the stay
  link finishes an account left as a placeholder. Checked locally: Sign up and Sign in fill in; a stale link falls back.
- Not tested end to end on live (needs a fresh guest stay). Sonia's test account settles itself the next time its
  stay link is opened once this is live. No data changed by hand. No migration, no new secret.
