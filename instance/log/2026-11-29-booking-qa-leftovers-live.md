# 2026-11-29 — Booking re-test leftovers live (PR #316, v4.161.2)
- PR #316 merged and deployed by the coordinator: live `/api/version` reports v4.161.2 at `01023f0c` (the #316 merge).
  The seven leftovers from the re-test after #299: a steady step count (Where to help shown skipped), whole prices
  (marks on the photo), Back and Continue in one place on every step, Check and send shown whole, More about it opening
  on the first available month, resized place photos, Turnstile loaded once in the light theme. Details:
  `changes/booking-qa-leftovers.md`; decision #145 (#144 went to the Bookings follow-ups, core-update #315).
- Checked live by the coordinator: `/_next/image` serves the 256px thumbnail (200, image/jpeg, 19 KB) through the
  Worker's IMAGES binding, and the Turnstile widget renders with `theme: "light"`, appearance "interaction-only".
- No migration, no secret. The Core drift check fails as expected (`m20-stays` core exception, in `instance/LOCAL-CHANGES.md`).
