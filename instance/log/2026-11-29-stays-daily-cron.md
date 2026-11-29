# 2026-11-29 — Stays' daily jobs: the Worker's own Cron Trigger, every morning at 6 Costa Rica time (PR open, not live)

Sonia, 29 Nov (to the coordinator session): "Yes, set it up". A database review found `/api/stays/daily` had never run:
0 stays at Ready to arrive although one arrives today (29 Nov) and one tomorrow.

- **Caller: a Cloudflare Cron Trigger on the portal Worker**, not GitHub Actions. OpenNext 1.19.9's CLI never reads
  wrangler's `main`, so a custom entry (`web/worker.ts`, OpenNext's documented custom-worker pattern) is safe; the full
  `build:cf` and `wrangler deploy --dry-run` pass, and `wrangler dev --test-scheduled` ran the handler. Actions would
  also need a file outside `instance/` (`.github/workflows/`), and GitHub's schedules start late or get skipped under load.
- **Config:** `"stays": { "dailyHour": 6 }` in `instance/config.jsonc` → hourly cron `0 * * * *`, run at 06:00
  America/Costa_Rica (`STAYS_DAILY_HOUR`).
- **Route made safe to run twice** and for test and imported stays (see `changes/stays-daily-cron.md`).
- **Secret (name only):** a new `STAYS_DAILY_SECRET`, saved in Bitwarden as "Protopia — STAYS_DAILY_SECRET"; it
  replaces the one in "Protopia — Stays secrets (portal Worker)". **Not yet set on the Worker**: waits for Sonia's yes.
- Core exception (`web/worker.ts`, `web/scripts/instance.mjs`, the route, `instance.example/config.jsonc`, the stays
  README) until it's sent with `npm run upstream`.
- Live state before (read-only, 29 Nov 12:20 CR): PROTO-8905 arrives today and PROTO-6215 tomorrow, both Fully paid
  (imported); one hold open (PROTO-8665, ends 2 Dec, guest arrives 30 Nov); no hold has run out; no daily job has
  ever logged.
- **Waiting on Sonia:** yes to merge, set the secret on the Worker, deploy, and run it once by hand.
