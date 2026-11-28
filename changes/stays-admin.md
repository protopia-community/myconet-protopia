---
bump: minor
title: Admin › Stays (switched off)
public: Nothing changes yet. Admins and the hospitality lead get a place to follow every stay, from request to departure.
---
"Coming to Protopia" step 5 (Sonia, 28 Nov). With `"stays": { "requests": true }`, Admin › Stays (`/admin/stays`, M20): Today
(what needs someone now), Pipeline (a column per stage; one stage at a time on a phone), Arrivals (the kitchen's view,
no phone or email), People, a stay's page (people, room, deal, payments, answers, source, next step, the log; WhatsApp,
the Meet link; admins Confirm, Decline, Checked) and Add a stay by hand. Confirm, decline and add go through
`/api/stays/admin/…`; everything else is written as the person, so the database's rules decide. One menu item
(`core/lib/nav.ts`), only with the switch on. No migration.
