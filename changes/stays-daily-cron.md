---
bump: minor
title: Stays' daily jobs run on their own every morning
public: Stays' morning jobs (Ready to arrive, hold reminders and releases, the team's summary) now run on their own each morning in the community's time zone.
---
Protopia (Sonia, 29 Nov: "Yes, set it up"): `/api/stays/daily` had never run, because nothing called it, so no stay
moved to Ready to arrive and run-out holds never let their rooms go. Now the Worker calls it itself.

- **Config:** `"stays": { "dailyHour": 6 }` (0–23, in `timeZone`). Left out = as before, nothing calls it.
- **How:** with `dailyHour` set, `web/scripts/instance.mjs` points wrangler's `main` at a new `web/worker.ts`
  (OpenNext's handler unchanged, plus `scheduled`, as in OpenNext's custom-worker how-to) and writes
  `triggers.crons: ["0 * * * *"]`. Cron Triggers run on UTC, so the trigger is hourly and `worker.ts` runs the job at
  that hour in the community's zone (summer time included). It POSTs `/api/stays/daily` through the Worker's own
  binding with `STAYS_DAILY_SECRET`, tries up to three times a few minutes apart on a 5xx or network error, and logs
  each run (console; the Worker's cron events show success or failure). The cron list is always written, so removing
  `dailyHour` removes the trigger on the next deploy.
- **The route, safe to run twice:** the morning summary is now sent once a day (logged with `data.job = 'summary'`
  and the day) and the response says what happened. Test stays (`presence = 'test'`) keep the guest's emails but get
  no team email and no number in the summary. Stays with no money here (imported from room bookings, no total) never
  get a hold or balance reminder, and a hold that ran out is not released when the guest arrives today or is already
  here: the summary asks the team instead.
- **Balance reminders, as the community does it** (Sonia, 29 Nov: "3 days before you arrive we sent email with a
  reminder if it wasnt paid - then we remind them one day after, then when they arrive we make sure in pern"): the
  first 3 days before arrival (was 14), a second a day later if still unpaid (`data.job = 'balance_due_again'`), none
  on the day itself. Each once; not for test stays or stays with no money here.
- Files: `web/worker.ts` (new), `web/scripts/instance.mjs`, `web/src/app/api/stays/daily/route.ts`,
  `instance.example/config.jsonc`, `web/src/modules/m20-stays/README.md`. No migration. Secret: `STAYS_DAILY_SECRET`
  (already needed by the route).
