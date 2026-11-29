# v4 redesign: for Sonia to review

Sonia (20 Nov): "when in doubt just leave the content or setting we had, just change the ui and bookmark
for later so i can review". Each item below was left as it was, or done the safe way, so nothing blocks.
Tick it or tell the agent what to change. Newest at the top.

## Icons and circle seals (v4.93.0–v4.97.0, 21 Nov)
Done: circle seals are solid cream stamps on the circle's colour (you: "distinct from the nav bar icons"); admins can
choose a circle's seal; the last emoji on screens are line icons; a check keeps it that way. See them all on `/design`.
- [ ] **To see any of it live** two things need your word: the seal migrations (the column, then Protopia's 13 colours
      and glyphs) and a deploy. Live is v4.87.0, so the Circles page still shows letters (V, F, I, K).
- [ ] **The stamp style:** is solid-with-cut-outs the "cool" you meant? Each one is a few lines in
      `web/src/core/components/v4/circle-glyphs.ts`, so one can be redrawn or more added (a book, a tree, a heart…).
- [ ] **Which stamp for which circle:** the pending migration sets spiral (Vision), wheat (Farming), hammer
      (Infrastructure), pot (Kitchen), key (Hospitality), fire (Community Hosting), megaphone (Marketing), coins
      (Financial), broom (Cleaning), brush (Art), ring (Community management), egg (Incubator), bag (Shop). After it runs
      you can change any of them in the picker.
- [ ] **Emoji picker in the Blueprint's Circles step:** in the v4 look it's replaced by the seal picker, because no v4
      screen shows a circle's emoji. The stored emoji are untouched and other communities keep the emoji picker.
- [ ] **Icons I chose by meaning, tell me if one reads wrong:** the four governance checks are circles (consent), ballot
      box (majority vote), shield (expert review), spark (AI check); Blueprint's side list uses picture (Look & feel),
      page (Documents), grid (Dashboard); badges on the older Home are generic line icons.
- [ ] **Match reasons on Members** lost their emoji and are words only ("Shared skill: carpentry").
- [ ] **Not checked signed in** (no test account): the seal picker in both places, the account menu, booking an item,
      the Blueprint import flow, the two info notes in Agreements.
- [ ] **"Cool graphics for the rest of the app":** this session did icons only. Drawings (empty states, page headers)
      and the generated event covers are not started here; the covers belong to another session.

## What we are, under the name on About (20 Nov)
The line under "Protopia" on About is now what we are, in the words of the 17 Nov Actopia recording (02:16):
"Protopia, a community arts and activist community co living community in Costa Rica. In a regenerative farm."
It wasn't in the 16 Nov Inference.Coop recording. Written as "An arts and activist co-living community in a
regenerative farm" (the Blueprint's Project name, and the opening of What we are).
- [x] **Live:** `instance/migrations/20261214000200_blueprint_what_we_are.sql`, applied on Sonia's OK (20 Nov) and recorded.
- [ ] **Wording:** you wrote "activist & art"; the recording says "arts and activist", so I used that. "In a regenerative
      farm" is as spoken ("on a regenerative farm" reads more naturally). Costa Rica stays in the place tag above the name.

## Blueprint answers said twice, now merged (20 Nov, after v4.72.0)
Done: 73 Blueprint answers held an older version and a later, longer one (Handbook v3) as separate paragraphs. Each is
now one answer with every fact kept once (a third shorter). Live; undo with
`instance/scripts/20261213000000_blueprint_dedupe.revert.sql`. Where the two versions disagreed:
- [x] **Dorm beds:** Homes says "two dorms with four bunk beds each"; People says "2 dormitories with 10 beds each
      (Alban's confirmed counts)". The About strip shows "2 dorms with 4 bunk beds each". Which is right?
- [x] **Farm manager:** Marcos (Who does what, Culture carriers) or Jean Carlos Salas "Jianca" (Local partners, "locally
      grown farm manager")? Both kept as written.
- [x] **The movement space:** the answers call it the open octagonal platform, the 150 m² open-air Play House and the
      Movement House. I wrote "the Play House, an octagonal platform" in Amenities and kept "Movement House" in Commons.
      One name?
  Sonia (20 Nov): 10 beds each; Marcos is the farm manager (Jianca still leads us in the gardens, without the title);
  the Play House everywhere, the Map's place renamed too. Applied: `20261213000100_blueprint_contradictions.sql`.
- [ ] **Leftovers removed:** a stray "adding words" at the end of Who does what. Phrases like "the handbook does not
      yet confirm…" stay where they carry an open question (meeting times, permits, filter instructions).

## Members sub-pages (v4.69.0)
Done: Matches, My offers, My requests, Discover and Edit profile in the v4 look; My profile now opens your own
profile page (`/u/<you>`). Checked locally with sample data on a computer and a phone, not yet signed in live.
- [ ] **Matches opens on "All"** (best first), with chips for Top 70%+, Good 50–69% and Potential. The old page opened
      on Top only, which is often empty. OK?
- [ ] **My profile tab = your public profile page.** The old My profile page had a photo button; the photo is now
      changed in Edit profile (Basic info). OK, or a photo button on the profile page too?
- [ ] **Deleting an offer or request still happens at once, with no "are you sure?"** (as before). Add a check?
- [ ] **Words kept as they were:** offer categories and "Compensation", request "Urgency" (shown as "Urgent" /
      "Soon"; "Low" shows nothing), Discover's member types ("Vision Holder", "Resource Holder – Land"…).
- [ ] **Edit profile's step names** are the old ones ("Basic Info", "Values & Purpose", "Archetypes"…). Rename?

## Members (`/members`, matches first; v4.67.0, compact top v4.68.1)
Done: your best 3 matches lead the page, with your profile (green while unfinished), your offers and requests
and "Lately" beside them; then everyone as uniform, smaller cards (4+ across, your match % on each; offers
green, requests yellow, "No offers yet" / "No requests yet"); one search with a clear button and a result
count; the "Search" tab is now "Discover" (it filters by member type and sorts by match).
- [ ] **"My offers" and "My requests" stay two tabs** (the mockup merged them into one). Merge them?
- [ ] **Profile % doesn't agree with the top bar** (e.g. 86% here, 91% in the bar). Members counts 7 steps
      (name, headline, values, personality, skills, goals, offers); the top bar counts other fields. Pick one
      list and both will use it (the bar is shared code, so it wasn't changed here).
- [ ] **"Members activity" (was "Lately") shows 3, then "Show N more"** (up to 10, as before). OK, or a full page for it?
- [ ] **Words: "Goals & Projects"** on profiles and "a regenerative project" in the member types are about
      people's own life projects, not the portal's tasks, so they kept the word "project". Change them too?
- [ ] **Circle filter**: the chips still wrap (desktop) / scroll sideways (phones) until the app-wide circle
      filter session lands; it will replace them here too.

## Phones (checked at 375px wide, signed out; `web/src/app/v4-mobile.css`)
Done: no page scrolls sideways; Operations and a project's task board scroll sideways one column at a time
(Operations went from ~10,800px tall to ~1,700px); off-centre "Sign in" / "Open →" / "Create account" labels;
search fields' double box; project title no longer squeezed by Subscribe; Governance's four checks and the
Achievements badges stack; fields are 16px so iPhones don't zoom in on tap; avatars load lazily; the Geist
fonts (only the Blueprint wizard uses them) are no longer preloaded on every page.
- [ ] **The board columns now scroll on their own** (each column is at most one screen tall, and you swipe
      between columns). Dragging cards doesn't work on phones anyway (it never did). OK, or would you rather
      keep the long stacked board?
- [ ] **Big pictures are slow on phones.** The banner is 887 KB and the site map 355 KB, served full size
      to a 375px screen, and Supabase stores them with `no-cache`, so every visit asks again. Supabase's
      resizing isn't on this plan (it answers 403). Fix: upload a smaller banner (≈1600px wide, under
      200 KB), or have the branding upload shrink pictures before saving. Avatars are up to 1080px for a
      44px circle: same idea when people upload one.
- [ ] **The landing page is ~19,600px tall on a phone** (every module's preview, one under the other).
      Layout only was touched; if it should be shorter, the content has to change.
- [ ] **The page scrolls inside the shell, not the browser window**, so on iPhone the address bar never
      hides while scrolling. Changing that touches the whole app shell; left for a separate change.
- [ ] **Not checked signed in** (no test account): the task and project pop-ups as bottom sheets, the
      signed-in menu, Meetings (404 when signed out) and the Admin pages on a phone.
- [ ] Some labels on the home explainer, Governance and Operations cards are 8.5–9.5px (set inline);
      readable but small on a phone.

## The menu
- [ ] **Join isn't in the menu** (the prototype doesn't list it). Explorers reach it from the next step on top of
      the menu, and anyone finds it in search. Should it come back for explorers?
- [ ] **Circle leads now see Permissions** (read-only), as the prototype says. Before, only admins saw Users.
- [ ] **Achievements** moved to the menu under your name (and search).
- [ ] **The signed-in menus haven't been looked at in a browser** (explorer, joining member, member, lead, admin):
      there's no test account, so only the signed-out view was checked. Have a look while signed in.

## About Protopia (`/about`)
- [ ] **Facts under the photo are sentences, not numbers.** The tiles read the Blueprint's Country, Land,
      People, Homes and Climate answers, which are written as sentences. The prototype showed short facts
      ("14 ha", "60% primary forest"). To get those, shorten those Blueprint answers, or ask for short
      "fact" fields.
- [ ] **The money side of the plan is still readable on About.** Investors, capital terms and risks are
      under "The whole Blueprint" (folded), for everyone who could read the Blueprint before, explorers
      included. Kept as it was; say if About should leave them out.
- [ ] **Readiness scores and checklists** are only in the planning view (`/about?edit=1`, linked at the
      bottom of About). About shows the written answers only.
- [ ] **Headings over each answer** ("What we answer", "How it started"…) are new reader words over the
      wizard's questions. Check the wording.

## Still open from earlier
- [ ] Dashboard: keep or remove the "For you / Projects / Calendar" chips (I'd remove them).
- [ ] "Open project": which word to use (the lexicon's term is "project").
- [ ] Orientation review: 14 proposals on branch `claude/orientation-review-4e038f`, including when someone
      becomes a joining member, an applicant stage, and the word "newcomer".

## Amenities & tools (`/amenities`) and Admin › Bookings
- [ ] **"Glss house 1"** is spelled that way in the inventory. Fix it in Inventory › Edit if it's a typo.
- [ ] **The map picture is public** (like the banner), so anyone with the link can see the layout of the land.
      Say if it should be for members only.
- [ ] **The calendar is in Admin › Bookings only** (admins and circle leads), as you asked. Joining members
      can already see the whole schedule by the database rules; say if they should get the calendar too.
- [ ] **Tools as a tab:** Tools is one of the category filters (All / Accommodation / Tools / Spaces), not a
      separate page. Say if you want it split out.

## The menu (v4.48.0)
- [ ] **Your photo and role sit at the foot of the menu**, and your account also stays in the top bar. Say if the top bar one should go.
- [ ] **The phone top bar** still shows the logo and name; the prototype has a menu button, the page title and the bell. Next in line.

## About Protopia (v4.52.0, laid out as the prototype)
- [ ] **Some Blueprint answers say the same thing two or three times** (the daily rhythm, rituals, the land). The page shows what's there; tidying those answers in the Blueprint makes it read as tight as the prototype.
- [ ] **No second photo for "Our story"**: the share image is a screenshot of the portal, so it's left out. Upload a real photo as the share image (Blueprint › Look and feel) and say if it should show there.
- [ ] **Facts are the first words of each answer** ("14 hectares", "30 people at a time"). Shorten the answers if a fact reads oddly.

## Pages laid out as the prototype (v4.53.0–v4.57.0)
- [ ] **Check signed in**: Meetings (list, a meeting page, the leads' box), Agreements (Yours), your own profile (Ask to join a circle), the Join steps, and voting on a proposal as a circle lead / admin. I could only check these signed out.
- [ ] **Governance shows open proposals only** (as before), so the prototype's Open / Decided chips show just "Open". Say if decided proposals should be listed too.
- [ ] **Agreements**: the prototype's "To answer" tab is the admins' own Agreements page today (leads answer offers on each project's board). Say if leads should get a "To answer" list here.
- [ ] **Circles**: a circle's page lists its open projects (not finished ones). The circle card shows the circle's emoji where the prototype has an icon.
- [ ] **Calendar**: back to the calendar as it was, opening on the week (your call). "See all events" links from Home and the Dashboard still open the list.

## Meetings at a glance (v4.60.0)
- [ ] **Check signed in**: the new /meetings rows were checked locally with made-up meetings only (desktop and phone). Look at the real list once it's live: circle tags, the week groups, titles with other date formats.
- [ ] **Titles lose a leading date** ("19.11.2026 …", "2026-11-19 …") only on the list; the meeting page and the second-brain note keep the full title. Say if the assistant should stop putting the date in titles instead.
- [ ] **Summary line** is the summary's first point only. Say if two lines read better.
- [ ] **Still open from the first proposal**: a v4 upload page, showing where each meeting landed in the second brain, and decisions as their own list (needs the assistant to extract them).

## Reviewing a meeting, for leads (v4.71.0)
- [ ] **Check signed in** on a real meeting: the "Review this meeting" card sits at the top of the right column; the green button is on the first unfinished step. Only checked locally with a made-up meeting.
- [ ] **Email the notes** goes to the leads of the meeting's circle (plus the always-to list), not the attendees. Say if attendees should get it too.
- [ ] **Second brain step** shows the note's path; members (not leads) still see the plain "Saved in the second brain" link.
- [ ] **Meeting dates**: a meeting saved with a date only now shows its own day (it showed the day before).

## Meeting names and tasks (v4.100.0)
- [ ] **Names without the date**: look at /meetings, a meeting page and a Circle's meetings once signed in.
- [ ] **Stricter tasks**: after the next few meetings, check the assistant didn't leave out real work. Say if it's too strict.
