# 2026-12-02 — Role manuals and SOPs (#336 and second-brain #2 open, not merged)

- Portal: Manuals & guides by role (Roles, SOPs, the rest); circle and subcircle leads add and edit manuals in the
  portal, saved into the second brain. Core exception for now (`instance/LOCAL-CHANGES.md`), `changes/role-manuals.md`.
  No migration, no new secret.
- Second brain: branch `claude/role-manuals` of protopia-second-brain (PR open): the kitchen lead's role manual (shared
  since 20 Nov, five parts each with a holder), the kitchen closer, seven kitchen SOPs, templates in `_templates/`, and
  `community coordination operations/role-manuals-and-sops.md`. Written from the kitchen circle's handover meeting
  with Emi (16 Nov) and the syncs of 10–20 Nov.
- Checked: lint and type check; a local preview with the brain branch's notes at 1280 and 375
  (`instance/design/screenshots/role-manuals-2026-12-01/`). Not checked: saving signed in (no local session); try it on the
  live site after merging, on a test note.
- Waiting on: Sonia to review both PRs; the kitchen circle to fill in who holds each part of the kitchen lead; Alban
  for the oven and gas steps.
- 2026-12-04, checked signed in (local, Protopia's database, the test account, a throwaway second-brain branch since
  deleted): a joining member reads manuals but gets no add or Edit (API 403, edit page 404) and can't open a
  leads-only note, nor see it in a role's SOP list; an explorer can't open manuals; a Kitchen circle lead adds an SOP
  (commit as MyCoNet agent with their name, `guide_add` row) and saves the Kitchen lead manual unchanged (body and
  front matter kept); a stale edit is refused (409), a path outside the circle (400), another circle (403). The test
  account is back to explorer. One `agent_actions` row (`guide_add`, "TEST portal check SOP") stays: it points at the
  deleted test branch. Fixed: role checks use the `roles.ts` helpers; a portal save adds `portal:` (the link back) to
  the note's front matter.
- 2026-12-04, reworked to the shape agreed at the coherence check-in of 28 Nov and confirmed by Sonia today: a role's
  description first, then its **responsibilities**, each its own note (like a subcircle of the role) with a
  description, holder, time a day and/or a week, when, and its SOP step by step. Second brain (`claude/role-manuals`,
  83d2293 and 910d681): `kitchen/roles/kitchen-lead/` (README + menu and schedule, stock and shopping, dinner check-in,
  food safety, new cooks; the seven SOPs moved into them) and `kitchen/roles/kitchen-closer/` (README + closing the
  kitchen); templates, the how-to note and AGENTS rule 11 follow. The times are first estimates, to correct after a week.
  Portal: the tab shows each role as a card with its responsibilities (holder, time); + Role / + Responsibility / Edit
  with separate fields for description, time and steps; a new responsibility is also linked from its role's README;
  leads-only notes stay hidden on the tab too. Checked signed in again on a throwaway branch (since deleted): lead
  edits a responsibility (only front matter changes, text kept, section order kept) and adds one (note + README link,
  two commits); joining member reads only (edit 404, API 403), leads-only note hidden on the tab, the role and its own
  page. Two more `agent_actions` test rows stay (`guide_edit` "Dinner check-in", `guide_add` "TEST water refill"), both
  on the deleted branch. Test account back to explorer. Screenshots: `instance/design/screenshots/role-manuals-2026-12-04/`.
  Found while looking for the agreement: the 28 Nov meeting never reached the second brain (GitHub 403 that day); a
  separate session is putting it in.
- 2026-12-04, reworked again: Sonia, "more like the responsibilities are roles", chose **roles inside the lead**. The
  kitchen lead holds five roles (menu and schedule, stock and shopping, dinner team, food safety, new cooks), each with
  its description, holder, time a day and/or a week, and its own responsibilities, each with its SOP. Second brain
  (`claude/role-manuals`, 42751a7 and 132ca2e): `kitchen/roles/kitchen-lead/<role>/README.md` (`part_of: kitchen-lead`)
  with its responsibilities beside it; the kitchen closer stays a role of its own; templates, the how-to note and
  AGENTS rule 11 follow. Portal: a role's key comes from its folder; the tab and the lead's page list its roles (holder,
  time, how many responsibilities) then its responsibilities; a role's page shows holder and time; + Role inside a
  lead's (one level deep) links the new role from the lead's README under `## Roles`, in the vault's own link form;
  responsibilities take their holder from the role. Checked signed in on a throwaway branch (since deleted): a Kitchen
  circle lead adds a role inside the Kitchen lead (note with `part_of`, link in the lead's README), adds a
  responsibility to it (note with `role: kitchen-lead/<role>`, link in the role's README, a `held_by` sent with it is
  ignored), edits it (role key kept); a role two levels deep, a bad parent and a missing role are refused (400); a
  joining member reads only (edit page 404, API 403). Three more `agent_actions` test rows stay (`guide_add` "TEST
  Portal check role" and "TEST check step", `guide_edit` "TEST check step"), all on the deleted branch. Test account
  back to explorer, local keys file removed. Screenshots retaken in `instance/design/screenshots/role-manuals-2026-12-04/`.
- 2026-12-04, the words settled with Sonia (LEXICON.md, "Roles and guides"): **role** (what one person looks after),
  a lead's **roles**, **responsibility** (repeats), **steps** (the SOP, inside the responsibility), **guide** (for
  everyone who uses the circle's spaces or work) and **task** (done once, on the board). The tab is **Roles & guides**
  (was Manuals & guides); "manual" and "SOP" leave the screens; a role's `team:` is written `subcircle:` (older notes
  still read); `sops/` notes and `type: sop` show as guides at the top (the `sops/` README, only a list, is left out);
  **+ Other guide** is **+ Guide**; the editor's "How to do it (SOP)" is **Steps**. Second brain (`claude/role-manuals`,
  c301024): the how-to note is now `community coordination operations/roles-and-guides.md` with the words on top, links
  to it updated, the coordination circle's `sops/` README is "Community guides" (the folder keeps its name: the stay
  agreement reads `sops/community-agreements.md`), AGENTS rule 11 says the SOP lives in the responsibility. Checked
  locally signed in as a Kitchen circle lead (no saves): Kitchen's tab, Community management's guides, the editor.
  Test account back to explorer, local keys file removed. Open (Sonia): the role *Dinner team* keeps "team" in its
  name, and a circle's **role** shares the word with the portal's roles (explorer … admin); LEXICON says how to tell
  them apart.
- 2026-12-05, Community management's tab tidied (Sonia's yes): it showed eight "guides", three of which aren't
  guides. Second brain (`claude/role-manuals`, 6cd3605): the how-to note moves to the top as `Roles and guides.md`;
  the October who's-who notes (`roles-and-responsibilities.md`, `teammates.md`) go to a new `archive/` with a line
  saying so, and their circles table moves into `Circles 101.md`; links follow (AGENTS, the main README, Ops README,
  Kitchen README, Community programs, the website note). The tab now shows only the five community guides
  (agreements, communication and conflict, everyday care, meetings and chores, safety and emergency). No portal change.
