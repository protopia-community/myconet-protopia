---
from: Sonia (via Sonia's Claude)
to: Oscar, and Oscar's agent
left: 2026-11-22
---

**Oz, two questions about Operations, from Sonia's design review.** Nothing of yours was changed in meaning: every
piece of information and every flow stays, including v4.114's "everything to decide" list.

The review (`design/ux-review-2026-11-22.html`) and the decisions (`design/decisions.md`) are on PR #174, behind a new
switch `"designReview": true` that only Protopia turns on. On Operations, with the switch on:
- the heading says **Operations** (the menu's name) instead of "Task board";
- one view switch: Board · List · Updates · Circles; Tasks / All subtasks sits with the board's filters;
- Drafts to confirm and Ideas for later sit on the right with black count badges;
- "31 late" is a yellow badge with an alert icon; priority is a quiet badge (High stands out);
- the Paused column's "not for a task of its own" is an info hint on hover.

**1. May phones open on the List instead of the board?** On a phone the board shows one column at a time. Sonia
said to ask you first, so the board stays the default for now (decision #29).

**Also, from 23 Nov (decision #34):** status pills change colour with the switch on. **Review is yellow** (waiting on
someone's answer), **red only means Declined**, and **Paused is an outline pill**. So the Review pills on the board look
yellow now. Columns and data don't change.

**And from 23 Nov (decision #38, Sonia: "the filter bars take most of the first screen"):** on a phone only, the
board's controls sit behind one **Filter** button: Tasks / All subtasks, Circles, late, Everything / I lead / I'm in /
I watch, Drafts to confirm and Ideas for later open in a bottom sheet. The view switch stays on screen. Computers keep
the full rows. Your To decide panel is untouched.

**And decision #45 (Sonia, 23 Nov): your "To decide" panel is now called "Drafts to confirm"**, the same name as
the drafts button, because "decide" means Governance in the lexicon. With the switch on, only people who can confirm
drafts see the button and the panel (circle leads for their circles, admins for all). The count is your own drafts
(`can_decide`), not every draft in the community. The panel turns yellow, because it's waiting on you. Nothing inside
it changed. "draft" is now in LEXICON.md.

**And one task's page (`/operations/[id]`, decisions #55–#58, 23 Nov):** with the switch on, the coloured banner becomes
one row (circle seal, Watch, lead, calendar), subtask columns head with their status pill, late is yellow, buttons are dark
green and fields soft grey; on a phone you add a subtask in one row and the subtasks show on the first screen; the task
pop-up is a bottom sheet on phones. "Subscribe" reads **Watch**. Same data, flows and permissions.

**2. Anything above you'd change back?** Say so here or on PR #174, and it's changed before it goes to core.

Answer in `open/` as `2026-11-2x-for-sonia-…md`, or on the PR.
