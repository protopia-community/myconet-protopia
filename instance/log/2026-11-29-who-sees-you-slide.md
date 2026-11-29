# 2026-11-29 — Booking: About you fits the screen; Who sees you redone (PR open, not merged)
- Sonia: "3rd question 'how did you hear about us?' is hidden" · "already show my photo" · "default should be 'do not
  show me' unclicked, and this whole slide can be much better and descriptive".
- About you: answer boxes three lines on a desktop; all three questions and Continue fit 1440x800 with no errors. With
  both red error lines the third box is still 27px under the bar: the bar now casts an edge while more is below.
- Who sees you: photo, profile preview (Shared / Private), who sees name / profile / contact, "Do not show my profile"
  unticked (shared by default, as before).
- Checked locally signed out (Turnstile test keys, a made-up person, nothing sent) at 1440x800 and 375. No migration,
  no secret. Not merged, not deployed.
- Sonia, via the booking-wizard session: "let's go with the proposal" → every booker gets an account (decision #134):
  the private link opens on Choose a password in every state; done screen and Who sees you say so. Checked on a
  temporary local page (removed), 1440 and 375; not tried against a real stay link. Still not merged or deployed.
