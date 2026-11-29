# Protopia: local changes

Changes made only for Protopia, not sent to MyCoNet core. One entry per change, newest first.
Mark an edit to a file outside `instance/` as **core exception**: the Core drift check fails until
it's moved into core or undone. Core releases and deploys stay in `instance/log.md`.

<!-- ## YYYY-MM-DD — Short title (who)
- What: …
- Why only here: …
- Files: `instance/…`
- Core later? yes / no / maybe -->

_No local changes yet: as of 2026-11-16 everything outside `instance/` matches core v4.18.1._
- Instance: `"design": "v4"` in instance/config.jsonc — Sonia's v4 look on for Protopia (Oscar, 2026-11-19).

## 2026-11-29 — Core exceptions sent to core (Claude, for Sonia)
- What: everything below marked **core exception** up to main 5426f277 (#284) is made general and sent to core (regen-Tribe/myconet#195, PR #287) as one
  PR (instance/log/2026-11-29-core-exceptions-upstream.md). Here only: `stays.sheetName` in `instance/config.jsonc`,
  screenshots under `instance/design/screenshots/`. Remove the core-exception entries once core releases it and
  this repo takes the update.

## 2026-11-29 — Pay with your name in the reference (Claude, for Sonia) · **core exception**
- What: Finish booking asks guests to write their full name in Wise's reference (Copy gives `PROTO-4821 Maya Rivers`);
  the payments reader matches a payment with no code by the guest's name and the amount, and the team's email says so.
  Behind `"stays"`; no migration. Decision #130.
- Why: Sonia, 29 Nov: about 20 people a month, so make it accessible; a name is remembered, a code has to be copied.
- Files: `web/src/modules/m20-stays/{lib/incoming.ts,lib/messages.ts,book/FinishFlow.tsx,README.md}`, `design/decisions.md`, `changes/pay-by-name.md`.

## 2026-11-29 — Stays: extra charges for food, laundry and more (Claude, for Sonia) · **core exception**
- What: `stay_charges` (migration 20270117000000, not applied): food / laundry / other charges per stay, added in Deal
  and payment (food presets from `stays.food.perDay`), counted in Still to pay everywhere; paid through ordinary
  payments. Behind `"stays"`.
- Files: `supabase/migrations/20270117000000_stay_charges.sql`, `web/src/modules/m20-stays/lib/{deal,types}.ts`,
  `web/src/modules/m20-stays/admin/{StayPage.tsx,admin-server.ts,contacts-server.ts}`,
  `web/src/modules/m20-stays/book/{private-server.ts,StayStatus.tsx,FinishFlow.tsx}`,
  `web/src/app/api/stays/{daily,admin/[id]/send-link}/route.ts`, `web/src/modules/m20-stays/stays-admin.css`,
  `web/src/modules/m20-stays/README.md`, `changes/stay-extra-charges.md`.

## 2026-11-29 — Bookings' Calendar scrolls sideways to later dates (Claude, for Sonia) · **core exception**
- What: the Calendar shows three months from the chosen one at a fixed width per night, scrolls sideways with the
  room names pinned, and opens on today; later months are marked in the header. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/admin/{CalendarBoard.tsx,SheetViews.tsx}`, `web/src/modules/m20-stays/{sheets.css,README.md}`,
  `changes/bookings-calendar-scroll.md`.

## 2026-11-29 — Work-trade lists who's here and coming with their hours; the side panel says Work-trade (Claude, for Sonia) · **core exception**
- What: Bookings › Work-trade grouped Here now · Coming · Asking with hours a week; admins set hours in the row or add
  a booked stay with none (`stays.hours_per_week`, logged). The side panel's section is Work-trade. Behind `"stays"`;
  no migration.
- Files: `web/src/modules/m20-stays/admin/{WorkTrade,StaysAdminPage,PersonPanel}.tsx`, `web/src/modules/m20-stays/sheets.css`,
  `web/src/modules/m20-stays/README.md`, `changes/work-trade-list.md`.

## 2026-11-28 — People: hours and food, every field in the side panel, one word per idea (Claude, for Sonia) · **core exception**
- What: Hours a week and Food in People's grid (20+ hours cover the bed, food $20 a day, in To be paid until a total
  is set); Team view and Alban's sheet; Name and Status pinned; the action only when there is one; "not recorded"
  instead of 0; someone marked On site with no stay is listed; the side panel lists every field. Words: Staying → On
  site, the team's Confirm → Approve, Status not Stage, one list of log labels; LEXICON updated. Behind `"stays"`; no
  migration. Decision #129.
- Files: `web/src/modules/m20-stays/{lib/work-trade.ts,lib/event-words.ts,lib/agreements.ts,lib/stages.ts,lib/messages.ts,lib/my-stay.ts,lib/server.ts}`,
  `web/src/modules/m20-stays/admin/{SheetTable.tsx,ContactsTable.tsx,PersonPanel.tsx,StayPage.tsx,contacts-server.ts,status-ui.ts,next-action.ts,LogList.tsx,PipelineBoard.tsx,SheetViews.tsx,AddStay.tsx}`,
  `web/src/modules/m20-stays/book/{BookFlow.tsx,FinishFlow.tsx,StayStatus.tsx}`, `web/src/modules/m20-stays/{sheets.css,panel.css,README.md}`,
  `web/src/app/book/page.tsx`, `web/src/app/api/stays/link/[token]/account/route.ts`, `LEXICON.md`, `design/decisions.md`,
  `design/screenshots/people-hours-food-2026-11-29/`, `changes/people-work-trade-words.md`.

## 2026-11-29 — Your stay keeps the portal's menu when signed in; its progress bar colours again (Claude, for Sonia) · **core exception**
- What: signed in, `/stay/<token>` renders inside AppShell instead of the bare StaysShell; `/book`, `/stay/lost` and
  visitors keep the bare layout. The private page's finished bars are dark again (a CSS rule lost with the step names).
  Behind `"stays"`; no migration. Decision #131.
- Files: `web/src/core/components/shell/AppShell.tsx`, `web/src/app/stay/[token]/page.tsx`,
  `web/src/modules/m20-stays/book/PrivateStay.tsx`, `web/src/modules/m20-stays/book.css`, `design/decisions.md`,
  `changes/stay-page-menu.md`.

## 2026-11-28 — Work-trade in the price: 20 h a week = a dorm bed, food $20 a day (Claude, for Sonia) · **core exception**
- What: the estimate everywhere (wizard, private page, Admin's stay page, emails) takes a dorm bed off for 20+ hours a
  week and adds food at $20 a day; a dorm bed costs only the food. The stays notes say so. No migration. Decision #128.
- Files: `web/src/modules/m20-stays/lib/{work-trade.ts,email-facts.ts}`, `web/src/modules/m20-stays/book/{BookFlow,StayStatus}.tsx`,
  `web/src/modules/m20-stays/admin/StayPage.tsx`, `instance/config.jsonc`, `design/decisions.md`, `changes/work-trade-price.md`.

## 2026-11-28 — Stay emails: logo and place photo back, buttons answer at once (Claude, for Sonia) · **core exception**
- What: the emails' images come through the portal's own `/email-img/…` (only the mark and places' photos from the
  `branding` bucket); the stay routes send their emails after the response, so I paid and Checked answer at once.
  Behind `"stays"`; no migration.
- Files: `web/src/app/email-img/[...path]/route.ts`, `web/src/modules/m20-stays/lib/{email-images.ts,email-layout.ts,mail.ts,notify.ts,incoming.ts}`,
  `web/src/app/api/stays/{request,daily,link/[token]/{paid,cancel,update,finish}}/route.ts`, `web/src/modules/m20-stays/README.md`,
  `instance/scripts/stay-emails-preview.ts`, `changes/stay-emails-images-fast.md`.

## 2026-11-28 — Booking asks for WhatsApp when the number on file can't be used (Claude, for Sonia) · **core exception**
- What: signed in with a number on file but no country code, the wizard skipped the WhatsApp screen and Send request
  then refused it with no box to fix it. The screen is skipped only for a whole +number. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/book/BookFlow.tsx`, `changes/known-phone.md`.

## 2026-11-28 — Booking: More about it month by month; "available", never "free" (Claude, for Sonia) · **core exception**
- What: the calendar under a place goes month by month (a year ahead); places and tools say "available" (and
  "booked") instead of "free"/"taken" on the stays screens, emails, Admin and Resources' badges; LEXICON says so.
  No migration. Decision #124.
- Files: `LEXICON.md`, `web/src/modules/m20-stays/book/{places.tsx,kinds.ts,BookFlow.tsx,StayStatus.tsx}`,
  `web/src/modules/m20-stays/{book.css,README.md}`, `web/src/modules/m20-stays/lib/{messages.ts,input.ts}`,
  `web/src/modules/m20-stays/admin/{CalendarBoard,StayPage,StaysAdminPage,PersonPanel,ContactsTable,AddStay}.tsx`,
  `web/src/app/api/stays/daily/route.ts`, `web/src/modules/m15-bookings/{StayCalendar,BookingsV4,BookingsClient,ItemModal}.tsx`,
  `design/decisions.md`, `design/screenshots/available-months-2026-11-28/`, `changes/available-months.md`.

## 2026-11-29 — Bookings: work-trade, Arriving & leaving, rows with what the day needs (Claude, for Sonia) · **core exception**
- What: Sonia's review of Admin › Bookings (decision #125, LEXICON). Contributions is **Work-trade** (tab, empty state,
  the stay page's section, the team email's row; `?view=contributions` still works); the Arrivals tab is **Arriving &
  leaving** (`?view=arrivals`), one row per stay with date and arrival time, room, nights, still to pay, WhatsApp, and
  for leavers whether the next guest arrives the same day; diet only when given. Behind `"stays"`; no migration.
- Files: `LEXICON.md`, `design/decisions.md`, `web/src/modules/m20-stays/admin/{ComingGoing,WorkTrade,StaysAdminPage,StayPage}.tsx`,
  `web/src/modules/m20-stays/{stays-admin,sheets}.css`, `web/src/modules/m20-stays/lib/messages.ts`,
  `web/src/modules/m20-stays/README.md`, `web/src/app/admin/{bookings,stays}/page.tsx`, `changes/bookings-work-trade.md`.

## 2026-11-28 — Finish booking: a saved copy of the agreements (Claude, for Sonia) · **core exception**
- What: the token lost access, GitHub said 404, and guests skipped the stay agreement and agreed to "draft". Sonia:
  "Yes, add the fallback". Every good read saves the note's text; a failed read uses it (same version); the team gets
  one email a day per note. Behind `"stays"`. **Core migration** `20270116000000_stays_agreement_copies.sql`: not
  applied, to apply before deploying.
- Files: `supabase/migrations/20270116000000_stays_agreement_copies.sql`, `supabase/tests/agreement-copies-boundary.sql`,
  `web/src/modules/m20-stays/lib/{agreement-copies.ts,agreements.ts,mail.ts,messages.ts}`,
  `web/src/modules/m20-stays/README.md`, `changes/agreements-saved-copy.md`.

## 2026-11-29 — People's side panel in the stay page's sections (Claude, for Sonia) · **core exception**
- What: `PersonPanel` shows Open stay page first, then About them · Contact · Accommodation · Volunteering · Deal and
  payment · Next step, compact, read from the stay page's own API; the row's short facts while it loads. Behind
  `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/admin/PersonPanel.tsx`, `web/src/modules/m20-stays/panel.css`,
  `web/src/modules/m20-stays/README.md`, `changes/person-panel-sections.md`.

## 2026-11-28 — Booking gaps: sharing carried over, step names, Add a stay's WhatsApp, cancelled page (Claude, for Sonia) · **core exception**
- What: the booking's Who sees you becomes the account's show_to_members; joining at once turns it on when someone
  joins, with "Choose what's shared" beside the switch; step names on the desktop progress bar; PhoneField in Admin ›
  Add a stay; the cancel question goes once cancelled. No migration (the column default stays false). Decision #126.
- Files: `web/src/app/api/stays/link/[token]/account/route.ts`, `web/src/modules/m05-join/{JoinNow.tsx,join-now.css}`,
  `web/src/core/lib/who-sees.ts`, `web/src/modules/m20-stays/book/{BookFlow,StayStatus,PhoneField}.tsx`,
  `web/src/modules/m20-stays/book/phone-field.css`, `web/src/modules/m20-stays/{book.css,stays-admin.css}`,
  `web/src/modules/m20-stays/admin/AddStay.tsx`, `design/decisions.md`, `design/screenshots/booking-gaps-2026-11-28/`,
  `changes/booking-gaps.md`.

## 2026-11-28 — Stay page on a phone: Log without a scroll box, values clear of the assistant button, Stayed before as a row (Claude, for Sonia) · **core exception**
- What: from the planning session's 375px check of `/admin/stays/<id>`. The Log shows the newest 5 with Show all
  (no inner scroll); on a phone the label column is at most 36% so values sit clear of the round assistant button;
  Stayed before is a normal row. Behind `"stays"`; no migration; the shell's button is unchanged.
- Files: `web/src/modules/m20-stays/admin/StayPage.tsx`, `web/src/modules/m20-stays/stays-admin.css`,
  `changes/stay-page-mobile.md`.

## 2026-11-28 — Finish booking on a phone: values in one column, WhatsApp like the booking form (Claude, for Sonia) · **core exception**
- What: under 480px the values in How we live here are one column, title and first sentence with More for the rest.
  Check your answers uses the wizard's country-code picker and "I don't have WhatsApp" box (saved as
  `answers.no_whatsapp`). Behind `"stays"`; no migration. Decision #123.
- Files: `web/src/modules/m20-stays/book/{AgreementText.tsx,FinishFlow.tsx}`, `web/src/modules/m20-stays/agreements.css`,
  `web/src/app/api/stays/link/[token]/finish/route.ts`, `design/decisions.md`,
  `design/screenshots/finish-mobile-2026-11-28/`, `changes/finish-mobile.md`.

## 2026-11-28 — Stay team emails go to the shared inbox (Claude, for Sonia) · **core exception**
- What: a new `stays.teamEmail` setting (one address or a list → `STAYS_TEAM_EMAIL`). When set, every team email (new
  request, "I paid", changes wanted, cancelled, a hold that ran out, the morning summary, Wise received) goes only
  there; when empty, every admin and the hospitality lead(s) as before. Protopia sets it to its shared Gmail
  (protopiaregenhood@gmail.com), so the whole-journey test and real bookings stay out of people's own inboxes (Sonia,
  28 Nov: "let's just use protopiaregenhood for now"). Behind `"stays"`; no migration, no secret.
- Files: `instance/config.jsonc`, `web/scripts/instance.mjs`, `web/src/modules/m20-stays/lib/mail.ts`,
  `web/src/modules/m20-stays/README.md`, `changes/stay-team-email.md`.

## 2026-11-28 — Stay emails reach the inbox again (Claude, for Sonia) · **core exception**
- What: the guest's "Confirmed: … Finish booking" email in the new layout (#262) went to Gmail's Spam. The layout no
  longer has a hidden preview line, images from another host than the portal (logo, place photo on Supabase storage)
  or a second link in the footer. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/lib/{email-layout.ts,messages.ts}`, `web/src/modules/m20-stays/README.md`,
  `design/screenshots/stay-emails-2026-11-28/`, `changes/stay-emails-spam.md`.

## 2026-11-28 — Stay page: errors by their button, a warning before Confirm, fresh after Save (Claude, for Sonia) · **core exception**
- What: from the planning session's live test on test stay PROTO-3910. An action's error shows beside its button and
  scrolls into view; Confirm warns and is disabled when the room is already booked on those nights, with Change room
  or dates right there; the page reads the stay again after each action (new `GET /api/stays/admin/[id]`) instead of
  `router.refresh()` or a full reload, keeping the forms. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/admin/{StayPage.tsx,admin-server.ts}`, `web/src/modules/m20-stays/stays-admin.css`,
  `web/src/app/api/stays/admin/[id]/route.ts`, `changes/stay-page-errors.md`.

## 2026-11-28 — Finish booking: log why the agreements didn't load; label Check your answers (Claude, for Sonia) · **core exception**
- What: the coordinator's live test showed the agreements fallback with no log. The read in `lib/agreements.ts` now
  logs GitHub's status, message and wanted permissions (never the token), and doesn't keep a failed read. "Check your
  answers" labels its three boxes. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/lib/agreements.ts`, `web/src/modules/m20-stays/book/FinishFlow.tsx`,
  `changes/agreements-read-log.md`, `design/screenshots/finish-answers-labels-2026-11-28/`.

## 2026-11-28 — The guest's private page: one look in every state (Claude, for Sonia) · **core exception**
- What: the confirmed, almost booked, you're coming, here, thank you, waiting list and cancelled states get the
  request-sent page's look (summary card, reference, journey) with one main action each (Finish booking by <date>, Pay
  the rest, Ask for other dates). `RequestSent.tsx` becomes `StayStatus.tsx`; `PrivateStay.tsx` only routes. Decision
  #122. `FinishFlow.tsx` untouched. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/book/{StayStatus.tsx (was RequestSent.tsx),PrivateStay.tsx}`,
  `web/src/modules/m20-stays/{book.css,README.md,lib/stages.ts,lib/messages.ts,lib/my-stay.ts}` (comments),
  `design/decisions.md` (#122), `changes/stay-page-states.md`.

## 2026-11-28 — Booking on a desktop: place photos keep their shape, more margin (Claude, for Sonia) · **core exception**
- What: Sonia: "we dont want them horizontal in dimensions / change the ratio of height and width to what it was before /
  … maintain more margin for the whole booking wizard on desktop". Photos 16:10 again; the place step's width follows
  the screen's height; the wizard at most 1080px. Decision #121. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/book.css`, `design/decisions.md` (#121), `changes/wizard-card-ratio.md`.

## 2026-11-28 — Booking: a photo of you on Tell us about yourself (Claude, for Sonia) · **core exception**
- What: Sonia: "also on the same slide add an option to add a photo". Optional; private with the stay without an
  account (the team reads by signed link), the profile photo when signed in or once they make their account. Behind
  `"stays"`. **Core migration** `20270114000100_stay_photos.sql` (bucket `stay-photos`, `stay_people.photo_path`):
  not applied, to apply at go-live.
- Files: `supabase/migrations/20270114000100_stay_photos.sql`, `supabase/tests/stay-photos-boundary.sql`,
  `web/src/modules/m20-stays/book/{PhotoPick.tsx,BookFlow.tsx,book-server.ts}`, `web/src/modules/m20-stays/lib/photo.ts`,
  `web/src/modules/m20-stays/admin/{admin-server.ts,contacts-server.ts,StayPage.tsx}`,
  `web/src/modules/m20-stays/{book.css,stays-admin.css,README.md}`, `web/src/app/api/stays/request/route.ts`,
  `web/src/app/api/stays/link/[token]/account/route.ts`, `changes/stay-photo.md`.

## 2026-11-28 — Finish booking shows the whole agreements, from the second brain (Claude, for Sonia) · **core exception**
- What: Sonia: "we should display the whole thing to read among the contract". Finish booking's Your room and Your
  hours become **Your stay** (the stay agreement's summary filled in); the agreements become **How we live here** (the
  values as cards, then the Community Agreements v0.5) and **Your stay agreement** (the template v0.2's terms, one "I
  agree" for both). Both texts are read live from the second brain and both versions are kept with the stay. Food at
  USD 20 a day for people who don't pay for accommodation (`stays.food`). Behind `"stays"`; no migration.
- Files: `instance/config.jsonc` (`stays.agreements.note`, `.stayNote`, `stays.food`), `web/scripts/instance.mjs`,
  `web/src/modules/m20-stays/{lib/agreements.ts,lib/config.ts,book/AgreementText.tsx,book/FinishFlow.tsx,book/private-server.ts,agreements.css,README.md}`,
  `web/src/app/api/stays/link/[token]/finish/route.ts`, `changes/stay-agreements.md`.
- Core later? yes, with the rest of Stays.

## 2026-11-28 — Booking step 1 on a desktop: scrolls, three a row, fits the screen; clear card names (Claude, for Sonia) · **core exception**
- What: Sonia's live test: "i cannot scroll down / also make it 3 each row / fully visible on the page without
  scrolling / … make it clear 'Private rooms' 'Female dorm bed'". On a desktop the page scrolls with Back and Continue
  pinned; step 1 is three a row sized from the screen's height; grouped cards say "Private rooms", "Female dorm bed".
  Then Sonia's next round (decision #120): free nights in More about it, desk and private-bathroom tags, centred
  steps, circle seals, a v4 ComboBox with flags for the country code, "I don't have WhatsApp" through to the stay page,
  People and the emails, both about-you questions required, the request-sent page in the wizard's look with a next step
  (Explore / Go back to the portal), and Your stay's tag in guest words (Waiting for approval…). Decisions
  #119, #120. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/book/{BookFlow.tsx,kinds.ts,places.tsx,PhoneField.tsx,PrivateStay.tsx,
  private-server.ts,book-server.ts,RequestSent.tsx,SummaryCard.tsx}`, `web/src/modules/m20-stays/{book.css,README.md,
  lib/messages.ts,lib/input.ts,lib/types.ts,lib/show.ts,admin/next-action.ts,admin/ContactsTable.tsx,
  admin/contacts-server.ts,admin/StayPage.tsx,StayButtons.tsx,stay-buttons.css,lib/my-stay.ts}`,
  `web/src/app/api/stays/request/route.ts`, `web/src/app/stay/[token]/page.tsx`,
  `web/src/core/components/v4/{ComboBox.tsx,combobox.css}`, `web/src/modules/m15-bookings/lib/inventory.ts`,
  `design/decisions.md` (#119, #120), `changes/wizard-step1-fit.md`.

## 2026-11-28 — Two stays can share a room (Claude, for Sonia) · **core exception**
- What: follow-up to "A stay and its bed stay in step". When several stays share one room booking, Not coming, Declined
  or Departed early by one of them keeps the room for the others; a room moved in Bookings reaches every stay on it.
  The Departed-early log line says the real day. Migration `20270114000000_stays_shared_beds.sql` (not applied).
- Files: `supabase/migrations/20270114000000_stays_shared_beds.sql`, `supabase/tests/tiers-boundary.sql`,
  `web/src/app/api/stays/{daily/route.ts,link/[token]/cancel/route.ts}`, `changes/stays-shared-beds.md`.

## 2026-11-28 — People shows what needs action first (Claude, for Sonia) · **core exception**
- What: People's default order is by what needs action: Applied, the ones waiting on money, Fully paid, Ready to arrive,
  Staying, the closed ones last; within each, what's due now first. Group by status uses the same order.
- Files: `web/src/modules/m20-stays/admin/{status-ui.ts,ContactsTable.tsx,SheetTable.tsx}`, `changes/people-action-order.md`.

## 2026-11-28 — A count of stay requests beside People in the menu (Claude, for Sonia) · **core exception**
- What: Sonia: "where would Alban see the new applications in the left nav bar?" … "Yes, add it". Behind `"stays"`: the
  menu's People item counts the stay requests at Applied (the top of People's "Applications to review"), for admins and
  the hospitality lead; slim rail and phone menu too. The admins' next step says "N stay requests" → People. No migration.
- Files: `web/src/modules/m20-stays/lib/review-count.ts`, `web/src/core/lib/menu-server.ts`,
  `web/src/core/components/shell/MenuV4.tsx`, `changes/people-badge.md`.

## 2026-11-28 — Stay emails: one layout with a summary of the stay (Claude, for Sonia) · **core exception**
- What: Sonia: "let's improve the formatting of the emails". Every stay email (to guests and the team) uses one
  email-safe layout: logo, headline, a summary card (place photo, dates, nights, who's coming, reference, estimate),
  one button, what happens next, a footer; plain-text part for each. Subjects carry place, dates and reference. Two new
  guest emails: "Almost booked" after "I paid", and "Your stay is cancelled" when they cancel. The team's new-request
  email offers Call · Text when the guest has no WhatsApp (`answers.no_whatsapp`, from the wizard PR). The team's
  emails are the same family made to act fast: facts first, one action (Check payment…), the WhatsApp/call link. Behind
  `"stays"`; no migration, no new secret.
- Files: `web/src/modules/m20-stays/lib/{email-layout.ts,email-facts.ts,messages.ts,mail.ts,notify.ts,incoming.ts}`,
  `web/src/app/api/stays/link/[token]/{paid,cancel}/route.ts`, `web/src/modules/m20-stays/README.md`,
  `changes/stay-emails-layout.md`, `instance/scripts/stay-emails-preview.ts`, `design/screenshots/stay-emails-2026-11-28/`.

## 2026-11-28 — Booking: each glass house its own card (Claude, for Sonia) · **core exception**
- What: Sonia: "glass houses should show up as separate rooms". A kind of whole places (any place tagged `cabin`) is one
  card per place, booked as itself (its photo, description, price, calendar); shared kinds stay grouped. The team email
  names the house. Behind `"stays"`; no migration. Data: Glass house 1 has no `cabin` tag (Glass house 2 has); it's
  treated as whole through its kind, and adding the tag in Manage places would make the data match.
- Files: `web/src/modules/m20-stays/book/{kinds.ts,BookFlow.tsx}`, `web/src/app/api/stays/request/route.ts`,
  `web/src/modules/m20-stays/{lib/messages.ts,README.md}`, `changes/whole-places.md`.

## 2026-11-29 — Edit profile: one field layout, nicer boxes, the eye on every tab (Claude, for Sonia) · **core exception**
- What: every field is label → hint → box (a `Field` part), sentence-case labels, one 48px box with a pale fill and
  hairline, a green ring while typing; parts of a tab get a heading (Signs, What can you offer?…); offers, requests
  and travel plans are one pale card each. The section eye says "Who sees this: Members ▾". Your own profile page
  shows what members see first, then "Just for you" (Only me sections, what's missing, You and Protopia). `"sectionVisibility": true`.
  Decision #134. No migration (20270111000000 is already applied); the database switch is flipped with the deploy.
- Files: `web/src/app/profile/edit/page.tsx`, `web/src/modules/m01-network/{profile-review.css,section-eye.css,SectionEye.tsx,ProfileReview.tsx}`,
  `instance/config.jsonc`, `design/decisions.md`, `instance/design/screenshots/2026-11-28-profile-fields/`.
- Core later? yes, with the profile visibility upstream (workstream E).

## 2026-11-29 — The next step shows only what's yours (Claude, for Sonia) · **core exception**
- What: for everyone joined, the menu's and My dashboard's next step is, first match wins: a person waiting on you
  (with name and photo), a review of a stay that just ended (`stays.reviewUrl`, empty for now), late tasks, a task due
  today or tomorrow, a profile under 60%; else no card. Assistant drafts, votes and "Find a task" left it; the card is
  one line of title and one of detail. Decision #133 replaces #20; no migration.
- Why only here for now: Sonia, 29 Nov, "Protopia only for now"; to go to core later with the other exceptions.
- Files: `web/src/core/lib/menu-server.ts`, `web/src/core/components/shell/MenuV4.tsx`, `web/src/app/globals.css`,
  `web/src/modules/m00-dashboard/DashboardV4.tsx`, `web/src/modules/m20-stays/lib/{review-count,config}.ts`,
  `web/scripts/instance.mjs`, `design/decisions.md`, `changes/next-step-relevant.md`; `instance/config.jsonc` (`stays.reviewUrl`).
- Core later? yes

## 2026-11-29 — Stay emails and screens agree at each step (Claude, for Sonia) · **core exception**
- What: the request emails ask to open the private link and choose a password (as #289's done screen); the footer
  says to reply to the email until the team has written; the arrival promise matches a team next action; the payment
  reference is the full name everywhere; two team-email wording fixes. No migration. Send upstream with the next batch.
- Files: `web/src/modules/m20-stays/lib/messages.ts`, `web/src/modules/m20-stays/book/{StayStatus,FinishFlow}.tsx`,
  `web/src/modules/m20-stays/admin/next-action.ts`, `web/src/app/api/stays/daily/route.ts`, `changes/journey-pass.md`.

## 2026-11-29 — Core exceptions are in core v4.155.0 (Claude, for Sonia)
- What: Stays, member tiers, the profile eyes and everything else listed here as **core exception** up to #284
  went to core as regen-Tribe/myconet#195 (v4.155.0, from PR #287); this repo took it in #291. Their entries
  are removed (git history keeps them). Here only: `stays.sheetName` in `instance/config.jsonc`, screenshots
  under `instance/design/screenshots/`. Log: instance/log/2026-11-29-core-exceptions-upstream.md.

## 2026-11-28 — Shop becomes a subcircle of Incubator (Claude, for Sonia)
- What: Sonia: "make shop a subcircle of incubator". Adds Shop under Incubator (an `org_units` team, with Shop's
  description) and archives the Shop circle. Shop had no tasks, events, members, leads or join requests.
- Why only here: Protopia's own circles. Data only, no code.
- Files: `instance/migrations/20270111900000_protopia_shop_under_incubator.sql`
- Undo: `update circles set archived_at = null where slug = 'shop'` and delete the Incubator › Shop subcircle.
- Core later? no

## 2026-11-22 — Governance on the design review layer (Sonia)
- What: Governance (`/governance`) clear at a glance, only with `"designReview": true` (core files, behind `DESIGN_REVIEW`):
  - tabs **Voting · Decided** with black counts; a proposal is decided once approved (2 of 3 people checks) or when its voting time is over, and never shows under Voting;
  - each proposal's state is a `Result`: Approved (good), Not approved (bad), Voting · N days left (yellow `attention` with a clock: waiting on votes, decision #40);
  - **+ New proposal** is the dark green main button (`primary`, #30 / #40), not the soft next-step green; no outlines on cards, tabs or chips (#37);
  - a proposal's page (checked against decisions #1–#49): it opens at `/governance?p=<id>`, so the top bar's ‹ Governance and the browser's back return to the list (the list keeps its tab for the visit); no second back link on the page; the proposal title stays the heading; on phones the vote and the 4 checks come before the description ("The proposal") and the discussion; the chosen vote is black; "Sign in to vote" is the dark green main button; no row lines between the checks;
  - each check on a card says its result in words (decision #49): Circle leads · consented / objected, All members · passed / not passed, Admins & advisors · approved / declined, waiting while nobody decided, AI · advice (or its fit on the proposal page: fits well / fits partly / doesn't fit); the proposal page shows the same words beside each check;
  - the 4 checks are `Result`s named who · how (Circle leads · consent, All members · majority vote, Admins & advisors · expert review, AI · Blueprint check): green passed, red objected / declined / didn't pass in time, outline waiting. No violet, blue or task-status pastels left on the page;
  - a 4-dot mark per proposal (the AI dot set apart, dashed while it has said nothing); the progress track on a proposal is hidden under the review because the dots and "N of 3 people checks passed · approved at 2" say the same;
  - the expert review button says **Decline** (the stored vote stays `reject`); the intro is one line;
  - visitors: no banner; "Sign in to vote" where the vote buttons are (joining / explorer get one line each there).
- Why only here: the review is tried on Protopia first; other communities get it when they turn the switch on.
- Files (core): `web/src/modules/m09-governance/GovernanceClient.tsx`, new `web/src/modules/m09-governance/governance-review.css`. Screenshots: `design/review-2026-11-22/governance/`.
- Core later? yes, with the rest of the review.

## 2026-11-22 — Design review layer, Protopia first (Sonia)
- What: the 22 Nov UX review (`instance/design/ux-review-2026-11-22.html`) applied behind a new switch, `"designReview": true` in `instance/config.jsonc`. Core files gain the switch (`DESIGN_REVIEW` in `web/src/core/lib/instance.ts`, `NEXT_PUBLIC_DESIGN_REVIEW` in `web/scripts/instance.mjs`, `data-review` on <html>, `web/src/app/v4-review.css`), so other communities see no change until they turn it on.
- With the switch on:
  - one title per screen (the phone top bar shows the name only once the heading scrolls away; no eyebrow on phones);
  - the profile completion bar leaves the top bar;
  - the Menu tab keeps its name;
  - six text sizes (inline sizes snap to their role); one label style; no italics;
  - new pill parts `Result`, `Count` and seals on `Tag`.
- Operations, visual only, with Oscar's information and flows kept:
  - the heading says Operations;
  - one view switch (Board · List · Updates · Circles);
  - Tasks / All subtasks sits with the board's filters;
  - Drafts to confirm and Ideas for later have counts on the right;
  - late is a yellow result badge, priority is a quiet badge (High = attention);
  - the Paused note became an info hint;
  - phones still open on the board (opening on the List waits on Oscar).
- Agreements is parked in the menu (no agreements yet); /agreements still works.
- Sonia's 22 Nov decisions are in `design/decisions.md` (#18–#29).
- `DESIGN-SYSTEM.md` is v4 only (the old look moved to `archive/DESIGN-SYSTEM-v3.md`); `design/decisions.md` started; `CLAUDE.md` points to both.
- Why only here: Sonia: "let's work on protopia for now, then we can apply to the rest later".
- Files: see the PR. All core edits are behind the switch and meant for core: **core exception until upstreamed**.
- Core later? Yes, with `npm run upstream` once Sonia is happy with it on Protopia.

## 2026-11-20 — Only admins edit the Blueprint (Sonia)
- What: `"blueprintEditors": "admins"` in `instance/config.jsonc` (core v4.66.0 `canEditBlueprint`: only admins see Edit Blueprint and can edit the wizard), and `instance/migrations/20261210100000_blueprint_admins_only.sql`: the `blueprints` insert/update, `community_values` write and `community_documents` insert/update/delete policies narrowed from circle leads + admins to admins. Reading is unchanged.
- Why only here: Sonia chose admins only for Protopia; other communities keep circle leads as Blueprint editors.
- Files: `instance/config.jsonc`, `instance/migrations/20261210100000_blueprint_admins_only.sql`
- Core later? No (the switch is in core; the rule is Protopia's choice). If core ever renames these policies, this migration needs checking.

## 2026-11-20 — the spiral beside "Protopia on MyCoNet" in the menu (Sonia)
- `instance/config.jsonc`: `brandMark` = the spiral cut from the logo, uploaded to the `branding` bucket as `mark-spiral.png`. Read by core v4.70.1 (`NEXT_PUBLIC_BRAND_MARK`). No core files changed here.

## 2026-11-20 — Places and accommodation from the second brain (Sonia, applied)
- What: `instance/migrations/20261212000000_protopia_places_from_brain.sql` (place descriptions/photos by slug, bookable rooms, cabins and dorm beds), photos in `instance/places-photos/`, upload script `instance/scripts/upload-place-photos.sh`.
- Why only here: Protopia's own land, rooms and photos.
- Files: `instance/migrations/20261212000000_protopia_places_from_brain.sql`, `instance/places-photos/*.jpg`, `instance/scripts/upload-place-photos.sh`
- Core later? No.

