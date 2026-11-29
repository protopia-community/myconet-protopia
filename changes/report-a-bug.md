---
bump: minor
title: Report a bug, with a picture of the screen
public:
  - "Report a bug" in the menu under your name: say what went wrong, or ask for a feature, and a picture of your screen goes with it so the team sees what you mean. You see the picture first and can leave it out.
  - Admins find them in Admin › Reports, with a line in the bell while one is new.
---
Sonia: "add a report a bug button to the top right dropdown, where a person can choose that it is a feature request;
can it capture their screen in the moment of clicking, so we see what they mean?" and "maybe it just lands in our
agents notes? … MyCoNet should remain as simple as possible".

- **Report a bug** in the menu under your name (`AppTopBar`): closes the menu, takes a picture of the visible page
  with `modern-screenshot` (loaded only on click; scrolled as the person sees it), then opens `ReportDialog`:
  Something's wrong / Feature request, a text box, the picture with a box to leave it out.
- **`/api/reports`**: POST saves the report as the person (RLS) and the picture in the private `bug-reports` bucket
  (service role); PATCH lets an admin mark one done.
- **Admin › Reports** (`/admin/reports`, a tab beside Questions): New, Bugs, Feature requests, Done; each with the
  words, who sent it, the page (a link), the browser and the picture (signed link). The bell shows admins how many
  are new.
- **Second brain**: when it's on, each report is also a note in `knowledge.reportsFolder` (default
  `operations/reports`, new key) so agents can pick it up, updated in place when marked done. The note has the words
  and the page, never the picture or the person's name (a picture can show members' personal data): it links to
  Admin › Reports.
- **Migration** `20270117000000_bug_reports.sql`: the `bug_reports` table (send your own; admins read and update) and
  the private `bug-reports` bucket (admins read; only the server writes).
