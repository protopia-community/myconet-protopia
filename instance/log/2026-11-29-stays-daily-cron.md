# 2026-11-29 — Stays' daily jobs: the Worker's own Cron Trigger, every morning at 6 Costa Rica time (PR #301, live)

Sonia, 29 Nov (to the coordinator session): "Yes, set it up". A database review found `/api/stays/daily` had never run:
0 stays at Ready to arrive although one arrives today (29 Nov) and one tomorrow.

- **Caller: a Cloudflare Cron Trigger on the portal Worker**, not GitHub Actions. OpenNext 1.19.9's CLI never reads
  wrangler's `main`, so a custom entry (`web/worker.ts`, OpenNext's documented custom-worker pattern) is safe; the full
  `build:cf` and `wrangler deploy --dry-run` pass, and `wrangler dev --test-scheduled` ran the handler. Actions would
  also need a file outside `instance/` (`.github/workflows/`), and GitHub's schedules start late or get skipped under load.
- **Config:** `"stays": { "dailyHour": 6 }` in `instance/config.jsonc` → hourly cron `0 * * * *`, run at 06:00
  America/Costa_Rica (`STAYS_DAILY_HOUR`).
- **Route made safe to run twice** and for test and imported stays (see `changes/stays-daily-cron.md`).
- **Secret (name only):** a new `STAYS_DAILY_SECRET`, saved in Bitwarden as "Protopia — STAYS_DAILY_SECRET" and set
  on the Worker (`wrangler secret put`); it replaces the one in "Protopia — Stays secrets (portal Worker)" (that item
  now says so).
- Core exception (`web/worker.ts`, `web/scripts/instance.mjs`, the route, `instance.example/config.jsonc`, the stays
  README) until it's sent with `npm run upstream`.
- Live state before (read-only, 29 Nov 12:20 CR): PROTO-8905 arrives today and PROTO-6215 tomorrow, both Fully paid
  (imported); one hold open (PROTO-8665, ends 2 Dec, guest arrives 30 Nov); no hold has run out; no daily job has
  ever logged.

## Live (Sonia: "Yes, go live")

- PR #301 merged (f0ac367e). Deployed with `~/.local/bin/protopia-deploy` from main 6423eb24: Worker version
  7ec08a13, trigger `0 * * * *` registered; `/api/version` reports 6423eb24. First timed run: 30 Nov, 06:00 CR.
- **Run once by hand (12:39 CR):** `{"done":{"arriving":2,"summary":1},"summary":"sent"}`. PROTO-8905 (today) and
  PROTO-6215 (tomorrow) moved Fully paid → Ready to arrive. No hold had run out, so none released (PROTO-8665's ends
  2 Dec). The morning summary ("2 ready to arrive") went to 1 address, the shared team inbox, 0 failed; logged once.
- **Second run, same minute:** `{"done":{},"summary":"already sent today"}`: nothing twice.
- Follow-up PR #303: balance reminders 3 days before arrival and once more a day later (Sonia's rule, 29 Nov), was
  14 days. No stay has a checked deposit with a balance due today, so the 14-day rule sends nothing meanwhile.
- **Open:** `npm run upstream` for the core files (Core drift check red until then); #303 waits for Sonia's yes.
