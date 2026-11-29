---
bump: minor
title: "Stays: guests sign their agreements, daily jobs run on their own; Edit profile with an eye on every tab"
public:
  - "Stays (communities that turn it on): Finish booking's \"I agree\" asks for your full name and a signature drawn with a finger or a mouse; the team sees both on the stay's page."
  - "Stays: the morning jobs (Ready to arrive, hold reminders and releases, the team's summary) run on their own each morning in the community's time zone."
  - "Stays: booking fits a laptop screen, Who sees you shows your profile as members see it, and the private link asks you to choose a password first; your stay's page shows the deal the team wrote and a full progress bar once you're here."
  - "Edit profile (with the design review): one field layout, nicer boxes, and the eye on every tab; your own profile shows what members see first."
---
From the Protopia community repo (Protopia PRs #285, #289, #294, #297, #301; 29 Nov 2026, Sonia), behind the same
switches as v4.155.0, **off by default**:

- **Signatures (#297):** Finish booking's agreement step needs the full name and a drawn signature
  (`m20-stays/book/SignatureBox.tsx`, `api/stays/link/[token]/finish`); the stay's page shows it. Migration
  `20270118000000_stay_signatures.sql`: columns on the agreement record and a private bucket, used only by Stays.
- **Daily jobs on a timer (#301):** `"stays": { "dailyHour": 6 }` (community time) makes the build point wrangler's
  `main` at `web/worker.ts`, which adds `scheduled` to OpenNext's handler and an hourly Cron Trigger; the job runs at
  that hour and calls `POST /api/stays/daily` with `STAYS_DAILY_SECRET`. Without `dailyHour` (or with Stays off) the
  Worker entry and triggers are as before. The daily route leaves test stays (`presence = 'test'`) out of the team's
  emails and summary, sends the summary once a day, and never chases money for stays with no total.
- **Booking (#289, #294):** About you fits a laptop screen; Who sees you shows the person's profile and who sees
  what; the private link asks for a password first; the stay page shows the team's deal and a full bar once here.
- **Edit profile (#285, design review only):** one field layout, the eye (`sectionVisibility`) on every tab, your
  own profile as members see it first.
