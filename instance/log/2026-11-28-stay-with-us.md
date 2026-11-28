# 2026-11-28 — Stay with us: how people find booking (PR #238, not merged, not deployed)
- Sonia (relayed by the planning session): the website's link straight to the form; new people choose "stay with us"
  or "join the portal"; members with no stay get a "stay with us" button.
- `/book` unchanged. The Welcome (joining at once) has **Stay with us** and **Join the portal**, then Sign in. The
  Dashboard's first card and the menu say **Stay with us**, or **Your stay** once booked (`/stay/me` opens their private
  stay page with a fresh link). "Plan a stay" buttons that invite are now "Stay with us".
- The bookings → stays import and member tiers are the "Member tiers" session's (its migration, 20270108000000).
- Checked at 375 (812 and 667 tall) and 1280 px: the Welcome signed out against the live config; the card with made-up
  stays on a local preview page (not committed). Not tried signed in with a real stay. No database change.
