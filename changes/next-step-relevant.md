---
bump: minor
title: The next step shows only what's yours (a community switch)
public:
  - Communities that turn on "nextStepMine": your next step is now only something that's really yours: a person waiting on you (with their name and photo), a review of a stay you just left, your late tasks, a task due today or tomorrow, or a profile under 60%.
  - When nothing like that is waiting, there's no next-step card, and the card takes one line each for the title and the detail.
---
Sonia (29 Nov): an admin's next step read "Decide: <a meeting draft assigned to someone else>", which looked like a
vote and wasn't hers. `reviewMenuState` (`core/lib/menu-server.ts`) now ranks, for everyone joined: people waiting
(applications, stay requests, booking requests, oldest first, with the person's name and avatar), a stay review
(stage `left`, check-out in the last 14 days, only when the new `stays.reviewUrl` is set), late tasks (one by title,
more as a count), a task due today or tomorrow, a profile under 60%; else no card. Drafts, votes and "Find a task to
help on" left it. `NextStep` has `who` and `external`; `MenuV4` shows the photo or initial and clamps both lines;
My dashboard hides its green box when there's no step. `loadStaysToReview` returns the oldest booker.
Behind a new switch, `"nextStepMine": true` (`core/lib/instance.ts › NEXT_STEP_MINE`, needs the design review), off
by default: without it `everyoneStep` keeps the earlier next step (drafts, votes, "Find a task to help on") and the
card its two-line look (the one-line cut is `.mv4-next--mine`). Protopia turns it on. Decision #134 replaces #20 where
the switch is on. No migration.
