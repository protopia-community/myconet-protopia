# 2026-11-28 — Core v4.151.0 live; Stays parts 2–4 and the payments reader live, switched off

Continued the overnight build on Sonia's "Yes, carry on" (28 Nov, morning).

- **Core v4.151.0** (profile questions for every community, regen-Tribe/myconet#183) is live on Protopia. The Core
  update workflow had stopped on `design/decisions.md` and `instance.example/config.jsonc` (Protopia already had step
  1's entries); merged by hand as PR #232, both sides kept. `npm run ship --community` merged it but its own deploy
  has no Cloudflare token on this Mac: deployed with `~/.local/bin/protopia-deploy`.
- **Stays, all remaining parts, merged in order and deployed together** (main 9eb7f39c, Worker a411853d), with
  `"stays": { "requests": false }`: #228 Admin › Stays, #229 the stay request, #230 Finish booking and
  `/api/stays/daily`, #231 the Wise payments reader and `/api/stays/payments/incoming`.
  Before merging: main plus all four merged cleanly; lint 0 errors, tsc passes.
- **Migrations on the live database** (dry run first, rolled back: 11 stay tables, the new one with row-level security
  and 3 policies, 0 stays, 34 profiles with roles unchanged, visitors can't run the private functions), then applied
  and recorded: `20270105000000_stays_members`, `20270105000100_stays_daily`, `20270106000000_stays_incoming_payments`.
- **Checked live:** `/`, `/amenities`, `/join`, `/auth/login`, `/auth/signup`, `/members`, `/home`, `/changelog` answer
  200; `/book`, `/stay`, `/admin/stays` answer 404 (switched off); the two keyed endpoints refuse without a key (401).
- **New secrets on the Worker (names only):** `STAYS_DAILY_SECRET`, `STAYS_PAYMENTS_SECRET` (both new, saved in
  Bitwarden as "Protopia — Stays secrets (portal Worker)"), `STAYS_SMTP_PASSWORD` (Protopia's Gmail app password,
  already in Bitwarden). Inert while stays are off. `MEETINGS_SMTP_PASSWORD` stays unset.
- **Not done:** `TURNSTILE_SECRET_KEY` and `stays.turnstileSiteKey`: Protopia's Cloudflare token can list Turnstile
  widgets but not create one ("Authentication error"), so the public booking link stays closed even when stays are
  switched on. Nothing calls `/api/stays/daily` yet. No signed-in look at Admin › Stays (it is a 404 while off).
  The Stays code is a core exception until it goes to core (`npm run upstream`): the Core drift check stays red.
- **To switch Stays on:** `"requests": true` under `"stays"` in `instance/config.jsonc`, then deploy. Then admins and
  the hospitality lead get Admin › Stays, signed-in people get Plan a stay, and stays' emails go out from
  protopiaregenhood@gmail.com.

## Later the same day

- **Core v4.152.0** (joining at once, regen-Tribe/myconet#184) merged and tagged, after the PR branch took core main
  (the same two files; both entries kept). Protopia's update to it was still in progress when this was written.
- **Bot protection, Sonia: "go with the safest option":** the deploy token stays as it is (not widened). The widget is
  made by hand in Cloudflare's dashboard (Turnstile › Add widget; Managed; hostname
  myconet-protopia.protopiaregenhood.workers.dev). Chrome on this Mac isn't signed in to Cloudflare, so it waits for
  Sonia. Once it exists, the token can read its secret: set `TURNSTILE_SECRET_KEY` and `stays.turnstileSiteKey`.
- **Payments mailbox, Sonia's idea, adopted:** no new account. The inbox where Wise's emails arrive forwards only those
  (a Gmail filter, which keeps Wise as the sender) to protopiaregenhood@gmail.com, and the reader script runs there.
  The script never runs on the main inbox.
