---
bump: minor
title: Finish booking on the private link (switched off)
public: Nothing changes yet. Guests will soon finish booking on their private link: agreements, payment with a reference, "I paid", and "You're coming!".
---
"Coming to Protopia" step 6 (Sonia, 28 Nov). With `"stays": { "requests": true }`, after an admin confirms, the booker's private
link walks them through Finish booking, one screen each: check your answers (and "Create your account?"), the room
("changes wanted" tells the team), the volunteer hours, the agreements (the Blueprint's values and
`stays.agreements`; one "I agree", the version kept), payment (deposit or the whole stay, the stay's reference,
one "Pay with Wise" button to the Wise link an admin made for that payment when confirming, else the community's
account details with copy buttons from `stays.wise`), "I paid" with an optional
screenshot (private bucket), "Almost booked!", and "You're coming!" once an admin checks it (now through
`/api/stays/admin/<id>/check`, which emails the guest). "Keep me posted" and "Create your Portal account" (a password
on the placeholder) on the private link. **Migration `20270105000000_stays_members.sql`:** a checked deposit makes
members of those on the stay who have an account; without one they stay guests. **Daily jobs:** `/api/stays/daily`
(the `STAYS_DAILY_SECRET` secret; migration `20270105000100_stays_daily.sql`): hold reminders and holds that run out,
the balance reminder, Arriving and Left by the calendar, forgetting what's due, the team's morning summary.
