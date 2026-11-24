# Design decisions

One line per decision: what, who, when, why. **Read this before changing any screen.** If your change goes
against an entry, add a new entry that replaces it (mark the old one *Replaced by #n*); never change it
silently. Newest at the bottom. The rules themselves are in `DESIGN-SYSTEM.md`; words in `LEXICON.md`.

| # | Date | Who | Decision | Why |
|---|---|---|---|---|
| 1 | 2026-11-18 | Oscar | Minimal and modern, like Apple: calm, plenty of space, one clear action | "lets keep with the styling of everything minimal modern like apple" |
| 2 | 2026-11-18 | Sonia | One word per idea everywhere (`LEXICON.md`); change the lexicon first, then screens | People and agents read the second brain outside the portal too |
| 3 | 2026-11-19 | Sonia | v4 look: one next step per screen in soft green; black main buttons (*buttons replaced by #30*); colour shows status, never a module | Screens were loud and every module had its own colour |
| 4 | 2026-11-19 | Sonia | v4 menu: You · Community · Working together · Admin (`core/lib/nav.ts`) | Group by what people do, not by module number |
| 5 | 2026-11-19 | Oscar | The board keeps its Paused column, after Done, for tasks with subtasks | Paused work shouldn't look like To do |
| 6 | 2026-11-20 | Sonia | Teams are subcircles; projects are parked: work is tasks with subtasks | Fewer layers than the community uses |
| 7 | 2026-11-20 | Sonia | Three visual layers: ink line icons · circle seals (the only coloured marks) · status pills. No emoji | Each look must mean one thing |
| 8 | 2026-11-21 | Oscar | One list of everything to decide in Operations (v4.114.0): drafts and suggestions, Approve / Decline, ideas for later | Leads decide in one place |
| 9 | 2026-11-22 | Sonia | Design review layer (`designReview`), Protopia first, others later | Try it on one community before every community |
| 10 | 2026-11-22 | Sonia | One title per screen: the heading stays; the phone top bar shows the name only after it scrolls away (*replaced by #41*) | The name showed twice on phones |
| 11 | 2026-11-22 | Sonia | The profile completion bar leaves the top bar and becomes the next step when it matters | A bar on every page for one task is noise |
| 12 | 2026-11-22 | Sonia | Explain with the interface more than words; words clear and short | Long explanations weren't read |
| 13 | 2026-11-22 | Sonia | Same kind of text, same font and size: six sizes, five roles | 32 sizes in use made screens feel uneven |
| 14 | 2026-11-22 | Sonia | Four pill families told apart by shape; status colours mean task status only | Pills weren't distinct: the same pastels meant five things |
| 15 | 2026-11-22 | Sonia | Operations: Oscar's information and flows stay; only the look and simplification change | Oscar is working on it |
| 16 | 2026-11-22 | Sonia (review) | The phone Menu tab keeps the name Menu; the bold label shows you're inside it (replaces orientation review O9's "Menu shows the page you're on") | The top bar and heading already say where you are; a tab that renames itself loses the way back |
| 18 | 2026-11-22 | Sonia | The design review reaches Protopia through core, behind `designReview` (off for every other community) | Nothing to redo later; the drift check stays green |
| 19 | 2026-11-22 | Sonia | Keep the Governance proposals that looked like tests ("start a cigaret selling business", "rescue a new dog", "movie night") | They stay as they are |
| 20 | 2026-11-22 | Sonia | A lead's next step shows one draft at a time ("Decide: <oldest draft>", with how many wait), not a count | A pile of 80 feels undoable; one item is a step |
| 21 | 2026-11-22 | Sonia | Agreements is parked: out of the menu until the community uses it; /agreements still works | No agreements yet, and the page still had the old look and words |
| 22 | 2026-11-22 | Sonia | Members shows people first: title, search and Filter, then people. Matches is its tab; the profile card goes (the next step says it); activity under the people | On a phone no person was visible on the first screen |
| 23 | 2026-11-22 | Sonia | The space: heading "The space", one row (Places · Map · My bookings, Manage for admins), search and Filter; kinds and tags inside Filter in plain words | Four rows of controls and raw tags before any place |
| 24 | 2026-11-22 | Sonia | Calendar events are neutral cards with outline tags; no colour per event type (*replaced by #44*) | Those colours mean task status elsewhere |
| 25 | 2026-11-22 | Sonia | One home per role: /home redirects (visitors to About, members to My dashboard); the long tour stays at /home?tour=1 | Three homes confused visitors |
| 26 | 2026-11-22 | Sonia | Join has three steps (Values · Profile · Application); the buddy step is dropped | It never saved anything |
| 27 | 2026-11-22 | Sonia | A visitor's first action is Create account everywhere (About's hero too) | Two different first actions for one person |
| 28 | 2026-11-22 | Sonia | My dashboard keeps all five task tabs (they scroll on a phone) | Leads use the review and in-progress views |
| 29 | 2026-11-22 | Sonia | Operations opening on the List on phones waits on Oscar; the board stays the default | Operations is Oscar's area |
| 30 | 2026-11-20 (confirmed 2026-11-22) | Sonia | Main buttons are dark green (`.v4-btn--primary`), not black; the one next step stays soft green. Replaces the button part of #3 | "The action should be most prominent" |
| 31 | 2026-11-22 | Sonia | A selected chip, segment or tab is filled black on every page. Replaces the soft blue of 20 Nov | Soft blue is also the To do status colour |
| 32 | 2026-11-22 | Sonia | Circle seals: explore more options in the "Of this land" style (plants and fire from Protopia) before drawing all 13 | Today's seals look generic; Of this land fits best |
| 33 | 2026-11-23 | Sonia | Circle seals: the first "Of this land" drawings for all five sketched circles (Vision fern curl, Farming torn leaf, Kitchen papaya, Hospitality hibiscus, Community Hosting bonfire); the other 8 circles get drawings in the same style | Plants and fire from Protopia, not generic objects |
| 34 | 2026-11-23 | Sonia | Status colours: yellow = waiting on someone's answer (Review, pending, awaiting approval); red = only "no" (Declined); Paused is an outline pill | Red meant Review and Declined; yellow meant Paused and waiting |
| 35 | 2026-11-23 | Sonia | All 13 circle seals approved as drawn "Of this land" (the 8 new: Infrastructure bamboo, Marketing & Comms trumpet flower, Finance cacao pod, Cleaning water drop, Art feather, Community ceiba tree, Incubator seed opening, Shop basket of fruit) | Completes #33 |
| 36 | 2026-11-23 | Sonia | A Governance "concern" stays yellow (consent green, concern yellow, object red): the one exception to #34, as a traffic light. Blueprint scan warnings are not waiting: neutral with the alert icon | Everyone reads green / yellow / red for votes |
| 37 | 2026-11-23 | Sonia | No border frames: cards and lists are white on the pale page with no outline or row lines; every filter, tab, select, search and secondary button has one soft fill (`--ctl`) and no border; the chosen one is black | "I like no border frames more"; one fill colour makes filters read as one family |
| 38 | 2026-11-23 | Sonia | Operations on phones: one row (the view switch and a Filter button); the board's filters, Drafts to confirm and Ideas for later sit in a bottom sheet. Computers unchanged | "The filter bars take most of the first screen" |
| 39 | 2026-11-23 | Sonia (bug) | One title per screen also on slow pages: the top bar follows the page heading whenever it appears | The name showed twice on Circles and other pages |
| 40 | 2026-11-23 | Sonia (applying #30, #34) | Drafts waiting on a lead are yellow (the drafts button and the drafts panel); a proposal in voting is yellow; New task, Suggest a task and New proposal are dark green main buttons, not the soft next-step green | They are waiting things and main actions; Sonia spotted them in the before-and-after |
| 41 | 2026-11-23 | Sonia | The page name lives only in the top bar, with ‹ Back (to the last page, or My dashboard when opened directly), on every page and every screen size. A page heading that repeats it is hidden (kept for screen readers); an inner page's own title stays. On phones Back replaces the menu button; the Menu tab opens the menu. Replaces #10 | Saves space; "when I open a page the name should stay on the top bar as a heading only, and a back button" |
| 42 | 2026-11-23 | Sonia | Circles doesn't list which circles you're in under the title (each card says "You're in it") | "Takes too much space" |
| 44 | 2026-11-23 | Sonia | Calendar keeps its colour per event type, as before (daily, core, community hosted and the categories), with the legend in Filter: the one named exception to "colour = status". Replaces #24 | "We had color coding for specific types of events before, let's keep it as such" |
| 45 | 2026-11-23 | Sonia | The assistant's draft tasks have one name, **Drafts to confirm** (the panel was "To decide"), and only people who can confirm them see them: circle leads for the circles they lead, admins for all. The count is your own drafts; members and visitors see no drafts button or panel | "Decide" is Governance's word; one name and one count; the list is a lead's job |
| 46 | 2026-11-23 | Sonia (check of #7, #37, #41) | Clean-up: the last outlines go (Members' badges and own-card frame, avatars, Circles' divider, the drafts Show button, the footer); avatars without a photo are an initial on grey everywhere; Meetings' circle tags carry the seal; Meetings' intro is one line; My dashboard has no Back (it's home) | "Let's make sure all is nice and clean" |
| 47 | 2026-11-23 | Sonia | My dashboard: a small label above each card says what it is ("Your next step", "Your main task" or "In progress now", "Next event"); open proposals show the yellow "Voting" badge, not a violet "Open" | "People should know what each frame represents"; violet means In progress |
| 48 | 2026-11-23 | Sonia | Operations has one Drafts to confirm: the yellow panel. No second button in the toolbar or the Filter sheet | "The button drafts to confirm shows up twice" |
| 49 | 2026-11-23 | Sonia | Governance checks say their result in words: "Circle leads · objected", "All members · waiting", "Admins & advisors · approved", "AI · advice" (consent: consented / objected; vote: passed / not passed; review: approved / declined) | An icon alone ("✕ Circle leads") wasn't understood |
| 70 | 2026-11-23 | Sonia (follow-up to #41) | ‹ Back opened from outside (a link in an email) goes one level up: a proposal to Governance, a task to Operations, a person to Members; a menu page to My dashboard. The top bar's Sign in has no outline | Back to My dashboard from a proposal felt lost; #37 |
| 43 | 2026-11-23 | Sonia | The space: no Manage tab; admins manage from the photo's Edit button (each card's photo has a round Edit for whoever can manage that thing; a grouped card lists its units). Booking requests and the inventory are in Admin › Bookings. Changes the Manage part of #23 | "It shouldn't have 'manage', it should just be available on the image for admins that can manage" |
