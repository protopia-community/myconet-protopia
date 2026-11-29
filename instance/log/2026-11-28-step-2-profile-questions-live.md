# 2026-11-28 — Step 2 live: Edit profile asks what brings you, daily work, experience, ideas, diet and allergies

- **What:** Protopia PR #225 merged (51102c27) and deployed (Worker version 76a1d9bb, `/api/version` sha 51102c27).
  Switch `"hostingQuestions": true` (on). Core copy: regen-Tribe/myconet#183, open, to ship with the next release.
- **Migrations on the live database** (dry run in a rolled-back transaction first: two empty tables, duties set, 34
  profiles untouched), then applied and recorded in `supabase_migrations.schema_migrations`:
  `20270103000000_profile_questions` (core: `user_intake`, `user_food`, `circles.duties`, row-level security) and
  `20270103900000_protopia_hosting_duties` (hospitality = hosting, kitchen = kitchen).
- **Checked:** `/`, `/amenities`, `/join`, `/auth/login`, `/members`, `/home`, `/profile/edit` answer 200.
- **Who:** the planning session "Coming to Protopia", on Sonia's "Yes, go live" (28 Nov).
- **For Sonia's review:** the eleven points in PR #225 under "For Sonia's review" (one new tab "You and Protopia";
  "Still to add" shows four items then "and N more"; diet allows several picks; answers not shown on the profile
  page; the hospitality circle's leads and every kitchen member read diet and allergies).
