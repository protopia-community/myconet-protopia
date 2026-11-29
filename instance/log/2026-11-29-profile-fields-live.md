# 2026-11-29 — #285 live: Edit profile's one field layout, the eye on every tab, your profile as members see it (Claude, for Sonia)
- Sonia: "Yes, go live". Merged #285 into main (8ff6f535; main merged in twice first, the only conflicts were the
  neighbouring #133 entries in `design/decisions.md` and `LOCAL-CHANGES.md`, both kept). Deployed with
  `protopia-deploy` from main (Worker version 170bf4c8); `/api/version` reports v4.155.0, 8ff6f535. This deploy also
  took core v4.155.0 and #286 (the next step) live: no new migrations since the live commit (only comment edits).
- **Database switch:** `update public.community_settings set section_visibility = true where id;` run on the live
  database through the Management API (was false; nobody had saved a choice yet, so everyone has the defaults:
  Members for every section, Growth as each person answered before or Only me).
- **Checked live:** signed in as Sonia (admin): Edit profile shows "Who sees this: Members ▾" and its four levels;
  `/u/sonia` opens with "This is how members see your profile.", the tabs and "Just for you". The database's rules,
  read as real accounts in a rolled-back transaction (no names read): a circle lead sees a joining member's six
  sections but not Growth, an explorer sees none, an admin sees all seven. Not yet seen in a browser signed in as a
  member or explorer.
- **Off again:** `section_visibility = false` in the database, `"sectionVisibility": false` in `instance/config.jsonc`.
- CI on #285: check, lint, notes pass; drift fails on its six core files (core exception, to go to core with
  `npm run upstream`; not sent yet).
