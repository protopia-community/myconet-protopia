---
bump: minor
title: Finish booking on the private link (switched off)
public: Nothing changes yet. Guests will soon finish booking on their private link: agreements, payment with a reference, "I paid", and "You're coming!".
---
"Coming to Protopia" step 6 (Sonia, 28 Nov). With `"stayRequests"` on, after an admin confirms, the booker's private
link walks them through Finish booking, one screen each: check your answers (and "Create your account?"), the room
("changes wanted" tells the team), the volunteer hours, the agreements (the Blueprint's values and
`stayRequests.agreements`; one "I agree", the version kept), payment (deposit or the whole stay, the stay's reference,
the community's payment details with copy buttons and a QR code from `stayRequests.wise`), "I paid" with an optional
screenshot (private bucket), "Almost booked!", and "You're coming!" once an admin checks it (now through
`/api/stays/admin/<id>/check`, which emails the guest). "Keep me posted" and "Create your Portal account" (a password
on the placeholder) on the private link. **Migration `20270105000000_stays_members.sql`:** a checked deposit makes
members of those on the stay who have an account; without one they stay guests. New dependency: `qrcode`.
