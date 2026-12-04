# 2026-12-04 — Migration 20270122900000 applied (PR #340 merged, 41674891): Governance is for signed-in people (Claude, for Sonia)
- Sonia's go in the old-PRs session. `npm run migrations:check` (through the Management API): only this file pending,
  no clashes. Dry run on live in a rolled-back transaction, then applied with its `schema_migrations` row.
- Live check with the public key: a visitor reads 0 proposals, 0 votes, 0 comments (before: 4, 13, 1), and
  `open_proposal_voter_roles()` answers permission denied. The calendar's events query (it embeds proposals) still
  answers 200; `/governance`, `/home`, `/calendar` load, Governance shows "Sign in to read proposals".
- Commenting now needs joining member. No code change, so no deploy. Core later: the same rule suits every community.
