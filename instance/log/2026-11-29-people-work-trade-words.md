# 2026-11-29 — People: hours and food, every field, one word per idea (#279 live, see `2026-11-29-pr-279-people-hours-food-live.md`)
- Sonia's review of the live People grid (28 Nov): who volunteers and how many hours; volunteers who don't pay a bed
  must pay food; every button and pill clear; Alban's fields; "on-site" vs "staying"; fields unreadable with the side
  panel open; Alban (On site, no stay) missing from the list.
- Found on the live database (counts only): hours a week recorded for 3 of 20 open stays; the 18 stays imported from
  the room bookings have no hours and no amount (11 show Fully paid with nothing recorded). Alban has presence
  "On site" and no stay, so he only showed under Everyone.
- Rule from Sonia: **20+ hours a week = a dorm bed covered + food $20 a day; a nicer place = the difference plus food**
  (built in #280 as `stayPrice`; #279 merged it and uses it for the stay page and People's To be paid). What fewer hours are worth is a separate
  proposal (session "Work-trade hours → room price proposal"; log `2026-11-28-work-trade-pricing-proposal.md`).
- Built: decision #129, `changes/people-work-trade-words.md`, LEXICON rows (On site, Approve, Hours a week · Bed and
  food · Food, hospitality lead, the team, Booker · Placeholder profile, Grid / Cards). No migration, no secret.
- Checked: lint (0 errors), type check, icon check, skills check; screenshots of a local preview with made-up people
  (`design/screenshots/people-hours-food-2026-11-29/`). Database boundary check not needed (no policy change).
- Open (waiting on Sonia): does the team living on site (Alban, Oscar, Sonia) owe food through this rule? (today: yes,
  if their stay has 20+ hours); the Type "Guest" vs the tier "Guest"; the core screens' wording (MyCoNet → Portal on
  screen, steward vs circle lead, agreements' Pending words) is a separate change across modules.
- Overlap: `claude/bookings-work-trade` (another session) also edits LEXICON.md, StayPage.tsx, messages.ts and
  sheets.css; whichever ships second merges main first.
- Core part of the wording review: regen-Tribe/myconet#194 (live as v4.158.1, see `2026-11-29-core-194-one-word-live.md`): "{community} Portal"
  instead of MyCoNet on screens, emails and second-brain notes; "a steward" for join applications; "the assistant";
  "Proposed" for agreements; Members' card. Files that #193 edits wait for it.
