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

## 2026-11-29 — Edit profile: one field layout, nicer boxes, the eye on every tab (Claude, for Sonia) · **core exception**
- What: every field is label → hint → box (a `Field` part), sentence-case labels, one 48px box with a pale fill and
  hairline, a green ring while typing; parts of a tab get a heading (Signs, What can you offer?…); offers, requests
  and travel plans are one pale card each. The section eye says "Who sees this: Members ▾". Your own profile page
  shows what members see first, then "Just for you" (Only me sections, what's missing, You and Protopia). `"sectionVisibility": true`.
  Decision #134. No migration (20270111000000 is already applied); the database switch is flipped with the deploy.
- Files: `web/src/app/profile/edit/page.tsx`, `web/src/modules/m01-network/{profile-review.css,section-eye.css,SectionEye.tsx,ProfileReview.tsx}`,
  `instance/config.jsonc`, `design/decisions.md`, `instance/design/screenshots/2026-11-28-profile-fields/`.
- Core later? yes, with the profile visibility upstream (workstream E).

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

## 2026-11-28 — Shop becomes a subcircle of Incubator (Claude, for Sonia)
- What: Sonia: "make shop a subcircle of incubator". Adds Shop under Incubator (an `org_units` team, with Shop's
  description) and archives the Shop circle. Shop had no tasks, events, members, leads or join requests.
- Why only here: Protopia's own circles. Data only, no code.
- Files: `instance/migrations/20270111900000_protopia_shop_under_incubator.sql`
- Undo: `update circles set archived_at = null where slug = 'shop'` and delete the Incubator › Shop subcircle.
- Core later? no

## 2026-11-28 — A stay and its bed stay in step; the menu shows the tier (Claude, for Sonia) · **core exception**
- What: workstream 5.B, "the stay is the truth; the room booking is its bed". Cancelling or moving a room booking now
  reaches its stay (any stay, tiers on or off); Cancelled frees the bed; Departed early ends the stay and bed today; an
  arrived guest's cancelled bed means Departed, not Cancelled. With tiers on, the menu's name pill shows the tier.
  Migration `20270112000000_stays_follow_beds.sql` (not applied).
- Files: `supabase/migrations/20270112000000_stays_follow_beds.sql`, `supabase/tests/tiers-boundary.sql`,
  `web/src/app/api/stays/{daily/route.ts,link/[token]/cancel/route.ts}`, `web/src/app/layout.tsx`,
  `web/src/core/lib/menu-server.ts`, `web/src/core/components/shell/MenuV4.tsx`, `changes/stays-follow-beds.md`.

## 2026-11-28 — People and Bookings, made clear (Claude, for Sonia) · **core exception**
- What: Sonia's review of the live pages. One colour per status everywhere; Applications to review as a strip; Contacts
  as a grid like Airtable with a side panel; Bookings' Calendar with one filter row and room groups; Manage places;
  the where-they-are override (member tiers). Decision #116. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/admin/{status-ui.ts,StatusPill.tsx,PipelineBoard.tsx,ContactsTable.tsx,SheetTable.tsx,
  PersonPanel.tsx,PresenceBadge.tsx,CalendarBoard.tsx,SheetViews.tsx,StaysAdminPage.tsx,contacts-server.ts}`,
  `web/src/modules/m20-stays/{status.css,panel.css,sheets.css,contacts.css,README.md}`, `design/decisions.md`,
  `changes/stays-design-pass.md`.

## 2026-11-28 — Booking wizard: desktop size on a desktop; the nicest places first (Claude, for Sonia) · **core exception**
- What: Sonia: "this should be desktop size on desktop and mobile maintained" and "also show the nicest accommodations
  first". From 1024px the place step is a gallery and the other steps are two columns; phones unchanged. Places are
  ordered whole places, private rooms, dorms, then by price, highest first (cards and "Free on these dates"). Decision
  #118. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/book/{BookFlow.tsx,kinds.ts}`, `web/src/modules/m20-stays/{book.css,README.md}`,
  `design/decisions.md` (#118), `changes/wizard-desktop.md`.

## 2026-11-28 — Booking wizard: country code, experience panel, Who sees you, the visual pass (Claude, for Sonia) · **core exception**
- What: Sonia's wizard feedback (handover 5.A item 4): a Yes to experience opens a panel; WhatsApp as country code then
  number (one +number saved); Who sees you as its own screen, shared by default; every screen nicer (decision #117),
  Check and send as a summary card. Joining at once's last screen shows the same Who sees you line. Behind `"stays"`;
  no migration.
- Files: `web/src/modules/m20-stays/book/{BookFlow.tsx,PhoneField.tsx,private-server.ts}`,
  `web/src/modules/m20-stays/{book.css,README.md}`, `web/src/core/lib/who-sees.ts`,
  `web/src/modules/m05-join/{JoinNow.tsx,join-now.css}`, `design/decisions.md` (#117), `changes/wizard-visual-pass.md`.

## 2026-11-28 — Booking: up to 25 hours a week (Claude, for Sonia) · **core exception**
- What: Sonia: "should be 25 hours instead of 30+". Files: `web/src/modules/m20-stays/book/BookFlow.tsx`,
  `changes/wizard-25-hours.md`. Behind `"stays"`; no migration.

## 2026-11-28 — Stay page: refresh after Confirm; times in the community's zone (Claude, for Sonia) · **core exception**
- What: two bugs from the live test (PROTO-5656): the page didn't change after Confirm, and React error #418 (times drawn
  in different zones on the server and in the browser). Behind `"stays"`; no migration; a new generated public
  variable, `NEXT_PUBLIC_COMMUNITY_TIME_ZONE`.
- Files: `web/scripts/instance.mjs`, `web/src/modules/m20-stays/{lib/show.ts,admin/StayPage.tsx,admin/LogList.tsx}`,
  `changes/stay-page-fixes.md`.

## 2026-11-28 — Booking: the place first, then the dates (Claude, for Sonia) · **core exception**
- What: Sonia: "let them choose accommodation first and then dates - then if it is not available - show me available
  in those dates - or choose again accommodation". One card per kind of place with More about it (photos, included,
  prices, map), then a calendar of that kind, and alternatives when it isn't free. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/book/{BookFlow.tsx,places.tsx,kinds.ts,book-server.ts}`,
  `web/src/modules/m20-stays/{book.css,README.md}`, `changes/booking-place-first.md`.

## 2026-11-28 — Who sees each part of a profile; Edit profile without the wizard (Claude, for Sonia) · **core exception**
- What: Sonia, 28 Nov: an eye on every section of Edit profile, choosing Anyone · Members · On site with me · Only me
  (her answers: four levels; "on site with me" only while both are here; no wizard, tabs per main area). Enforced by
  the database. Behind `"sectionVisibility"` (left **off** in `instance/config.jsonc`) and
  `community_settings.section_visibility` (off); with both off nothing changes. Decision #115.
- Migration (core, not applied): `supabase/migrations/20270111000000_profile_visibility.sql`. Proven locally:
  `supabase/tests/profile-visibility-boundary.sql` (49 checks).
- Files: `web/src/app/profile/edit/page.tsx`, `web/src/app/u/[username]/{page.tsx,UserProfileClient.tsx}`,
  `web/src/modules/m01-network/{SectionEye.tsx,section-eye.css,ProfileReview.tsx,profile-review.css,HostingQuestions.tsx,MembersV4.tsx}`,
  `web/src/core/lib/{public-profile.ts,instance.ts}`, `web/scripts/instance.mjs`, `web/src/app/members/{page.tsx,matches/page.tsx,discover/page.tsx}`,
  `web/src/modules/home/HomePage.tsx`, `web/src/modules/m05-join/applications-server.ts`, `web/src/app/join/page.tsx`,
  `LEXICON.md`, `design/decisions.md`, `changes/profile-visibility.md`, `instance.example/config.jsonc`.
- Core later? Yes: send with `npm run upstream` once Sonia has tried it.

## 2026-11-28 — Member tiers: on site, extended community, who sees whom (Claude, for Sonia) · **core exception**
- What: Sonia: "we need a way to know who is booked for a stay already and who is not … on-site members … extended
  community … for people that are not part of the portal or not staying, only the amount of people on site and the
  amount of members"; then "guests become on site members but their info is kept private except the name", "explorer
  instead of visitor", "yes, the person's photo". Four tiers from stays and room bookings; visitors, explorers and
  guests see two numbers; members see who is on site. Today's room bookings become stays (a dry run first); the team can
  say otherwise (`public.presence`: on site, away, test account, logged). Behind
  `"tiers"` (false) and `community_settings.member_tiers` (false). Decision #114.
- Files: `supabase/migrations/20270108000000_member_tiers.sql`, `supabase/tests/{tiers-boundary.sql,supabase-stub.sql}`,
  `instance/migrations/20270108900000_protopia_member_tiers.sql`, `instance/config.jsonc`, `web/scripts/instance.mjs`,
  `web/src/core/lib/{instance,tiers}.ts`, `web/src/core/components/tiers/`, `web/src/modules/m01-network/{MembersV4,
  MembersEveryone,MembersGridV4}.tsx`, `web/src/modules/m00-dashboard/DashboardV4.tsx`, `web/src/modules/home/HomeV4.tsx`,
  `web/src/modules/m05-join/{JoinNow,JoinNowPage}.tsx`, `web/src/modules/m05-join/join-now.css`,
  `LEXICON.md`, `design/decisions.md`, `changes/member-tiers.md`.
- Core later? yes: `npm run upstream` once Sonia has tried it.

## 2026-11-28 — Stay with us as a real button, by who's looking (Claude, for Sonia) · **core exception**
- What: Sonia: "it is a button, should show up as such… for people that have not joined there should also be a button
  prompting them too". Join the portal / Stay with us / Your stay as v4 buttons in the menu's top, a phone strip under
  the top bar, the Dashboard and the Welcome. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/{StayButtons.tsx,stay-buttons.css,lib/my-stay.ts,README.md}` (StayCard removed),
  `web/src/app/layout.tsx`, `web/src/core/lib/{menu-server,nav}.ts`, `web/src/core/components/shell/{AppShell,MenuV4}.tsx`,
  `web/src/modules/m00-dashboard/DashboardV4.tsx`, `web/src/modules/m05-join/{JoinNow.tsx,join-now.css}`, `LEXICON.md`,
  `design/decisions.md`, `changes/stay-buttons.md`.

## 2026-11-28 — Admin is People and Bookings; Miro's statuses (Claude, for Sonia) · **core exception**
- What: Sonia: "a people list with contacts as a regular CRM, and bookings with a calendar as we have now - that matches
  his split", with applications to review on top and statuses from the Miro board. Replaces the Stays/Places menu of
  the entries below (#236, #237, #239, all included). New stage value `lead` (core migration 20270110000000). Behind
  `"stays"`.
- Files: `web/src/modules/m20-stays/` (admin/StaysAdminPage.tsx, admin/StatusPill.tsx, admin/ContactsTable.tsx,
  admin/SheetTable.tsx, admin/next-action.ts, admin/contacts-server.ts, admin/AddStay.tsx, lib/stages.ts, lib/input.ts,
  lib/create.ts, lib/messages.ts, book/PrivateStay.tsx, README), `web/src/app/admin/{people,people/roles,bookings,
  bookings/rooms,bookings/tools,stays,stays/rooms,places}/page.tsx`, `web/src/app/api/stays/{admin/add,daily}/route.ts`,
  `web/src/core/lib/nav.ts`, `web/src/modules/admin/{UsersAdminClient,AdminTabs}.tsx`,
  `web/src/modules/m15-bookings/{BookingsClient,BookingsV4}.tsx`, `web/next.config.ts`,
  `supabase/migrations/20270110000000_stays_lead.sql`, `supabase/tests/stays-boundary.sql`, `LEXICON.md`,
  `design/decisions.md`, `changes/stays-people-bookings.md`.

## 2026-11-28 — Stays matches Alban's sheets (Claude, for Sonia) · **core exception**
- What: Sonia: "let's try to match the files Alban is already using". Contacts has a Sheet view in his columns with
  Download as CSV / Copy for Google Sheets in his Contacts tab's order; Calendar is a month by bed with "?Name"
  requests and free-bed counts; new Months, Contributions and Log tabs; a guest type (worked out, or set by the team)
  and a volunteer's role. Stand-in `.invalid` emails count as no email. Core migration 20270109000000 (two columns on
  stay_staff). Behind `"stays"`.
- Files: `supabase/migrations/20270109000000_stays_guest_type.sql`, `supabase/tests/stays-boundary.sql`,
  `web/src/modules/m20-stays/` (admin/SheetTable.tsx, admin/SheetViews.tsx, admin/LogList.tsx, admin/Contributions.tsx,
  admin/StaysAdminPage.tsx, admin/ContactsTable.tsx, admin/contacts-server.ts, admin/admin-server.ts, lib/guest-type.ts,
  lib/stored.ts, lib/show.ts, lib/mail.ts, sheets.css, README), `web/src/app/admin/stays/page.tsx`, `LEXICON.md`,
  `design/decisions.md`, `changes/stays-sheets.md`.

## 2026-11-28 — Admin around what the team does; Stays as a CRM; the room step by kind (Claude, for Sonia) · **core exception**
- What: Sonia: "organize them in a way that makes the most sense for our activities. It needs to be a beautiful rich
  CRM with immediate actions outlined", and the planning session's live test. Admin is Stays (Contacts, Today, Pipeline,
  Arrivals, Payments, Calendar, with counts), Places (`/admin/places`, was Bookings), People (`/admin/people`, was
  Permissions) and Applications only while one is pending; the old addresses redirect. Each person's one next action is
  the row's button (Reply on WhatsApp, Confirm, Check payment, Send the link again after 2 days unopened, Set a next
  step…), the rest under More; Today lists those actions when they're due. The booking's room step shows one row per
  kind with how many are free (a bed only if it matters) and keeps the answers on reload (this tab, until sent).
  Variant (decision #110, Sonia to choose): with Stays on the Admin menu is Stays (with a Rooms tab, `/admin/stays/rooms`)
  and People; `/admin/places` is Tools and spaces, off the menu.
  The boundary test now runs the stays triggers as the server first in its session (the check that would have caught
  the live grants bug). Decision #109, LEXICON. No migration.
- Files: `web/src/modules/m20-stays/` (admin/next-action.ts, admin/ContactsTable.tsx, admin/StaysAdminPage.tsx,
  admin/contacts-server.ts, book/BookFlow.tsx, book/kinds.ts, CSS, README), `web/src/app/admin/{places,people}/page.tsx`,
  `web/next.config.ts`, `web/src/core/lib/{nav,menu-server,bell}.ts`, `web/src/core/components/shell/MenuV4.tsx`,
  `web/src/modules/admin/{AdminTabs,UsersAdminClient}.tsx`, `web/src/modules/m15-bookings/{BookingsClient,BookingsV4,BookingsPage}.tsx`, `web/src/app/admin/stays/{page,rooms/page}.tsx`,
  `web/src/app/api/stays/admin/[id]/send-link/route.ts`, `LEXICON.md`, `design/decisions.md`,
  `supabase/tests/{stays-boundary,supabase-stub}.sql`, `changes/stays-admin-crm.md`.

## 2026-11-28 — Stay with us: how people find booking (Claude, for Sonia) · **core exception**
- What: Sonia: "when sent direct link to book (from the website) it takes them straight to the booking form; when on
  the portal as a new user they should have an option to 'stay with us' or 'join the portal'; for portal members that
  are not booked for a stay - we should have a button to 'stay with us'". The Welcome offers Stay with us and Join the
  portal; the Dashboard's first card and the menu say Stay with us, or Your stay (`/stay/me`) once booked. Behind
  `"stays"`; no migration.
- Files: `web/src/modules/m05-join/{JoinNow.tsx,join-now.css}`, `web/src/modules/m00-dashboard/DashboardV4.tsx`,
  `web/src/core/lib/{nav,menu-server}.ts`, `web/src/core/components/shell/MenuV4.tsx`, `web/src/app/layout.tsx`,
  `web/src/app/stay/me/route.ts`, `web/src/modules/m20-stays/{StayCard.tsx,stay-card.css,lib/my-stay.ts,lib/show.ts,
  lib/create.ts,admin/StayPage.tsx}`, `web/src/modules/m15-bookings/BookingsV4.tsx`, `LEXICON.md`, `changes/stay-with-us.md`.

## 2026-11-28 — Stays: Contacts table with row actions, Plan a stay links (Claude, for Sonia) · **core exception**
- What: Sonia, 28 Nov: "all contacts in one very well organized table with immediate actions" and "how do i access the
  booking link from within platform?". Admin › Stays opens on Contacts (one row per person, actions in the row; the
  People view folds into it); "Plan a stay" on the space page, each place to stay's pop-up, the Dashboard and joining's
  "You're in"; Add a stay by hand for the hospitality lead; Applications leaves the menu with joining at once and none
  pending.
- Files (core, behind `stays.requests` / `joinAtOnce`): `web/src/modules/m20-stays/admin/{ContactsTable.tsx,contacts-server.ts,StaysAdminPage.tsx}`,
  `m20-stays/contacts.css`, `web/src/app/admin/stays/{page.tsx,new/page.tsx}`, `web/src/app/api/stays/admin/add/route.ts`,
  `web/src/modules/m15-bookings/{BookingsV4.tsx,ItemModal.tsx,stay-calendar.css}`, `web/src/modules/m00-dashboard/DashboardV4.tsx`,
  `web/src/modules/m05-join/JoinNow.tsx`, `web/src/core/components/shell/MenuV4.tsx`, `changes/stays-contacts.md`,
  `design/screenshots/stays-contacts-2026-11-28/`. No migration.
- Core later? Yes, with the rest of Stays.

## 2026-11-28 — Stays, part 4: Finish booking (Claude, for Sonia) · **core exception**
- What: "Coming to Protopia" step 6, on top of parts 1–3. On the private link after an admin's yes: check your answers,
  room, volunteer hours, agreements (version kept), payment (deposit or whole stay, one "Pay with Wise" button to the
  Wise link the admin made for the stay, or the account details with copy buttons), "I paid" with a screenshot, "Almost booked!", "You're coming!" once checked; Keep me posted;
  "Create your Protopia Portal account". Members at a checked deposit with an account.
- Daily jobs: `/api/stays/daily` (new secret at go-live: `STAYS_DAILY_SECRET`; what calls it each morning is decided
  then).
- Files (core): `supabase/migrations/20270105000000_stays_members.sql`, `20270105000100_stays_daily.sql`,
  `web/src/app/api/stays/daily/`, `supabase/tests/` (more checks),
  `web/src/modules/m20-stays/book/{FinishFlow,AccountBox}.tsx`, `book/private-server.ts`, `PrivateStay.tsx`,
  `lib/{config,types}.ts`, `web/src/app/api/stays/link/[token]/{finish,paid,account}`, `api/stays/admin/[id]/check`,
  `instance.example/config.jsonc`,
  `design/screenshots/stays-finish-2026-11-28/`.
- Files (Protopia): `instance/config.jsonc` (`stays.agreements`, empty until the agreements are shared).
- Core later? Yes, with parts 1–3.

## 2026-11-28 — Stays, part 3: the stay request (Claude, for Sonia) · **core exception**
- What: "Coming to Protopia" step 4, on top of parts 1 and 2. `/book` (the public booking link with no account, and
  Plan a stay signed in), `/stay/<token>` (the private request page), `/stay/lost`, the emails (logged on the stay
  when no sender is set up), Turnstile and limits. Confirm and Decline now email the guest.
- Files (core): `web/src/modules/m20-stays/book/` (new), `lib/{messages,mail,notify,guard}.ts`, `book.css`;
  `web/src/app/book/`, `web/src/app/stay/`, `web/src/app/api/stays/{request,link,lost-link,admin/[id]/send-link}`;
  `web/src/core/components/shell/AppShell.tsx` (hands `/book` and `/stay/…` to the module's frame, only with the
  switch on); `design/screenshots/stays-request-2026-11-28/`.
- New secrets when it goes live: `TURNSTILE_SECRET_KEY` (and `stays.turnstileSiteKey` in the config; without both the
  public link stays closed) and `STAYS_SMTP_PASSWORD` (stays' own Gmail app password; without it messages are logged).
- Core later? Yes, with parts 1 and 2.

## 2026-11-28 — Stays, part 2: Admin › Stays (Claude, for Sonia) · **core exception**
- What: "Coming to Protopia" step 5, on top of part 1. `/admin/stays`: Today, Pipeline, Arrivals, People; a stay's page;
  Add a stay by hand. A "Stays" item under Admin in the v4 menu, only with `stays.requests` on.
- Files (core): `web/src/modules/m20-stays/admin/` (new), `lib/input.ts`, `lib/create.ts`, `lib/show.ts`,
  `stays-admin.css`; `web/src/app/admin/stays/` (new); `web/src/app/api/stays/admin/` (new); `web/src/core/lib/nav.ts`
  (one menu item behind the switch); `design/screenshots/stays-admin-2026-11-28/`.
- Core later? Yes, with part 1.

## 2026-11-28 — Stays, part 1: the record behind every stay (Claude, for Sonia) · **core exception**
- What: "Coming to Protopia" step 3. A new core module, M20 Stays (`web/src/modules/m20-stays/`), behind a new switch
  `"stays": { "requests": false }` (in the same key as the prices; off until the planning session says it's this one's
  turn). The tables, database rules, placeholder profiles made by the server, private links (hashes only), retention
  dates, the Wise payment links an admin pastes, a payment's source. The hospitality lead = a lead of the circle with
  the `hosting` duty (step 2). No screens yet.
- Why only here (for now): Sonia, 28 Nov: "first protopia, then we push as it is updated". Goes upstream with
  `npm run upstream` once it works on Protopia, switched off for other communities.
- Files (core): `supabase/migrations/20270104000000_stays.sql`, `supabase/tests/` (new: a local Postgres harness and
  `stays-boundary.sql`), `web/src/modules/m20-stays/` (new), `web/src/modules/README.md`, `web/scripts/instance.mjs`
  (`NEXT_PUBLIC_STAY_REQUESTS`, checks), `instance.example/config.jsonc`, `changes/stays-record.md`.
- Files (Protopia): `instance/config.jsonc` (`stays`: `requests`, meet link, deposit, hold days, Wise details, agreements,
  Turnstile site key, email sender), `instance/migrations/20270104900000_protopia_stays.sql` (`PROTO-` references). Neither migration is applied to the live database.
- Core later? Yes: PR #227 first, then upstream.

## 2026-11-28 — Join at once: joining the Protopia Portal in six short screens, no steward (Sonia, via Claude) · **core exception**
- What: step 1 of "Coming to Protopia" (decision #107), behind `"joinAtOnce": true`. `/join` is Welcome, Sign up, Check your email, A photo and one line, What are you up to in this world?, A bit more about you, You're in. Finishing makes the person a joining member at once (no application, no steward, no values step). "Show me to other members" is the person's own switch (`show_to_members`); Members, search and counts list only people who said yes. Who invited someone comes from `/join?invite=<username>`. A known address (a guest who booked) gets a set-password link that claims the profile.
- Why only here: Sonia, 28 Nov: build each step for Protopia first behind a switch, then upstream to core.
- Files (core, behind the switch): `supabase/migrations/20270101000000_join_at_once.sql`; `web/src/modules/m05-join/{JoinNow.tsx,JoinNowPage.tsx,join-now.css}` (new); `web/src/core/lib/listed.ts` (new); `web/src/core/lib/{instance.ts,join-path.ts,menu-server.ts}`; `web/scripts/instance.mjs`; `web/src/app/{layout.tsx,page.tsx,join/page.tsx}` (the tab title and link preview say "Protopia Portal"); `web/src/app/auth/{signup/page.tsx,callback/route.ts,login/page.tsx,reset-password/page.tsx}`; `web/src/core/components/shell/{AppShell.tsx,TopBarSearch.tsx}`; the Members, Home and Dashboard queries (`LISTED`); `web/src/modules/m00-dashboard/DashboardV4.tsx`; `LEXICON.md`; `design/decisions.md`; `changes/join-at-once.md`.
- Instance: `"joinAtOnce"` in `instance/config.jsonc` and `instance/migrations/20270101900000_protopia_join_at_once.sql`: shipped **off** on 28 Nov until Sonia has tried it; turning it on needs both (config true, `community_settings.join_at_once = true`).
- Core later? Yes: `npm run upstream` once it works on Protopia (switch off for other communities).

## 2026-11-28 — Coming to Protopia, step 2: Edit profile's hosting questions (Sonia, via Claude) · **core exception**
- What: module C's new questions, behind `"hostingQuestions": true` (needs the design review). Edit profile gets a **You and Protopia** tab after Offers and requests, with three groups (Coming here: what brings you, daily work · Food: diet, allergies · Experience and ideas: work exchange, farms or communities; ideas, each one "Suggest as a task" into the board's Ideas), and **Keep me posted** on Links. "Still to add" and the menu's next step count four of them. Decision #108, `LEXICON.md`.
- Who reads: diet and allergies (`user_food`) only the person, admins, the leads of a circle with the `hosting` duty and members of a `kitchen` circle; the other answers (`user_intake`) the person, admins and the hosting leads. Proven on a local Postgres (`supabase/tests/profile-questions-boundary.sh`, 37 checks).
- Why only here first: decided 28 Nov, each step of the newcomer journey is built for Protopia first behind a switch, then sent to core.
- Files (core, behind the switch): `supabase/migrations/20270103000000_profile_questions.sql`, `supabase/tests/profile-questions-boundary.sh`, `web/src/core/lib/hosting-questions.ts` (new), `web/src/core/lib/instance.ts`, `web/scripts/instance.mjs`, `web/src/core/lib/profile-completion.ts`, `web/src/modules/m01-network/{HostingQuestions.tsx,hosting-questions.css}` (new), `m01-network/lib/profile-missing.ts`, `m01-network/ProfileReview.tsx`, `web/src/app/profile/edit/page.tsx`, `web/src/app/u/[username]/{page.tsx,UserProfileClient.tsx}`, `instance.example/config.jsonc`, `LEXICON.md`, `design/decisions.md`, `changes/hosting-questions.md`.
- Protopia's own: `instance/config.jsonc` (`"hostingQuestions": true`), `instance/migrations/20270103900000_protopia_hosting_duties.sql` (hospitality hosts, kitchen cooks).
- Core: sent as https://github.com/regen-Tribe/myconet/pull/183 (switched off for other communities); this entry goes once it ships.

## 2026-11-23 — Design review: a person's profile and Edit profile (Sonia, via Claude) · **core exception**
- What: decisions #60–#64, behind `"designReview": true`. `/u/<name>` is one page you scroll: photo (or initial on grey), the name, headline and place, circles as seal tags, then Offers and Requests, then skills and long text; no tabs; empty sections hidden. Your own profile has one next step, "Finish your profile · 91%" with "Still to add: …". Edit profile has the completion meter, with each missing item a link to its field (`/profile/edit?add=<key>`), lexicon words (Edit profile, Save, Save & continue →, + Add request) and fields without outlines.
- Why only here: the design review runs on Protopia first (#9, #18).
- Files (core, behind the switch): `web/src/modules/m01-network/ProfileReview.tsx`, `profile-review.css`, `lib/profile-missing.ts` (new); `web/src/app/u/[username]/UserProfileClient.tsx` (returns ProfileReview with the switch on); `web/src/app/profile/edit/page.tsx`; `design/decisions.md`.
- Core later? Yes, with the rest of the review.

## 2026-11-23 — Design review: Meetings (Sonia, via Claude) · **core exception**
- What: decisions #50–#53 behind `"designReview": true`, visual only (every meeting, filter, action, summary, transcript and Oscar's v4.107 task flow kept).
  - List: one toolbar row: circle picker (names what is shown), search (an icon on phones), one Filter button with "Needs review" inside (leads and admins), black count when on. Upload sits beside the purpose line on phones. A meeting's state is a Result (yellow = waiting, no task-status colours); "N drafts" only for those who can confirm them.
  - Meeting page: no second back row (circle tag links to its meetings); title stays; seals; "Tasks" with "N drafts to confirm" (yellow, links to the list) for those who can confirm; leads' card counts their own drafts; no violet, no lines between steps; documents as soft-fill tabs; on phones the leads' review sits right after the tasks.
- Files (core): new `web/src/modules/m18-meetings/MeetingsReview.tsx`; `m18-meetings/{MeetingsList.tsx,MeetingDetail.tsx,SummaryCards.tsx,meetings-v4.css}`; `web/src/app/meetings/page.tsx` (passes role and lead circles); `web/src/core/components/v4/CircleFilter.tsx` (new `compact` option, off by default); `web/src/app/v4-review.css` (§ 7, the circle picker's list). Screenshots: `design/screenshots/review-meetings-2026-11-23/`.
- Why only here: the design review runs on Protopia first (#9, #18).
- Core later? Yes, with the rest of the review release (switch off for other communities).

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

## 2026-11-23 — Calendar keeps its colour per event type (Sonia, decision #44) — **core exception**
- What: under `designReview`, events get main's colours back: daily green, core violet, community hosted pink, tasks orange, and the Focus hours / Food / Movement colours. Week and month grids show them exactly as main does; phone agenda cards get a pale tint and a left stripe in the type's colour; type and category tags are tinted to match (they win over the one control fill of #37). The legend is inside Filter: each type with its colour, count and description, each category with its colour dot. Circle seals stay. Everything else from the 22 Nov entry below stays.
- Why: Sonia on PR #176, "we had color coding for specific types of events before - let's keep it as such". Calendar is the one named exception to "colour = status" (#44 replaces #24).
- Files (core, behind the switch): `web/src/modules/m14-events/lib/colors.ts` (new: `eventColor`, `categoryColor` moved out of `CalendarViews.tsx`, which re-exports them), `CalendarReview.tsx`, `EventDetailModal.tsx`, `calendar-review.css`.
- Core later? Yes, with the rest of the review.

## 2026-11-22 — Calendar, design review: calm on a phone (Sonia) — **core exception**
- What: `/calendar` behind core's `DESIGN_REVIEW` switch (`"designReview": true`, Protopia only). Heading "Calendar" with "What’s on, and what you can join" (no total); one toolbar row (‹ Today ›, the date, Week · Month · List on a computer or Agenda · Month on a phone, one Filter button with a black count); kinds of event, categories and circles moved into the Filter pop-over (computer) or bottom sheet (phone); phones open on an agenda (Today, Tomorrow, This week, See all); events are neutral cards with the circle's seal and outline tags, no status colours (board tasks keep their status pill); the week grid and month are neutral too (daily rhythm pale, tasks dashed). Visitors: no banner and no "Sign in for member events" button; "Sign in to RSVP" in the event, and the public-events note inside Filter. Every event and fact shown before is still shown.
- Why only here: Sonia's 22 Nov design review (`instance/design/ux-review-2026-11-22.html`) is tried on Protopia first. With the switch off, other communities see no change.
- Files (core, behind the switch): `web/src/modules/m14-events/CalendarReview.tsx` (new), `calendar-review.css` (new, all under `html[data-review]`), `EventsClient.tsx`, `CalendarViews.tsx`, `EventDetailModal.tsx`, `types.ts` (`'agenda'` view), `web/src/app/calendar/page.tsx` (accepts `?view=agenda`). Screenshots: `design/review-2026-11-22/calendar/`.
- Core later? Yes, once Sonia approves the review screens; it goes up with the rest of the review.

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

## 2026-11-23 — Design review: one task's page (Sonia, via Claude) · **core exception**
- What: `/operations/[id]` and the task pop-up in the review look, behind `"designReview": true` (decisions #55–#58).
  Visual only: every piece of information, flow and permission stays (Oscar works on Operations).
  - No coloured banner: the circle's seal, Watch, the lead and the calendar in one row; no second "‹ Operations".
  - Subtask columns head with their status pill and count; late is a yellow result; other circles as seals.
  - Phones: adding a subtask is one row, empty columns are narrow, so subtasks show on the first screen; the pop-up
    is a bottom sheet.
  - `--ctl` fields and controls, no outlines, dark green main buttons, seals on Task settings' circle chips, grey
    watcher chips; v4 icons for the hand-drawn calendar, bell, ‹ › and ×; tokens for the hex colours.
  - Words: Watch / Watching, Late, and an offer's state as Waiting · Accepted · Under way · Completed · Declined.
- Why only here: the review is tried on Protopia first (decision #18).
- Files: `web/src/modules/m07-ops/{ProjectDetailClient,TaskModal,DraftSwipe,CalendarPicker}.tsx`,
  `web/src/modules/m07-ops/ops-v4.css`, `design/decisions.md`, `LEXICON.md` (watch),
  `design/screenshots/review-task-page-2026-11-23/`.
- Core later? Yes, with the other review PRs (switch off for other communities).

## 2026-11-22 — Design review: Members shows people first (Sonia, via Claude) · **core exception**
- What: decision #22, behind `"designReview": true`. `/members` is the title and its line, one toolbar row (the views as a segmented control: Everyone · Matches for you · Discover · More, with My offers, My requests and My profile in More; on a phone Discover moves into More), search (an icon on phones that opens the field) and one Filter button with a black count (circles, offers and requests, kinds of offer, skills; a bottom sheet on phones), then the people. No second "Everyone" heading; "Your best matches" is the Matches view; the green profile card goes (the menu's next step); "Members activity" is "New this week" under the people (3 rows + Show more; "Lately" when nothing is from this week). Cards: photo, name, one line (first offer, else what they do), circle seals at 16; empty values hidden. The other Members pages show the views under their heading; the tabs above the title are gone.
- Measured on a 390px phone, signed in: the first person card started at 929px (below the 844px screen); now at 240px (the top third ends at 281px). At 1280px: 651px → 252px.
- Why only here: Sonia chose to try the review on Protopia first; nothing changes for communities without the switch.
- Files (core): `web/src/modules/m01-network/{MembersV4.tsx,MembersEveryone.tsx (new),MembersViews.tsx (new),MembersGridV4.tsx (type only),OffersPage.tsx,SeeksPage.tsx,DiscoverClient.tsx,members-v4.css,README.md}`, `web/src/app/members/{layout.tsx,matches/page.tsx}`.
- Core later? Yes: upstream with the rest of the design review.

## 2026-11-22 — Design review: icons and decorative colour (Sonia, via Claude) · **core exception**
- What: the icon and decorative-colour part of the 22 Nov design review, behind `"designReview": true` (core `DESIGN_REVIEW`, `html[data-review]`). Icons snap to three sizes (16 / 20 / 24); icon tiles, About's tiles, member-card lines, map pins and meetings' violet go neutral; circles on member cards and My dashboard show their seal; empty values ("No circle yet", "0 subcircles", "No offers yet") are left out; ~45 hard-coded hex colours in modules became `var(--rv-…, #old)` tokens; a few icons that meant two things were swapped (tab bar Menu, Amenities & tools, map zoom, About's Water and Energy); new `list` icon, `share` renamed `external` (unused). The full review: `design/icons.md`.
- Later the same day, all visual marks in one place: a selected chip, segment or tab is filled black on every page (the soft blue was also To do; Calendar #176 and Governance #179 had their own copies), a person without a photo shows their initial on grey instead of violet, and `design/icons.md` gained "One set of rules for every visual mark" and the three circle-seal directions (`design/seals/`), waiting on Sonia's choice.
- 23 Nov, circle seals "Of this land" (decision #33): all 13 drawn in the new file `core/components/v4/circle-land.ts` (the five Sonia picked plus eight new ones: bamboo, trumpet flower, cacao pod, water, feather, ceiba, seed opening, basket of fruit). `CircleSeal.tsx` draws them while the review is on, clipped to the seal; the pickers and `/design` name them by what they draw. Same keys in `circles.icon`, so no migration. **Core exception**, files: `circle-land.ts`, `CircleSeal.tsx`, `circle-glyphs.ts`, `GlyphPicker.tsx`, `app/design/page.tsx`. Sheet: `design/seals/2026-11-23-of-this-land-13.png`. `design/icons.md` cites decision #34 (yellow = waiting) and lists the two `--rv-attn` uses that don't mean waiting.
- 23 Nov, later: Sonia approved all 13 seals (decision #35). Decision #36: Blueprint scan warnings are neutral grey with the alert icon (`BlueprintClient.tsx`, new token `--rv-neutral-line` in `v4-review.css`); Home's "Voting" pill uses the waiting yellow (`HomeClient.tsx`); a vote's concern stays yellow, the one exception, noted in `design/icons.md`. **Core exception**, same as above.
- Why only here: Sonia chose to try the review on Protopia first. Every change is behind the switch, so other communities see nothing until they turn it on.
- Files (core): `web/src/core/components/v4/{icon-size.ts,icon-meanings.ts,icons.ts,index.tsx,lucide-compat.tsx,SiteMap.tsx}`, `web/src/app/v4-review.css` (block "Icons and decorative colour"), `web/src/app/design/page.tsx`, shell `TabBarV4.tsx`, `TopBarSearch.tsx`, `AppSideNav.tsx`, `SpaceTabs.tsx`, `DraftBadge.tsx`, and screens in admin, assistant, home, m00, m01, m04, m06, m09, m15, m17, m19, login and profiles. Not touched: `m07-ops`, `m05-join`, `m14-events`, `AppTopBar.tsx`, `globals.css`.
- Core later? Yes: upstream with the rest of the design review once Sonia is happy with it on Protopia.

## 2026-11-22 — Design review: onboarding and orientation (Sonia's review, section 4; built by Claude) — **core exception**
- What: behind core's `DESIGN_REVIEW` (`"designReview": true`, on for Protopia only): one home per role (`/`, `/home` and
  `/dashboard` send a visitor to About and a signed-in person to My dashboard); the menu's next step chosen per person
  (explorer: the three join steps; joining member: profile, then the first agreement; lead/admin: the oldest
  application or booking request, or one draft to decide, "Decide: <title>", that opens it; member: something due within two days, else a profile under 70%,
  else a vote or a task), and My dashboard shows the same one; visitor banners on Members, Discover and Governance
  become one line where it matters; locked menu items say what opens them and link to Join (Create account for a visitor); Join rebuilt as
  "Start joining" with three steps (Values · Profile · Application). New instance setting `"description"` (one
  sentence about Protopia, on About and sign in). About's buttons and the locked menu items' note say "Create account" to a visitor, as the menu does.
- Why only here: Protopia tries the design review first (Sonia, 2026-11-22); other communities turn it on later.
- Files (core, all behind the switch): `core/lib/{menu-server,join-path,profile-completion,instance}.ts`,
  `core/components/shell/{MenuV4,TabBarV4,AppShell}.tsx`, `core/components/shell/menu-review.css`,
  `modules/m05-join/{JoinReview,JoinPathView}.tsx`, `join-review.css`, `app/join/page.tsx`, `app/page.tsx`,
  `modules/home/HomePage.tsx`, `modules/m00-dashboard/{DashboardPage,DashboardV4}.tsx`, `modules/m01-network/{MembersV4,DiscoverClient}.tsx`,
  `modules/m09-governance/GovernanceClient.tsx`, `modules/m04-blueprint/AboutV4.tsx`, `app/about/page.tsx`, `app/auth/login/page.tsx`,
  `web/scripts/instance.mjs`, `LEXICON.md` (Joining). Instance: `instance/config.jsonc` (`description`).
- Core later? Yes, with the rest of the design review (`npm run upstream`), once Sonia has looked at it.

## 2026-11-22 — Design review: The space, one row of controls (Sonia, via Claude) · **core exception**
- What: decision #23 behind `"designReview": true`. `/amenities` and `/map` are both headed **The space** with one purpose line; one toolbar row: Places · Map · My bookings (· Manage for those who manage things today), search (an icon that opens over the row on phones) and one Filter button (pop-over on a computer, bottom sheet on a phone, black count when on). Kinds and tags moved into Filter; tags show in plain words ("Women only", "Dorm bed") on the Filter, cards, item page and inventory, and search matches those words. The visitor and explorer banners became one quiet line. The map's kind chips moved into its Filter, and it gained a search. Nothing removed: every item, booking flow, Manage, the map and pins, "Photos first" order and free/booked states stay.
- Measured on a 390px phone (top third = 281px): first place card at 575px → 235px as a visitor, 604px → 225px signed in (admin); the map at 480px → 225px.
- Why only here: Sonia chose to try the review on Protopia first; other communities see nothing until they turn it on.
- Files (core): new `web/src/modules/m15-bookings/{SpaceReview.tsx,space-review.css,lib/tag-labels.ts}`; `m15-bookings/{BookingsV4.tsx,BookingsClient.tsx,ItemModal.tsx}`, `m19-map/MapV4.tsx`; `LEXICON.md` (Places and things). Screenshots: `design/screenshots/review-space-2026-11-22/`.
- Core later? Yes: upstream with the rest of the design review.
- 2026-11-23 (decision #43, Sonia): no Manage tab. Whoever can manage a thing (same check as before, `canManageItem`) gets a round Edit button (pencil) on its card's photo that opens its edit form; a grouped card (Dorm 1's beds) lists its units to pick from. Booking requests and the full inventory (archived things too) stay in Admin › Bookings, which is in the menu for the same people (admins and circle leads); an old `/amenities?tab=manage` link opens it. Controls take the one soft fill, no outlines (#37); the heading "The space" is hidden by the top bar (#41). Files: `m15-bookings/{SpaceReview.tsx,space-review.css,BookingsV4.tsx}`, `m19-map/MapV4.tsx`, `LEXICON.md`, `design/decisions.md`.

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

## 2026-11-23 — Design review: sign in, Create account and the password pages (Sonia's review brief; built by Claude) — **core exception**
- What: behind core's `DESIGN_REVIEW` (on for Protopia only), the auth pages get the review look (decisions #65–#68):
  one job per page in a white card; the community's mark, name and one sentence (instance `description`) around it;
  no feature list, side panel or eyebrow; `--ctl` fields, dark green button. `/auth/signup` opens Create account
  (without the switch it still redirects to sign in). After confirming the email a new account lands on My dashboard
  (Start joining) instead of the profile editor. Every other behaviour (password, magic and reset links, resend,
  "already has an account", callbacks) is unchanged: same handlers and messages.
- Why only here: part of the design review, Protopia first.
- Files: `web/src/app/auth/AuthReview.tsx` and `auth-review.css` (new), `web/src/app/auth/login/page.tsx`,
  `signup/page.tsx`, `reset-password/page.tsx`, `callback/route.ts`; `design/decisions.md` #65–#68;
  screenshots in `design/screenshots/2026-11-23-auth/`.
- Welcome screen (#69): with the switch on, `/` and `/home` already send visitors to About (PR #175), so `LandingClient.tsx`
  is unreachable and unchanged. About's hero now has a quiet Sign in beside Create account for visitors
  (`web/src/modules/m04-blueprint/AboutV4.tsx`, `about-v4.css`).
- Core later? Yes, with the rest of the review (switch off for other communities).

## 2026-11-28 — Stays: the server can save a stay (planning session, for Sonia) · **core exception**
- What: `supabase/migrations/20270107000000_stays_server_grants.sql` grants the server role use of the `private` schema
  and `private.new_stay_ref()` (also to signed-in users). Without it no stay could be saved: the booking link answered
  "We could not save your request" (found by a test booking on the live portal).
- Core later? Yes, with the Stays module (`npm run upstream`).
