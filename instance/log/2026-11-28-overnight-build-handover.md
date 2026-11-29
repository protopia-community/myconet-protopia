# 2026-11-28 — Overnight build: where it stopped (usage limit reached)

**Live on Protopia** (each with a dry run on the live database first; see the other 2026-11-28 logs):
- v4.150.0 stay calendar (on) · step 2 profile questions (on, 51102c27) · step 1 joining at once (off, be6b8f4f)
- Stays part 1, the record (off, 405e43d3); `web/next-env.d.ts` back to core's (2335ee37). Live sha 2335ee37.

**Core v4.151.0 released** (core PR #183, profile questions, tagged). `npm run ship` stopped: no "Update MyCoNet
core to v4.151.0" PR appeared on Protopia after 10 minutes. Look at the Core update workflow's last run (likely: core
files already changed here as a core exception, or Actions billing), then `cd web && npm run ship -- --community v4.151.0`.
Its migration (20270103000000_profile_questions) is already applied: add `--migrations-applied` if it asks.

**Ready, not live** (in this order, each `stays.requests` false):
1. #228 Stays part 2, Admin › Stays (head 81853913, base main, no migration).
2. #229 part 3, the booking request (head 29e0d7f5; retarget to main after #228).
3. #230 part 4, Finish booking + `/api/stays/daily` (head 3113a593; retarget after #229). Migrations to dry-run and apply
   first: `20270105000000_stays_members.sql`, `20270105000100_stays_daily.sql` (reviewed: members only when an admin
   checks the deposit and the account is confirmed; nobody moved down).
4. #231 step 7, Wise payments reader + `/api/stays/payments/incoming` (based on #230; retarget after it). Migration
   `20270106000000_stays_incoming_payments.sql`; secret STAYS_PAYMENTS_SECRET; setup in `payments-reader/README.md`.
5. Core PR #184 (joining at once) to release with `npm run ship -- 184` once Protopia is on v4.151.0.

After merging: deploy with `~/.local/bin/protopia-deploy` from an up-to-date main; sign in as an admin, add a stay by
hand for a made-up person at /admin/stays, check it, delete it.

**Go-live needs (all empty today):** TURNSTILE_SECRET_KEY + `stays.turnstileSiteKey`; STAYS_SMTP_PASSWORD (Protopia's
Gmail app password, Bitwarden); STAYS_DAILY_SECRET and a morning caller for POST /api/stays/daily (header
x-stays-key); `stays.meetLink`, `stays.wise.details`, `stays.agreements` url and version.

Review list for Sonia: the proposal page's "This morning" section (https://claude.ai/artifact/6bN4dJ5n7iZBDN2CgsFSsz).
