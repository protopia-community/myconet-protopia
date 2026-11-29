# 2026-11-29 — Booking re-test leftovers (PR #316 open, not merged)
- The coordinator's re-test after #299 (live in v4.160.0) found seven leftovers; all fixed in one PR from main. Details:
  `changes/booking-qa-leftovers.md`; decision #145 (#144 went to the Bookings follow-ups).
- Checked locally signed out at 1280×800, 1024×768 and 375×812 with a made-up guest (Maya Rivers, example.com): the count
  stays "of 9" after "Not this time" with 9 segments; every place price and name whole (scrollWidth ≤ width); Continue at
  the same x on step 1 and step 2 (1128 at 1280, 972 at 1024); Check and send with About and Account whole; the calendar
  opens on November for the places with 29 Nov available, December or January for the others; place photos served from
  `/_next/image`; going Check → About → Check twice leaves one Turnstile script and no console warnings.
- Not checked: the resized photos on the live Worker (the IMAGES binding) and the light Turnstile box live; check both
  after the deploy. Nothing was sent or saved.
- Screenshots: `instance/design/screenshots/booking-qa-leftovers-2026-11-29/`.
- No migration, no secret. Not merged, not deployed (the coordinator merges and deploys).
