# 2026-11-28 — Finish booking: log why the agreements didn't load; label Check your answers (PR #266, live)

- Why: the coordinator's whole-journey test on PROTO-3910 (live Worker df2d7872, main 019ff865) showed the fallback
  instead of the agreements from the second brain, with no log line: `readFile` swallowed the failure.
- Checked, not the cause: the live bundle's `NEXT_PUBLIC_STAY_REQUESTS` has both note paths; both notes are on the
  brain's `main` (200 through `gh api`); the same request with the same headers, `cache: 'no-store'` and the Worker's
  compatibility date and flags returns 200 for both notes in local workerd (`wrangler dev`) with a working token.
- So the live read most likely fails on the Worker's `SECOND_BRAIN_GITHUB_TOKEN` (a 401/403/404 from GitHub) or the
  env at request time. Not confirmed: the token isn't in Sonia's Bitwarden (the 17 Nov log names the item "GitHub token
  – Protopia second brain (MyCoNet)"), so it couldn't be tested. The new log line will say which.
- Next (coordinator): deploy, `npx wrangler tail myconet-protopia --format=pretty --search "agreements not read"`, open
  the test stay's Finish booking. 401 → the token expired or was revoked; 403/404 with `wanted: contents=read` → the
  token has no access to the repo; "second brain off" → the secret is missing on this Worker.
- No migration, no secret, no deploy.

**Outcome (coordinator, after deploy, main 55288da2):** with `wrangler tail` running, PROTO-3910's Finish booking loaded the
Community Agreements (v0.5) and the stay agreement (v0.2), and no read error was logged. So the token is fine. Most
likely the old code cached a failed read for 5 minutes in a warm isolate; #266 no longer caches failures. If the fallback
shows again, the tail line above says why.
