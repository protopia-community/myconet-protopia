# Stays: balance reminders 3 days before arrival, then once more (#303), live

- **Who:** Sonia (approved), the stays-daily-cron agent session.
- **What:** the daily job (`/api/stays/daily`, 06:00 Costa Rica) now emails a guest whose balance is unpaid 3 days
  before arrival, and once more the next day (2 days before) if still unpaid. Nothing after that: the team checks in
  person on arrival. Each reminder goes once (logged on the stay with `data.job` = `balance_due` / `balance_due_again`
  and the day). No reminders for test accounts (presence = test) or stays with no money here (no total, Booked before).
- **PR:** protopia-community/myconet-protopia#303, merged 29 Nov 20:36 UTC (3630f221). Core exception for now: the
  route is core, so it goes upstream with `cd web && npm run upstream` (note `changes/stays-balance-3-days.md`).
- **Deploy:** no deploy of its own. It reached live with the deploy of #290 (live sha 58519508, v4.159.0), which
  contains the #303 merge.
- **Checked live (29 Nov, 14:45 CR):** Cron Trigger `0 * * * *` still on the Worker; `STAYS_DAILY_SECRET` present
  (name only). One stay arrives in the next 4 days and it has no total, so tomorrow's run sends no balance email.
- **Open:** first automatic run 30 Nov 06:00 CR (Cloudflare cron events, `stay_events`). Upstream of #303.
