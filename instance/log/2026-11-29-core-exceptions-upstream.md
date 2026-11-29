# 2026-11-29 — Core exceptions sent to core, released as v4.155.0 (for Sonia)
- Branch `claude/upstream-stays-core` (on core v4.154.1, from main 5426f277: #281–#284 and the v4.154.1 core update #288): Stays, member tiers, the profile eyes,
  the Stay with us / Join buttons, place-first booking, shared beds and work-trade, made general for core and sent
  with `npm run upstream` as core PR regen-Tribe/myconet#195 (Protopia PR #287), with one note (`changes/stays-tiers-profile-eyes.md`).
- Made general: `PROTO` examples are `STAY` (Protopia's prefix stays in `instance/migrations`), Protopia's people and
  sheet names are "the team" / "the hospitality lead" in code and docs, "What brings them here", no $20 fallback.
  New setting `stays.sheetName` ("Alban's sheet" in our config, so People looks the same here). Without Stays, core
  keeps Permissions, the Bookings header and the join switch starting off; the "who sees you" line needs the eyes.
- Moved: 300 screenshot files (with #284's) from `design/screenshots/` to `instance/design/screenshots/` (PR bodies link by sha, so
  nothing breaks); `instance/CONTRIBUTING.md` says new ones go there. Removed the 51 per-PR notes in `changes/`.
- Checked: `tsc` clean, lint 0 errors, boundary tests on a local Postgres (stays 118, tiers 80, eyes 49, photos 16,
  agreement copies 10; 0 failures). Not deployed, no migration applied (comment-only edits to applied migrations).
- Waiting on: Sonia's OK (and Oscar's, if that still applies) to merge and release in core; then Protopia takes the
  core update and the core-exception entries leave `instance/LOCAL-CHANGES.md`. PRs merged after main 5426f277
  (#278 extra charges, and anything new) still edit core files and need their own upstream, or drift stays red.
- Core PR regen-Tribe/myconet#185 (migrations:check catches same-number files) is still open.
- Merged the v4.154.1 core update (#288) into main, as start-work asked; the Change notes check needed it.
- Sonia, 29 Nov: "No, my OK is enough" (no need to wait for Oscar). #287 merged into main (5bd99963); `npm run ship --
  195 --no-deploy` released core **v4.155.0** (7ef16ab). The Core update workflow stopped on `design/decisions.md`
  (#132, No Alumni, landed after #287), so the update was merged by hand as #291 (#132 kept).
- Then: Protopia's core files match v4.155.0 except decision #132's line, sent to core with a `PROTO-4821` example
  that slipped into core's decisions.md (made `STAY-4821`). The 62 core-exception entries left LOCAL-CHANGES.
