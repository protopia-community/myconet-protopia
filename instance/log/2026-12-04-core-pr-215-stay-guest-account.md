# 2026-12-04: #330 sent to core as regen-Tribe/myconet#215 (not shipped)

**Who:** Sonia's session. **What:** Protopia's core exception #330 (a stay guest's Sign up fills in name and email and
makes the account from the stay) is now a core PR, "A guest who booked a stay signs up without typing their name and
email again" (patch, `changes/stay-guest-account.md`), built on core v4.166.0 with only #330's five files, the note and
its screenshots. No migration. `npm run lint` (0 errors) and `npx tsc --noEmit` clean; `npm run ship -- 215 --dry-run`
merges cleanly and passes (it would be v4.166.1).

**Here:** `changes/stay-guest-account.md` left this repo (it lives in the core PR); the LOCAL-CHANGES entry says sent.

**State:** open, not merged, not deployed. The Core drift check stays red until the release reaches Protopia (the five
code files and the screenshots still differ from v4.166.0). #214 touches the same stays account route; the two fit
in either order, and whichever ships second takes the next patch number.

**Who and what's next:** Sonia's go to ship #215 (`cd web && npm run ship -- 215`), after Oscar's release as planned for #214.
