---
bump: minor
title: Operations board review: a window for every task, focus mode, tags, avatars and who added it
public:
  - A task with subtasks opens in a window over the board too, with its subtasks at the bottom and Open full page.
  - Change a task's status in its window and the card moves on the board straight away.
  - Focus mode shows only To do, In progress, Review and Done.
  - Tags on tasks (e.g. Shopping list, Research), shown on the cards, with an All tags filter.
  - The back arrow from a task's page brings back the board's filters.
  - Assigned to shows each person with a round avatar and their full name, with a search.
  - Circle in a task's window shows each circle with its own icon.
  - Tags have delicate colours, one per tag.
  - Each task says who added it: a member, or the assistant from a meeting.
---
Protopia's Operations board review, 28 Nov (Sonia with Alex and Alban). M07; builds on Oscar's five-column board
(v4.152.3), priority on the card (v4.153.0) and filters in the address (v4.147.0), which stay as they are.

- **The card moves at once.** The board kept its own copy of the tasks and never took fresh rows from the server, so a
  status changed in the Drafts panel's task window or the List left the card in its old column until a reload.
  `OpsClient` now takes fresh rows after `router.refresh()`, and `TaskModal` announces every save and delete on the
  page (`emitTaskChange` / `onTaskChange`), so every list showing the task updates straight away. The List tab reads
  the board's copy too, and a change made in the List or in the Drafts panel's rows (`TaskQuickEdit`) is announced the
  same way.
- **One way to open a task** (Sonia: "a popup initially and then option to open full page (like asana)"). A task with
  subtasks opened as a page and a task without them as a window. Its card now opens `ProjectModal` over the board: name,
  status, lead, deadline, circle and subcircle, tags, description, "Added by", and its subtasks at the bottom (open one in
  its window, tick it done, add one), with **Open full page** for offers, updates and events. ⌘/Ctrl-click still opens
  the page. A subtask's window has **Open full page** too (its task's page with the subtask open). Same edit rule as the
  task page (`projectEditBlock`; the database checks again); read-only for others.
- **Focus mode**: a **Focus** button beside Filter (`?focus=1`) shows only To do · In progress · Review · Done, sharing
  the width (`.ops4-board--focus`). Off by default; the five-column scrolling board is unchanged.
- **Tags**: `tags text[]` on `deliverables` and `projects` (at most 10, 1–30 characters each, GIN indexes), migration
  `20270115000000_task_tags.sql`. `TagPicker` in the task window, the new window and the task page's settings: type one,
  or pick one already used on the board (Shopping list and Research are offered before there are any). Pills in delicate tints (one per tag name) on the
  cards and the window's subtask rows; an **All tags** filter on the board (`?tag=`), counted on the phone's Filter button.
- **Filters after a task's page.** The top bar's back arrow went back through the browser only when it knew the last page;
  after a fresh load, or opening the same task twice, it went to plain `/operations`. The board now remembers its address
  with filters for the tab (`core/lib/section-return.ts`: `rememberSectionUrl`, `sectionUrl`), used by the arrow's
  fallback (`AppTopBar`) and the task page's "← Operations". Choosing All subtasks no longer replaces Next's history
  state with null.
- **Assigned to** (`PersonPicker`): a list with round avatars (photo, or initials; a photo that doesn't load shows the
  initials), full names, "Me", a search box, and "Type a name…" as before. `loadTaskOptions` reads `avatar_url`.
- **Circle** (`CirclePicker`): the task window and the new window choose a circle from a list with each circle's seal,
  in the people picker's look (a native select can't show them). Other circle dropdowns (List, Drafts panel, meetings,
  events, map) are a follow-up.
- **Added by**: the task window and the new window say who added the task: a member (from `created_by`), or "the
  assistant, from a meeting" (`source`). A task just added in the window shows it at once (the database fills `created_by`). Signed-in people only, like
  assignees (decision #73).
- `LEXICON.md`: tag, focus mode, added by, Open full page.
- Second brain: tags and who added a task are task fields; when tasks reach the second brain they belong in its front
  matter. Only meetings are written today, so that's a follow-up.

A window only writes `tags` when it loaded them or tags were added, so a list that didn't read them can never clear
them.

Migration: `20270115000000_task_tags.sql` (adds two columns, a check function, two constraints, two indexes; safe to
re-run). **Apply before deploying**: the board reads `tags`. Checked on a local Postgres 17: re-run, a valid save, and
the three rejected cases (a blank tag, over 30 characters, over 10 tags).
