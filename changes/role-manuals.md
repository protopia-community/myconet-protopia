---
bump: minor
title: Circles keep their roles, responsibilities and guides, written in the portal or the second brain
public:
  - A circle's tab Manuals & guides is now Roles & guides. It shows each role with what it looks after. A lead's role is split into roles, like a circle into subcircles, each with who holds it and about how long it takes a day or a week; every role lists its responsibilities, each with its steps. Guides are for everyone who uses the circle's spaces or work.
  - Circle leads and subcircle leads add roles (on their own or inside a lead's) and responsibilities and edit them in the portal, each on its own; a responsibility's steps can come from a .md, .txt or .pdf file. Each save goes into the second brain with their name, so every change can be seen and undone.
---
Sonia (1 Dec): "a better way to upload and edit manuals for circle and subcircle leads - currently there is no way to
do so", entered "through protopia-brain" or the portal, "organized by roles and responsibilities", starting from the
kitchen lead (Emi's handover meeting). The shape was agreed at the coherence check-in of 28 Nov and confirmed by Sonia
on 4 Dec: the role's description, then its responsibilities, "kind of micro roles just like kitchen is circle and
there are also subcircles", each "with a clear description, time estimate daily and weekly" and an "sop step by step";
then, the same day, "more like the responsibilities are roles": the lead holds roles, each with its holder, time and
own responsibilities. Then she settled the words (LEXICON.md, "Roles and guides"): role, responsibility, steps (the
SOP, inside the responsibility), guide and task; "manual" and "SOP" leave the screens, the tab is Roles & guides, and a
role's `team:` is `subcircle:` (older notes still read, as do `sops/` notes, now guides).
Manuals & guides (v4.63.0) only read the circle's folder of the second brain.

Now a circle's folder holds `roles/<role>/README.md` (a role: `held_by`, `time_daily`, `time_weekly`),
`roles/<lead>/<role>/README.md` (a role inside a lead's, `part_of: <lead>`) and `roles/…/<x>.md` (each
responsibility: `time_daily`, `time_weekly`, `when`, then Steps and Done when), as described in
`web/src/modules/m17-org/README.md`. The tab shows each role as a card with its roles (holder, time, how many
responsibilities) and its responsibilities (time); a role's page shows its description, holder and time (or, for a
lead's, how many roles and responsibilities), then its roles and responsibilities and the rest; a responsibility's page
shows its role, holder, time and steps. Admins, the circle's leads and its subcircles' leads get + Role (on its own or
inside a lead's) / + Responsibility / + Guide and Edit (`/circles/guide/edit`, separate fields for description,
time and steps), saved through `POST /api/circles/guides` into the second brain (refuses an edit when the note changed
meanwhile; keeps unknown front matter; links a new role from its lead's README and a new responsibility from its
role's, written like the links already there; roles go one level deep; logs `guide_add` / `guide_edit` in
`agent_actions`). Leads-only
notes stay hidden from others on the tab too. Notes render with `GuideText` (checklists, numbered steps, tables,
links between notes, React only). Files: `web/src/modules/m17-org/{lib/guides.ts,lib/guide-access.ts,
lib/circle-extras.ts,GuideText.tsx,GuideEditor.tsx,ResponsibilityList.tsx,CirclesV4.tsx,circles-v4.css,README.md}`,
`web/src/app/circles/guide/{page.tsx,edit/page.tsx}`, `web/src/app/api/circles/guides/route.ts`, `LEXICON.md`. No migration, no new
secret (uses `SECOND_BRAIN_GITHUB_TOKEN`).
