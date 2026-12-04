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
