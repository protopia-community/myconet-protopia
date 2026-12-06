---
bump: patch
title: "Old look cleanup, part 1: Agreements, Join and Achievements"
public: Behind the scenes: Agreements, Join and Achievements keep only the current look. Nothing changes on screen.
---
Sonia (6 Dec): v4 + design review is the only look; the old one goes one module per release
(`instance/handoff/open/2026-12-06-for-oscar-and-next-sessions-cleanup-plan.md`, item 1). Both communities already
run `"design": "v4"`, so nothing changes on screen.

- **M06 Agreements** (`AgreementsClient.tsx`): the old page head, tab row and "My agreements" cards are gone; the
  `DESIGN` and `modLabel` imports with them.
- **M05 Join** (`JoinClient.tsx`): the old page head, the old "Application submitted" screen and the old application
  form are gone, and so is the `Stepper` only they used.
- **M08 Achievements** (`ContributionsPage.tsx`): the old page head is gone.

No migration. Dates and inline styles in these files are left for later items of the plan (one date helper, item 9).
