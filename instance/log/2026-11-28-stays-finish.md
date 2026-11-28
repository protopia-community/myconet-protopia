# 2026-11-28 — Stays, part 4: Finish booking (PR on top of parts 1–3, not merged, not deployed)
- "Coming to Protopia" step 6, on the private link after an admin's yes: check your answers (and "Create your
  Protopia Portal account?"), your room, your volunteer hours, our agreements (the values + the agreements' link, one
  "I agree", version kept), payment (deposit $500 or 50% or the whole stay, the reference, Wise details with copy
  buttons, a QR code), "I paid" with an optional screenshot, "Almost booked!", and "You're coming!" once an admin has
  checked the payment (with "Pay the rest" while a balance is due).
- Core migration `20270105000000_stays_members.sql` (not applied anywhere): a checked deposit makes members of those
  on the stay with an account; a guest who makes one later is promoted then. Boundary check now 93 passes, 0 fails.
- Every screen checked at 375 × 667 with a made-up stay; the routes not run against a database.
- **Before the switch goes on, for Sonia:** Wise details (`stayRequests.wise.details`, `payLink`), the agreements'
  link and version (`stayRequests.agreements`, the Notion draft once shared), Turnstile, an email sender.
