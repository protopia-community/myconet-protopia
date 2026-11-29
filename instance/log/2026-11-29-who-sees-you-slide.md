# 2026-11-29 — Booking: About you fits the screen; Who sees you redone; choose a password first (PR #289, live)
- Sonia: "3rd question 'how did you hear about us?' is hidden" · "already show my photo" · "default should be 'do not
  show me' unclicked, and this whole slide can be much better and descriptive".
- About you: answer boxes three lines on a desktop; all three questions and Continue fit 1440x800 with no errors. With
  both red error lines the third box is still 27px under the bar: the bar now casts an edge while more is below.
- Who sees you: photo, profile preview (Shared / Private), who sees name / profile / contact, "Do not show my profile"
  unticked (shared by default, as before).
- Checked locally signed out (Turnstile test keys, a made-up person, nothing sent) at 1440x800 and 375. No migration,
  no secret.
- Sonia, via the booking-wizard session: "let's go with the proposal" → every booker gets an account (decision #135):
  the private link opens on Choose a password in every state; done screen and Who sees you say so. Checked on a
  temporary local page (removed), 1440 and 375; not tried against a real stay link.
- Live: Sonia said "Yes, take it live". Merged as ff5c3dd5 after merging main in three times (#286, #285, #278 landed
  meanwhile; my decision became #135 since #285 took #134). Deployed by `protopia-deploy`: Cloudflare version
  ed72191a, /api/version says v4.155.1 at 2ef4f793 (contains #289). Live `/book` code has the new Who sees you
  text and the CSS (bar edge, hidden duplicate error, password card). Not yet tried end to end on live.
- Gotchas: (1) #278's merge put about 30 old core-exception entries back into LOCAL-CHANGES; #289's merge took them
  out again (they left in #292). (2) Several sessions deploy from the same main checkout. The tiers session pulled
  `"tiers": true` while my build ran, so the build's NEXT_PUBLIC_GIT_SHA says 5c2bed2e and /api/version says
  2ef4f793. Code is the same in both; only the tiers setting may differ. The ships running after it redeploy main.
