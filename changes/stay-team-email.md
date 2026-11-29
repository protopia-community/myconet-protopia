---
bump: minor
title: Stay team emails can go to one shared inbox
public: A community can send all of its stay notifications for the team to one shared inbox instead of every admin's own.
---
Sonia, 28 Nov: "let's just use protopiaregenhood for now". A new instance setting, `stays.teamEmail` (one address or
a list; `web/scripts/instance.mjs` checks it and passes it on as `STAYS_TEAM_EMAIL`, comma-separated). When it's set,
`teamEmails()` (M20, `lib/mail.ts`) returns only that, so every team email (new request, "I paid", changes wanted,
cancelled, a hold that ran out, the morning summary, Wise received) reaches one inbox the team shares. When it's
empty, every admin and the hospitality lead(s) as before. A team email still never goes to an address on that stay.
No migration, no secret.
