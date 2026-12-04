# 2026-11-29 — The next step shows only what's yours (PR #286, live)

- Sonia's next step read "Decide: Consolidate cacao operations files…", a meeting draft assigned to someone else, which
  looked like a vote. The next step now ranks, for everyone joined: a person waiting on you (with name and photo), a
  review of a stay that just ended, late tasks, a task due today or tomorrow, a profile under 60%; else no card. Drafts
  and votes left it (`changes/next-step-relevant.md`, decision #133 replaces #20). No migration.
- New setting `stays.reviewUrl` in `instance/config.jsonc`, **empty**: the review step never shows until it's set.
- Checked: lint (0 errors), type check, icon-check, skills check; the new queries against the live API (the joins
  resolve). Not checked: how it looks signed in (the local app reads the live database, so no screenshots of real
  members).
- Core files changed (`core/lib/menu-server.ts`, the menu card, My dashboard): Protopia only for now (Sonia), logged as a core exception in `instance/LOCAL-CHANGES.md`.
- **Live 29 Nov** (Sonia: "Yes, take it live"): #286 merged (`0025594c`), deployed with `protopia-deploy` from up-to-date
  `main`, Cloudflare version `d1928c86-9a40-4546-97c9-fe92f4a0e9db`. `/api/version` reads v4.155.0 at `0025594c`, so core
  v4.155.0 went live with it (the site was on v4.154.0). No migration in #286.
- Not checked live: the card signed in. Sonia checks in her own browser that the "Decide:" draft is gone.
- Waiting on: Sonia for the review link (`stays.reviewUrl`, Google or Workaway); later, sending these core files upstream.
