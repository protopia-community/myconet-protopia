# 2026-12-05: core PR regen-Tribe/myconet#219 shipped as v4.166.5: step 1 of Oscar's audit (Claude, for Sonia)

**Who:** Sonia's session; Sonia, 5 Dec: "Yes, build it" (Oscar had pushed nothing for it since 3 Dec).
**What:** one core PR, patch, `changes/server-only-calls-and-headers.md`, with core migration
`20270122000000_server_only_functions.sql`. No secret, nothing in `instance/`, nothing deployed, no database touched.

**Checked:** lint, type check, icon check, skills check, migration numbers; the migration on a local Postgres
(37 of 37). Not checked in a running app.

**To ship (needs Sonia's go):** `cd web && npm run ship -- 219`. It stops for the migration: `npm run migrations:check`,
apply `20270122000000` to Protopia, then `npm run ship -- --community <version> --migrations-applied`. Do the two close
together: in between, the live code can't log assistant questions or sync calendars. After deploying, check live: the
five headers on a page, sign-in lands inside the portal, the assistant answers, Calendar › Sync now works.
Then #214 (`20270123000000`).

**Waiting on:** Sonia's go to ship. Oscar: RTRN's migration, and his answers on the upgrades and the cleanup
(`instance/handoff/open/2026-12-05-for-oscar-quick-wins-built.md`).

**Shipped 5 Dec** as core v4.166.5, migration applied, deployed and checked live: `2026-12-05-core-v4-166-5.md`.
