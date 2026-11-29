# Finish booking and the stay page: eight QA fixes (PR open)

- **Who:** Claude (session "booking progress and payment"), for Sonia; asked by the Recent sessions review
  (coordinator) once #293 and #297 merged.
- **What:** the eight fixes from `instance/handoff/done/2026-11-29-for-the-next-stays-session.md`, in core files
  (core exception, `changes/finish-booking-qa.md`): no stale screen after "I paid", Wise stays at hand, no "I paid"
  without a way to pay, answers shown with Change, one progress on the private page with step 5 ticked, "pay the rest
  before you arrive", a cancel card that quotes the stay agreement, one "I agree and sign".
- **Config:** `instance/config.jsonc` stays note: "The rest is paid before you arrive: we remind you 3 days before."
- **Second brain:** the stay agreement (`hospitality/stay-agreement.md`) still says "due on arrival"; a PR on
  protopia-second-brain proposes v0.3 with "before you arrive" (see the PR description for its link).
- **Test data:** test stay PROTO-5656 (TEST Guest One) set to Confirmed and Deposit paid locally for the screenshots,
  its email swapped for a made-up one, then put back (Cancelled, same answers and email); the extra link and stage
  events deleted.
- **Open:** merge and deploy (the coordinator); upstream with `cd web && npm run upstream`.
