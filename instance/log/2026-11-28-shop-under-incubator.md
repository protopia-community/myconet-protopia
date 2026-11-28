# 2026-11-28 — Shop becomes a subcircle of Incubator (PR #249, applied live, merged)
- Sonia: "make shop a subcircle of incubator".
- `instance/migrations/20270111900000_protopia_shop_under_incubator.sql`: adds Shop under Incubator (an `org_units`
  team, Shop's description kept) and archives the Shop circle (`circles.archived_at`). Reversible.
- Checked on the live database first: Shop had 0 tasks, projects, events, places, members, leads, join requests and
  meetings; one old board review names it and keeps its link because the circle is archived, not deleted.
- Dry run in `begin … rollback` on the live database: clean (Incubator › Shop at sort 7, Shop circle archived).
- **Applied live** 18:31 UTC on Sonia's "Yes, apply it", recorded in `supabase_migrations.schema_migrations`
  (20270111900000). Checked in the database: Incubator › Shop (team, sort 7); Shop circle archived 18:31:03.
  Not checked on screen yet (Chrome wasn't connected). No deploy needed (data only).
- Second brain: the Shop circle's folder (`shop`) is left as it is; nothing was written there.
- Merged into main as 2292f88a (18:54 UTC). Nothing to deploy.
