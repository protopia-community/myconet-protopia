---
bump: minor
title: Circles keep their roles and responsibilities, written in the portal or the second brain
public:
  - A circle's Manuals & guides shows each role with what it looks after, then its responsibilities. Each responsibility says who holds it, about how long it takes a day or a week, and how to do it, step by step.
  - Circle leads and subcircle leads add roles and responsibilities and edit them in the portal, each on its own; a responsibility's steps can come from a .md, .txt or .pdf file. Each save goes into the second brain with their name, so every change can be seen and undone.
---
Sonia (1 Dec): "a better way to upload and edit manuals for circle and subcircle leads - currently there is no way to
do so", entered "through protopia-brain" or the portal, "organized by roles and responsibilities", starting from the
kitchen lead (Emi's handover meeting). The shape was agreed at the coherence check-in of 28 Nov and confirmed by Sonia
on 4 Dec: the role's description, then its responsibilities, "kind of micro roles just like kitchen is circle and
there are also subcircles", each "with a clear description, time estimate daily and weekly" and an "sop step by step".
Manuals & guides (v4.63.0) only read the circle's folder of the second brain.

Now a circle's folder holds `roles/<role>/README.md` (the role) and `roles/<role>/<x>.md` (each responsibility:
`held_by`, `time_daily`, `time_weekly`, `when`, then Steps and Done when), as described in
`web/src/modules/m17-org/README.md`. The tab shows each role as a card with its responsibilities (holder, time); a
role's page shows its description, its responsibilities and the rest; a responsibility's page shows its role, holder,
time and steps. Admins, the circle's leads and its subcircles' leads get + Role / + Responsibility / Other guide and
Edit (`/circles/guide/edit`, separate fields for description, time and steps), saved through `POST
/api/circles/guides` into the second brain (refuses an edit when the note changed meanwhile; keeps unknown front
matter; links a new responsibility from its role; logs `guide_add` / `guide_edit` in `agent_actions`). Leads-only
notes stay hidden from others on the tab too. Manuals render with `GuideText` (checklists, numbered steps, tables,
links between notes, React only). Files: `web/src/modules/m17-org/{lib/guides.ts,lib/guide-access.ts,
lib/circle-extras.ts,GuideText.tsx,GuideEditor.tsx,ResponsibilityList.tsx,CirclesV4.tsx,circles-v4.css,README.md}`,
`web/src/app/circles/guide/{page.tsx,edit/page.tsx}`, `web/src/app/api/circles/guides/route.ts`. No migration, no new
secret (uses `SECOND_BRAIN_GITHUB_TOKEN`).
