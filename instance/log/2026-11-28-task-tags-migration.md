# 2026-11-28 — Tags on tasks: core migration applied ahead of its release (core PR #193, not merged)

- Sonia: "Yes, apply it". Session: Operations board review (Sonia with Alex and Alban).
- Core draft PR regen-Tribe/myconet#193 (Operations: a window for every task, focus mode, tags, avatars, who added
  it). Its migration `20270115000000_task_tags.sql` adds `tags text[] not null default '{}'` to `deliverables` and
  `projects`, a check (at most 10 tags, 1–30 characters each) and two GIN indexes. No policy or grant changes.
- Dry run on the live database in a transaction, rolled back (0 columns after). Then applied and recorded in
  `supabase_migrations.schema_migrations` as `20270115000000 task_tags`: 2 columns, 2 checks, 2 indexes.
- Why ahead of the release: to test #193 signed in before it ships. The live portal (v4.154.0) doesn't read the
  column yet; it only adds columns with defaults, so nothing changes until #193 is deployed.
- Open: test #193 signed in (tags, ticking subtasks in the window, the card moving after a Drafts-panel save), then
  Oscar's look and the release. Not deployed.
