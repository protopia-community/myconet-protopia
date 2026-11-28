# 2026-11-28 — Booking step 1 on a desktop: scrolls, three a row, fits; clear card names (PR open, not merged)
- Sonia's live test: couldn't scroll step 1 on a desktop; wants three a row, everything visible, and "Private rooms" /
  "Female dorm bed". Fixed: the page scrolls with Back and Continue pinned; photos sized from the screen's height;
  labels from the data. Decision #119. No migration, no new secret.
- Tested scrolling at 1280x720, 1440x900, 1920x1000 (fit, nothing to scroll) and 1366x650 (the page scrolls, wheel over
  the margin works); the dates step scrolls to the end with the bar pinned. Screenshots (made-up people):
  `design/screenshots/booking-step1-fit-2026-11-28/`. Waiting on: Sonia to look.
- Added to the same PR (Sonia's next round, decision #120): free nights in More about it, desk and private-bathroom
  tags, centred steps, circle seals, a v4 ComboBox with flags, "I don't have WhatsApp" through to People and the
  emails, both about-you questions required, the request-sent page in the wizard's look. No migration.
- **Data to set at go-live** (Manage places › edit › tags): `private-bathroom` on Glass house 1, Glass house 2 and Bamboo
  house. `desk`: waiting on Sonia or Alban to say which places have one (none tagged).
- The photo on Tell us about yourself is a separate PR (it needs a private bucket and a migration).
- Also in it: the request-sent page's next step (Explore / Go back to the portal) and Your stay's tag in guest words.
