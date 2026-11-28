# 2026-11-28 — Stays, part 3: the stay request (PR on top of parts 1 and 2, not merged, not deployed)
- "Coming to Protopia" step 4. `/book`: the public booking link (no account) and Plan a stay (signed in), one
  question per phone screen, #181's calendar and estimates; `/stay/<token>`: the private request page (opening it
  confirms the email, joins the booker to their profile, sends the companions' invites; change or cancel until an
  admin answers); `/stay/lost`. Emails per the proposal; with no sender set up they're logged on the stay instead.
- Every screen checked at 375 × 667 with made-up rooms and people on a local preview page (not committed); the
  routes were not run against a database (the tables aren't on the live one; nothing applied).
- Needs before going live: the `TURNSTILE_SECRET_KEY` secret and `stays.turnstileSiteKey` (until both are set the
  public link says "Booking online opens soon"; signed-in Plan a stay works); `STAYS_SMTP_PASSWORD` for stays' own
  email from Protopia's Gmail (not the meeting notes' secret, which stays unset).
