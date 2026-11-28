# 2026-11-28 — Stays and joining at once switched on; bot protection; first live test

- **Switched on** (Sonia asked to see the changes): `"joinAtOnce": true` + `community_settings.join_at_once = true`,
  `"stays": { "requests": true }`. Deployed (dce5e2ae). Visitors at `/` now get the Welcome of joining at once.
- **Core v4.152.0** (joining at once, regen-Tribe/myconet#184) live: update PR #233 merged by hand (conflict only in
  AppShell's Stays imports), deployed (1774a322).
- **Bot protection** (Sonia: "go with the safest option", "do it through chrome"): Turnstile widget "Protopia Portal:
  booking link" made in Protopia's Cloudflare dashboard in Sonia's signed-in Chrome (Managed; hostname
  myconet-protopia.protopiaregenhood.workers.dev only; pre-clearance off). The deploy token was not widened. Secret
  `TURNSTILE_SECRET_KEY` on the Worker (read through the API, never shown); `stays.turnstileSiteKey` in the config.
  `/book` is open to visitors (9f299f28).
- **First live test** (TEST Guest One, sonia245g+guest1@…, PROTO-5656, left for Sonia to continue): sending failed
  with "We could not save your request". Cause: the stays trigger calls `private.new_stay_ref()`, which no role could
  run, and `service_role` had no use of the `private` schema, so no stay could be created by anyone. Fixed with
  `supabase/migrations/20270107000000_stays_server_grants.sql`, dry run then applied and recorded. After that: request
  saved, guest and team emails sent from protopiaregenhood@gmail.com, private link page works, Admin › Stays shows it,
  the hospitality lead gets WhatsApp, stage moves, next step and the log; Confirm is admins-only as designed.
- **Findings sent to the Stays session:** the room step lists all 32 places one by one; a reload loses the answers;
  the test harness's stub grants differ from Supabase.
- **Team emails** go to admins and hospitality-circle leads: albangeci, protopiaadmin, sonia, alex, oscar.
- **Q&A and a step-by-step test guide** are on the proposal page (version 18), "Your questions" and "How to test".

## Later: Stays › Contacts live

- PR #234 merged (986e8690) after main plus #234 passed lint (0 errors) and tsc; deployed (Worker a0130a07).
  Admin › Stays opens on **Contacts**: one row per person, search, Needs action (default), Everyone, stage chips,
  sort; row actions WhatsApp, Email, Meet link, Note, Next step, Stage, and for admins Confirm, Decline, Checked.
  "Plan a stay" now links to /book from The space, each place's pop-up (room and dates filled in), the Dashboard and
  You're in. With Stays on, a place to stay's pop-up asks for a stay instead of booking the room directly (tools and
  spaces unchanged). Add a stay by hand is open to the hospitality lead. Applications leaves the menu while none waits.
- Checked live as Sonia (hospitality lead): Contacts shows the test request first, Everyone lists 35 people.
- Next (Stays session): Admin reorganised as Stays · Places · People; one primary action per row; rooms grouped by
  kind; answers kept on reload; test stubs matching Supabase's grants.

## Later: "Stay with us" live

- PR #238 merged (7261ae2b) after main plus #238 passed lint (0 errors) and tsc; deployed (Worker 49a44d4f).
  Sonia: "when sent direct link to book it takes them straight to the booking form; when on the portal as a new user
  they should have an option to 'stay with us' or 'join the portal'; for portal members that are not booked for a stay
  - a button to 'stay with us'". The Welcome shows **Stay with us** and **Join the portal** (checked live); members get
  a **Stay with us** card and menu item, which become **Your stay** once they have one; `/stay/me` opens their own stay.
- Waiting on Sonia: the Admin menu, two items (#237) or four (#236); five questions from the member-tiers session.
- Being built: matching Alban's Protopia_CRM and Availability sheets (columns, month calendar by bed, monthly
  totals, one log, CSV export in his column order).

## Later: Admin is Bookings and People, live

- PR #240 merged (2cec5dd9) after main was merged in by the planning session (LEXICON, LOCAL-CHANGES and the Stays
  README, both sides kept; lint 0 errors, tsc). Migrations `20270109000000_stays_guest_type` and
  `20270110000000_stays_lead` dry-run then applied and recorded. Deployed (Worker 454fba9c).
- Sonia: "a people list with contacts as a regular CRM, and bookings with a calendar as we have now - that matches his
  split", "call it bookings and then people", statuses from the Miro board. Admin with Stays on = **Bookings**
  (Calendar month by bed, Arrivals, Contributions, Rooms, Tools & spaces) · **People** (Applications to review on top,
  Contacts as Table or Cards with Alban's columns and export, Pipeline, Payments, Log, Months, Roles) · Applications
  only while one is pending. Statuses: Lead · Applied · In review · Call booked · Approved · Waitlist · Declined ·
  Deposit paid · Fully paid · Cancelled · Ready to arrive · Staying · Departed. Old /admin addresses redirect.
- Checked live as Sonia (hospitality lead): the menu, People with the test request on top and the export buttons,
  Bookings' November grid with the corrected stays. #236, #237 and #239 closed as superseded.

## Later: Stay with us and Join the portal as buttons, live

- PR #242 merged (273f8b69) after the planning session merged main into it (LEXICON, decisions, LOCAL-CHANGES; both
  kept, #113 after #109–#112; lint 0 errors, tsc). Deployed (Worker 6b18f523).
- Visitors and explorers: **Join the portal** (primary) and **Stay with us**; joined with no stay: **Stay with us**;
  with a stay: **Your stay · dates**. One component (`StayButtons`), on the Welcome, the menu's top, a phone strip and
  the Dashboard's first row. Checked live: the Welcome shows both, Sonia's Dashboard shows Stay with us.
- For Sonia: visitors see both "Your next step: Create account" and Join the portal in the menu.

## Later: Sonia's account made admin

- Sonia: "Yes, make me admin" (to test Confirm, payment and Checked herself). Her account's role changed from
  circle lead to **admin** on the live database (lead circles kept: hospitality, community management, vision circle).
  Dry run first; `guard_profile_privileges` needs an admin, so the change ran with the protopiaadmin account as the
  request's user. Reversible in People › Roles.
