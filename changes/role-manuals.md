---
bump: minor
title: Circles keep role manuals and SOPs, written in the portal or the second brain
public:
  - A circle's Manuals & guides now puts its Roles first, then its SOPs. A role manual says who holds the role, what it looks after each day and week, the first week and how to hand it over, and lists its SOPs.
  - Circle leads and subcircle leads write and edit manuals in the portal: start from a template, or bring in a .md, .txt or .pdf file. Each save goes into the second brain with their name, so every change can be seen and undone.
---
Sonia (1 Dec): "a better way to upload and edit manuals for circle and subcircle leads - currently there is no way to
do so", entered "through protopia-brain" or the portal, "organized by roles and responsibilities", starting from the
kitchen lead (Emi's handover meeting). Manuals & guides (v4.63.0) only read the circle's folder of the second brain.

Now a circle's folder holds `roles/<role>.md` (role manual) and `sops/<sop>.md` (SOP, `roles:` in its front matter), as
described in `web/src/modules/m17-org/README.md`. The tab groups Roles, SOPs, then the rest; a role's page shows who
holds it, its status and the SOPs that name it; an SOP shows its roles. Admins, the circle's leads and its subcircles'
leads get + Role manual / + SOP / Other guide and Edit (`/circles/guide/edit`), saved through `POST
/api/circles/guides` into the second brain (refuses an edit when the note changed meanwhile; keeps unknown front
matter; logs `guide_add` / `guide_edit` in `agent_actions`). Manuals render with `GuideText` (checklists, numbered
steps, tables, links between notes, React only). Files: `web/src/modules/m17-org/{lib/guides.ts,lib/guide-access.ts,
lib/circle-extras.ts,GuideText.tsx,GuideEditor.tsx,CirclesV4.tsx,circles-v4.css,README.md}`,
`web/src/app/circles/guide/{page.tsx,edit/page.tsx}`, `web/src/app/api/circles/guides/route.ts`. No migration, no new
secret (uses `SECOND_BRAIN_GITHUB_TOKEN`).
