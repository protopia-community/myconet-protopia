---
bump: patch
title: Balance reminders 3 days before arrival, then once more
public: Guests are reminded of what's still to pay 3 days before they arrive, and once more a day later if it's still unpaid.
---
Protopia (Sonia, 29 Nov: "3 days before you arrive we sent email with a reminder if it wasnt paid - then we remind
them one day after, then when they arrive we make sure in pern"). Stays' daily job (`/api/stays/daily`) sent one
balance reminder 14 days before arrival. Now: the first 3 days before, a second a day later if still unpaid
(`data.job = 'balance_due_again'`, normally 2 days before), none on the day itself (the team checks in person).
Each once, however often the job runs (logged with its day). Stays already at Ready to arrive count too. Not for
test stays (`presence = 'test'`) or stays with no money here. Files: `web/src/app/api/stays/daily/route.ts`, the
stays README. No migration.
