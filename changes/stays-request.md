---
bump: minor
title: Book a stay without an account, with a private link (switched off)
public: Nothing changes yet. Behind the scenes, guests can soon ask for a stay from a link, with no account, and follow it on a private page.
---
"Coming to Protopia" step 4 (Sonia, 28 Nov). With `"stays": { "requests": true }`: `/book`, the public booking link (no account;
Cloudflare Turnstile and limits per email and per address; closed until Turnstile is set up) and Plan a stay for someone signed in (what's known is
skipped), one question per phone screen: dates on the calendar, a free room with an estimate or "Nothing I want is
free", who's coming (children with ages), time to contribute and where, details, about you, check and send.
`/stay/<token>`, the private request page: opening it confirms the email, joins the person to their profile (an
earlier placeholder, their account or a new one) and sends the companions' invites; the booker can change or cancel
until an admin answers. `/stay/lost` sends a new link. Emails go out with stays' own SMTP settings (`stays.email`, the
`STAYS_SMTP_PASSWORD` secret), or are logged on the stay when the secret isn't set. `AppShell` hands `/book` and `/stay/…` to the module's own frame. No migration
of its own (part 1's tables).
