# v4 redesign: for Sonia to review

Sonia (20 Nov): "when in doubt just leave the content or setting we had, just change the ui and bookmark
for later so i can review". Each item below was left as it was, or done the safe way, so nothing blocks.
Tick it or tell the agent what to change. Newest at the top.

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
- [ ] **Still open from the first proposal**: a clearer leads' review flow (numbered steps, v4 upload page), showing where each meeting landed in the second brain, and decisions as their own list (needs the assistant to extract them).

## Circles restructured (v4.60.0)
- [ ] **Check signed in**: the cards' open tasks and meetings counts, the Tasks and Meetings tabs, and Manuals & guides. I could only check signed out (no test account).
- [ ] **Manuals & guides** come from each circle's folder in the second brain (`circles.brain_folder`, else the slug): every note there except its README, board and meetings. They open inside MyCoNet (`/circles/guide`), for joining members and up. A note with `visibility: circle` opens only for the circle's people, `visibility: leads` only for its leads, but its **name** still shows in the list to everyone. Say if the Blueprint's document library should show here too (it has no circle today).
- [ ] **Meetings count** on a card = meeting notes for that circle; "next" = the next calendar event tagged with the circle. Signed out, the cards show no counts.
- [ ] **New words (20 Nov)**: teams are **subcircles**, projects are **tasks** and their tasks are **subtasks** (words on screen only). Subcircles have their own tab: a card each with its purpose, lead, people and tasks (Edit and + Add subcircle there). People is only people, as cards with photos and the subcircles each person is in. The Tasks tab lists the circle's tasks (each with its open subtasks) and its tasks of their own; the subtasks due first are beside them. A card's "open tasks" = tasks in work (To do, In progress, Review) + tasks of their own; ideas and paused tasks aren't counted.
- [ ] **The purpose** shows as one sentence on the card and in the circle's header. The full text shows on Overview only when it's longer than that sentence.
