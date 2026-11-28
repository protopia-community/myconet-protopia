# 2026-11-25 — Proposal: the whole journey of coming to Protopia, three ways in (Claude, for Sonia; nothing built)
- Design only, no code, no deploy, no live data. Page for Sonia: https://claude.ai/artifact/6bN4dJ5n7iZBDN2CgsFSsz (private until shared).
- Read Protopia's four website forms live (protopia.community/guestvisit, /liveandwork, /volunteer, /apprentice-program; Wix,
  rendered in a browser) and MyCoNet's Start joining, Edit profile and booking form (v4.141.0). 27 questions after merging
  duplicates: 15 profile, 5 both or unclear (work, health, the values promise, why Protopia, ideas), 7 booking. Dietary needs on
  the profile (Sonia's rule); a booking shows profile facts to check ("Still right?"), never asks them again.
- Proposed flows: Way 1 website form first with MyCoNet prefilled; Way 2 apply in MyCoNet (kind of stay, About you, Your stay,
  For Protopia, one steward card, Accept and book); Way 3 found on MyCoNet first (follow, then Plan a stay with only stay questions).
- Page v2, on Sonia's rule (25 Nov, relayed): joining online happens at once with no steward (joining member, the extended
  community); a steward accepts the stay, and an accepted stay makes them a member. Today's code still has a steward accept
  the application (Admin › Applications), which is what opens joining-member access (#71); the page lists what changes.
- Build order proposed: join at once → new profile fields → stay requests → steward card → Way 2 → Way 3 extras → Way 1 prefill
  only if the website forms stay.
- **Open, waiting on Sonia:** 14 decisions listed at the end of the page (stays needing a steward for whom, what joining now
  opens at once (#71, #73, #74), member without a stay, guest visits' length, food visibility, health question, phone,
  video call step, prices/payment, Wix link or hand entry, "habits").
- Not read: the Host an Event form (for event hosts). Core PR regen-Tribe/myconet#169 not touched.

## Later the same day: the Miro onboarding board (https://miro.com/app/board/uXjVENOOo9I=/)

- Reviewed the board with Sonia. At her request, kept the top section (Onboarding flow Protopia, with the Community
  Agreements frame) and the last two (Onboarding today, MyCoNet native Onboarding), and deleted the seven in between:
  the welcome packet, the CRM first sketch (data model, tools in use, to decide together), how it works today (20 steps),
  one applicant in many places / at a glance / to check with Alban, the two contact proposals, and CRM step by step.
  632 items removed. Before deleting, every text on them was saved to the session notes (not in this repo).
- Added a frame below the native flow, "Carried over from the old sections": what Alban wants to keep, money rules, stay
  types, beds and booking, before arrival and privacy, what the native flow doesn't cover yet, for stewards, what Sonia
  agreed on 25 Nov, and what is still open.
- Agreed on 25 Nov (Sonia): people who book can stay guests with no portal account (the v4.118 placeholder profiles fit);
  the values go inside the Agreements step; the Community Agreements are shown as a short card before picking a room and in
  full, to agree to, at Finish booking before payment; Finish booking shows the earlier answers to edit; diet and allergies are
  two questions; a second person gives name, email and WhatsApp and gets an invite link; the Wise link opens in a new tab.
- Open: the member journey's names and stages (LEXICON says "visitor, not guest"; a draft is with Sonia). The board now has
  an empty stretch where the deleted sections were.

## 27 Nov: three modules, screen by screen

- Sonia split the questions into three modules: **A, booking a stay** (anyone, no account needed; phone only here, kept with
  the stay, never on the profile), **B, first MyCoNet onboarding** (only name, email, photo, one line, what you're up to,
  archetype, where you're based, what you're curious about), and **C, deeper once joined** (everything else, on the profile).
- Wording: "What are you good at?" becomes "What do you enjoy sharing?", kept apart from offers; "What are you curious about?"
  gets "What topics are you interested in exploring or deepening?"; new "Do you have daily work commitments for external or
  personal projects?"; "What would you like to receive" moves to requests (C); "What brings you to Protopia?" is asked once,
  in A or C. Booking: no "how would you like to come" (from length and volunteer hours); dates on the calendar; more than
  one person gives each name and email, different dates book separately.
- The proposal page (https://claude.ai/artifact/6bN4dJ5n7iZBDN2CgsFSsz) is now version 3, built on the three modules, with
  the member journey. The Miro board has a new frame just above the carry-over one, "Questions by screen": one card per phone
  screen, a row per module part (B; A request; A finish booking; A before arrival; C), each with when it happens, who decides
  and the role it ends in.

## 27 Nov, later: booking with or without an account

- The Miro "Questions by screen" booking row now has two ways in: **has an account** (Plan a stay in MyCoNet, signed in:
  name and email known, contribute time filled in from the profile, only missing details asked) and **no profile** (the
  website or a link from Alban: the booking opens on its own with "Have an account? Sign in", and asks name, email,
  WhatsApp, what brings you, and how you heard only if the link doesn't say). Both lanes share dates and room, who's coming,
  contribute time, and check and send ("a request, not a commitment"; no profile confirms the email). The steward sees which
  way a request came in.
- The "Life here" screen is gone from the booking: an "About Protopia" link on every screen instead, for anyone who wants to
  read more. The agreements stay at Finish booking, after the steward says yes and before the deposit (Sonia still to confirm).
- Finish booking: with an account the stay shows on Home; with no profile, "You're coming!" offers a profile with name and
  email filled in, or staying a guest.
- The proposal page is now version 4 with the same two ways in. It also moves "What are you curious about?" from first
  onboarding (now four screens) to the profile, as discussed; two new open questions there: where the agreements go, and
  curious on the profile only. The board's onboarding row still shows the curious screen.

## 27 Nov, later: a private link instead of "confirm your email"

- Decided with Sonia: nobody has to sign up, and booking never stops to confirm an email. Everyone who books lands in
  MyCoNet's admin side with a placeholder profile; claiming it makes an account; agreeing to be visible to other members
  makes a full member (its own switch).
- With no profile, the "We got your request" email links to a private page for that request. Opening it confirms the email.
  There they review and change the request until the steward answers, then accept the agreements, pay and claim a profile
  ("Make this your profile"), all without an account. Lost link: a new one by email. The page shows only what they entered.
  Invites to the other people coming go out once the link has been opened; the steward sees whether it has been.
- Research behind it: Baymard (offer an account after the order, not before), the common "verify when it matters" advice for
  sign-ups, and Booking.com's manage-booking without an account (booking number and PIN from the confirmation email).
- Board: the booking and Finish booking rows show the private link and the three levels. Proposal page: version 5.
- Open: how "full member = visible to members" sits with "member at deposit paid".
- Then the board's first-onboarding row, redrawn as an app: Welcome (Sign up, Sign in, Look around), sign up with name,
  email and password only (no photo, no phone), check your email, photo and one line on one screen, what you're up to,
  archetype and where based, and "You're in" with a "Show me to other members" switch, off until they choose. "What are you
  curious about?" moved to the deeper row, next to the values. Proposal page: version 6.

## 27 Nov, later: walking every path as a guest, and what isn't collected

Proposal page version 7 adds "Walking it as a guest": nine paths played by made-up people (book with no profile; book
again a year later; book for two from Alban's link; nothing free; declined and cancelled; join online and never book;
plan a stay later; the old website form; claim the profile), each step marked kept today, a new field already in the
proposal, or a gap. Checked against the database as of v4.148 (migrations read, nothing run on live data).

What isn't collected, even with the proposal:
- A stay record next to the room booking: `bookings` holds only room, dates, status and one note, and needs a
  signed-in member and a room. Module A's people, hours, phone, source, private link, agreements, payment, arrival
  details and stage need their own record, one that can exist before it has a room (the waiting list).
- Where people come from: no `invited_by` or source is kept anywhere, though the platform says it tracks who brought
  who in. Read it from the link, never ask.
- Everyone on the stay: only the booker would get the 48-hour form; each person with an email should.
- Children; what someone wants when nothing is free; steward notes and decline/cancel reasons; matching a returning
  guest by email (only after the new private link is opened); "Keep me posted" for guests who never make a profile;
  anything at the end of a stay; visibility as its own field (v4.118's `approved` is an admin's flag, not the
  person's choice); the old Wix form's answers; how long personal data is kept.
- New decisions on the page: children, Keep me posted on "You're coming!", an end-of-stay note, retention, and
  whether local law needs guests' ID details (not checked).

## 27 Nov, later: the walkthrough's gaps added to the proposal

Sonia said yes to adding them. Proposal page version 8 and the Miro board ("Questions by screen") now have:
- Where someone came from, read from the link and never asked: the booking link's channel or sender (stay and
  placeholder), and the member who shared an invite link (profile). Board: Welcome and No profile cards.
- "Nothing I want is free" asks one line (kind of room, budget, flexible dates); the request exists without a room.
- "How many people" asks about children and their ages; every person gets their own placeholder.
- A returning guest is joined to their placeholder by email once the new private link is opened; the steward sees
  "stayed before".
- A steward's side in module A: the stay's stage, notes for stewards only (what was said, why declined or cancelled,
  refund), and adding a stay by hand with the same fields for the old website form.
- "Keep me posted" on "You're coming!" as well as the profile.
- The 48-hour form goes to each person on the stay with an email.
- A "When they leave" step: how was it, would you come back, may we quote you.
- Visibility as the person's own field, apart from the admins' `approved`.
- Board: a blue "One stay record" card in the request row, and a sticky asking how long to keep personal data.
Still open: how long to keep a guest's phone, emergency contact and declined requests; whether local law needs guests'
ID details (not checked).

## 28 Nov: end-to-end review, seeing payments, and the build plan

Proposal page version 10 (artifact version 9):
- "Three ways in" brought up to date with the walkthrough additions (it still had the old steps). Module C's skills
  question now uses Sonia's wording from core PR #182, "What are the areas you have experience with?".
- **End to end:** works: nobody pushed to sign up, each question asked once, the steward decides stays not people.
  For the build: bot protection and limits on the public booking link; signing up with an email that already has a
  placeholder must send a claim link; two requests for the same nights (warn until the hold is decided); nothing runs
  on a schedule yet (no cron in the Worker); the steward sets the final total; WhatsApp numbers with country code;
  companions wait on the booker opening the link. To decide: which agreements per kind of stay (the board's older notes
  list four: lease, work-trade, Community Agreements, jungle compliance), member at deposit vs visible, values online.
- **Payments:** Wise's balance webhooks are for its partner integrations, and a personal token can't read statements
  except for accounts based in the US, Canada, Australia, New Zealand, Singapore or Malaysia (docs.wise.com, read 28 Nov).
  Proposed: a reference per stay; Alban's Gmail forwards Wise's "you received" emails to a payments address handled by a
  Cloudflare Email Worker, which marks the stay "Wise says received"; a steward taps Checked; a morning summary of
  matched, unmatched and "I paid" with nothing seen. Stopgap: a daily agent with Gmail access. Needs: a domain with DNS
  on Cloudflare (tribesplatform.app's is at SiteGround), one real Wise email, where the Wise account is based.
- **Build plan:** settle core-vs-Protopia (proposed: core behind two switches) and the blocking decisions, wait for
  core #181 and #182; then 1 join at once, 2 profile fields, 3 the stay record (1–3 in parallel), 4 the stay request and
  5 the steward's side (parallel after 3), 6 finish booking, 7 a jobs Worker (Wise email reader and daily timer),
  8 before arrival and the last day, 9 the website points to MyCoNet. Board: the Payment card updated.

## 28 Nov, later: decided, Protopia first, then core

Sonia: "first protopia, then we push as it is updated". Each build step is made in core's files behind a switch only
Protopia turns on (as the design review ran), logged as a **core exception** in `instance/LOCAL-CHANGES.md`, and sent
upstream with `npm run upstream` once it works on Protopia, switched off for other communities. The Core drift check
stays red meanwhile, so each step goes upstream soon. Proposal page version 11; a dated line in the myconet hub's
Timeline in Sonia's brain.

## 28 Nov, later: ways to let an agent into the Protopia inbox

Proposal page version 12. Ranked (looked up 28 Nov):
1. **Forward only Wise's "you received" emails** with a Gmail filter to a payments address read by a Cloudflare
   Email Worker: the agent never sees the rest of the inbox. Needs a domain with DNS on Cloudflare.
2. **A Google Apps Script inside the Protopia account**, run daily, sending only the payment facts to MyCoNet: no
   password leaves Google, no app review (consumer limit: 90 minutes of timed runs a day).
3. **Claude's Gmail connector** signed into the Protopia Google account plus a scheduled task: no code, this week;
   read-only, but that Claude account sees the whole inbox. The stopgap.
4. Not worth it: our own Gmail API app (restricted scope: 7-day tokens in testing, Google's review to publish), IMAP
   with an app password (whole mailbox, discouraged). Zapier/Make/n8n work but add a third reader and a subscription.
Also: build steps 1 (join at once) and 2 (profile fields) proposed as sessions; a session started to draft the
Community Agreements from the Community Lab X template in Sonia's Notion.

## 28 Nov, later: the proposal follows the board's own flow

Sonia: "we should base this on miro board we created, look at the bottom too". Read the board's flow at the bottom
(Discovery, Application, Evaluation, Confirming booking, 48 hours, Arrival) and the "Carried over" frame, wrote the
differences out for her, and applied what she approved. Proposal page version 13; board frame "Questions by screen".
- Words: "Protopia Portal" and "your Protopia Portal account" on everything people read, never MyCoNet (Sonia).
- Booking asks "Tell us about yourself" (same field as onboarding's "What are you up to") and "Show my profile to other
  members?" on the details screen. Dates and room stay first (Sonia).
- Calls: a Google Meet booking link (Sonia; the board notes Alban's paid Google Calendar booking page).
- Finish booking is eight steps: check your answers (with "Create your Protopia Portal account?"), confirm room
  ("changes wanted" goes back to the picker), confirm volunteer hours, agreements (kept before payment), payment,
  "I paid" with a screenshot, "Almost booked!", then "You're coming!" once a steward has checked the payment.
- Payment page: full amount; deposit ($500 or 50%, whichever is less) or the whole stay; balance due before arrival;
  the stay's reference; Wise details with copy buttons and a QR code; PayPal, Revolut, the Costa Rica account and cash
  as the board lists them, checked by hand.
- Payment check: the Protopia inbox forwards only Wise's "you received" emails to a separate payments mailbox; a Google
  Apps Script there sends amount, sender and reference to the portal hourly; the stay shows what Wise received; a
  steward taps Checked. Morning summary in Admin and by email. (Replaces the Cloudflare email reader: no domain needed.)
- Arrival added: welcome, orientation tour, settling in, WhatsApp group and portal access.
- Board: a new row "The private link and the payment check" (the private link, three levels, Protopia is told, the
  payment check, morning summary); the frame grew one row, so "Carried over from the old sections" moved down 832 to
  make room, with everything in it. 17 items created, nothing deleted.
Next, for Sonia's review in text first: every message (short, with a portal link), and the admin side (Applications
and Bookings redesigned around stays).

## 28 Nov, later: corrections from Sonia, and the build starts

- **Ways to pay, corrected.** The page and board said guests pay by "Wise, PayPal, Revolut, the Costa Rica account or
  cash". That came from a summary card written on 25 Nov; its source is the 19 Nov meeting note, which says the
  *finance ledger* tracks income and expenses across those channels, not that guests may pay for stays with them. The
  18 Nov hospitality meeting names only Wise. Page (version 14) and board now say Wise only, with "which other ways?"
  as a question for Alban; the carried-over card is reworded as that question.
- **Only admins approve** (Sonia): confirming or declining a stay and marking a payment checked. The hospitality lead
  sees every stay and writes notes, and can't approve.
- **One phone screen at a time** (Sonia): onboarding and booking are phone-first, each step fits the screen, one
  question or small group, one line of help, one main button.
- "Three ways in" renamed "Where people start".
- Added to the page: "Every message" (11 to guests, 6 to the team; subject says what happened, three lines, one button
  to the portal) and "The admin side: Stays" (Today, Pipeline, a stay's page with its log, Calendar with holds,
  Arrivals, People; replaces Admin › Applications and the room requests in Bookings). Board: two blue cards.
- **Build started** (Sonia: "ok, build it"): two sessions, each in its own worktree from `main`: step 1, join at
  once (module B, the visibility switch, invited-by), and step 2, the new profile fields. Step 3 (the stay record)
  waits for core draft PR #181 (calendar and prices). Core #180 and #182 are merged.
- The Community Agreements session put draft v0.2 in Sonia's Notion (private); its two log commits are on
  `claude/community-agreements-6f2805`, unpushed.

## 28 Nov, night: Sonia's go-ahead, and how the build runs while she sleeps

Sonia: "let's drive this to fruition ... i need you to push it by yourself. you shouldnt ask for anything ... use your
best judgment", then to "May I merge, apply migrations to the live database and deploy overnight?": **"Yes, go live"**.
- Going live, as told to her: profile fields switched on; instant joining live but switched off until she has tried it;
  core PR #181 (stay calendar, prices, only admins approve) shipped by its own session, which was waiting on her yes.
- Sessions: step 1 join at once; step 2 profile fields; steps 3–6 Stays (record, admin, request, finish booking), one
  session because it is one module. None merges or deploys by itself: the planning session lets one go live at a time.
- Decided with best judgment (on the proposal page, version 15, for her to overrule): values at booking not at joining;
  "joining member" keeps its name; member = deposit checked and has an account; a request holds no room, a confirmed
  stay holds it 3 days; health dropped, gender only for dorm beds; second person name and email; phone and emergency
  contact deleted 12 months after a stay, declined requests after 6.
- Access checked (no values printed): GitHub push on both repos; Bitwarden unlocked; Protopia's Cloudflare deploy
  token and Supabase token both answer (72 migrations applied, newest 20261229000000). The Worker has no
  email-sending secret: stays emails get their own, `STAYS_SMTP_PASSWORD` (Protopia's Gmail app password, in
  Bitwarden), set when that part goes live; `MEETINGS_SMTP_PASSWORD` stays unset. No Turnstile widget yet; no cron.
- Waiting on Sonia or Alban, none blocking: Wise details for the payment page; a real Wise email and the payments
  mailbox; Alban's Google Meet booking link; the Community Agreements text; which inbox sends and receives
  (config says protopiaregenhood@gmail.com, the board says protopiacr@gmail.com).
- 06:20 UTC: **v4.150.0 live** (core PR #181, the stay calendar with prices, estimate and admins-only approval;
  its session applied the migration and deployed; `/`, `/amenities`, `/join`, `/members`, `/home` answer 200).
  Step 1 (#224) and step 2 (#225) are open as draft intent PRs while their code is written. Payment page changed to
  the Wise payment link admins already make per deposit (18 Nov hospitality meeting), bank details only as fallback.
