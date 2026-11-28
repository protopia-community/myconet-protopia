# 2026-11-28 — Step 1 live, switched off: joining at once (six short screens, no steward)

- **What:** Protopia PR #224 merged (be6b8f4f) and deployed (Worker version 9cdc471f, `/api/version` sha be6b8f4f).
  Before merging, main (with step 2) was merged into it; the four conflicts were both sessions' entries in the same
  place (decisions #107 and #108, both LOCAL-CHANGES entries, both config switches): both kept.
- **Switched off, as agreed with Sonia:** `"joinAtOnce": false` in `instance/config.jsonc`, and Protopia's migration
  now sets `community_settings.join_at_once = false` (the PR had both on). With it off, `/join`, sign up and Members
  behave as before (checked: `/auth/signup` stays, Members still lists the same people).
- **Migrations on the live database** (dry run first, rolled back: 17 listed people stay listed, 0 hidden people
  shown, join_at_once false), then applied and recorded: `20270101000000_join_at_once` (core: `show_to_members`,
  `invited_by`, `join_at_once`, `join_now()`) and `20270101900000_protopia_join_at_once`.
- **To turn it on** (Sonia, after trying it): `"joinAtOnce": true` in `instance/config.jsonc`, run
  `update public.community_settings set join_at_once = true where id;`, deploy. Both are needed.
- **Checked:** `/`, `/amenities`, `/join`, `/auth/login`, `/auth/signup`, `/members`, `/home` answer 200.
- **Still to do:** send to core (`npm run upstream`): the Core drift check stays red until then.
- **For Sonia's review:** the five points in PR #224 ("Sign up" vs "Create account"; Look around opens About; Plan a
  stay opens The space until the stay request exists; a claimed guest profile is approved when they finish).
