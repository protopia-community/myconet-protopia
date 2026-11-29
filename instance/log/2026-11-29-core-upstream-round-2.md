# 2026-11-29 — Second round to core: #285, #289, #294, #297, #301 (core PR open, for Sonia)
- Sonia: "Yes, send them". Core PR https://github.com/regen-Tribe/myconet/pull/201 (25 files, note
  `changes/stays-sign-cron-profile.md`, minor): Edit profile's eye on every tab (#285), booking screens (#289), the stay
  page's deal (#294), signatures in Finish booking with migration `20270118000000_stay_signatures.sql` (#297), the
  daily jobs on the Worker's Cron Trigger, only with `stays.dailyHour` (#301). #278 had gone to core already (v4.158.0).
- Left out: **#286 (the next step)**, a Protopia exception by Sonia's choice; its files keep Core drift red here
  (MenuV4, menu-server, DashboardV4, globals.css, review-count.ts, config.ts, instance.mjs reviewUrl, decision #133).
- Protopia: #308 moved #294's and #297's screenshots under `instance/` and removed their four notes. Took core
  v4.157.0 (#302). Checked: tsc clean, lint 0 errors, boundary tests 0 failures on a local Postgres.
- Not shipped yet: the dry run passes once `modern-screenshot@4.7.0` (core #197's new package) is in node_modules
  (installed with --no-save in the main checkout); waiting on Sonia's OK to merge and release #201.
