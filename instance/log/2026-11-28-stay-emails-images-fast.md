# 2026-11-28 — Stay emails: logo and place photo back, buttons answer at once (PR open, not merged)

- Why: the coordinator's whole-journey test. Since the spam fix (#264) the emails had no logo or place photo, and "Send"
  on I paid and "Checked" on a stay's page took 6–8 s because the emails went out before the answer.
- Images: new route `/email-img/<file>` serves the community's mark and the places' photos (public `branding` bucket
  only, cached a week; anything else 404; off when stays are off). Checked in local dev: mark and photos 200 as images,
  an unknown file 404.
- Speed: `sendStayMessage` / `tellBooker` run after the response (`after()`; waitUntil under OpenNext). Checked in local
  dev: a route using it answered in 0.08 s while its 5 s task ran after. A failed send is still logged as "email not
  sent" (checked with a mock database). The daily job still waits.
- Not checked yet: the buttons' real timing and the images in a real inbox need the route live (after deploy). A test
  send needs Sonia's OK.
- Open: merge and deploy (Sonia / coordinator).
