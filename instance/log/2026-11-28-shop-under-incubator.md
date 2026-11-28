# 2026-11-28 — Shop becomes a subcircle of Incubator (migration written, not applied yet)
- Sonia: "make shop a subcircle of incubator".
- `instance/migrations/20270111900000_protopia_shop_under_incubator.sql`: adds Shop under Incubator (an `org_units`
  team, Shop's description kept) and archives the Shop circle (`circles.archived_at`). Reversible.
- Checked on the live database first: Shop had 0 tasks, projects, events, places, members, leads, join requests and
  meetings; one old board review names it and keeps its link because the circle is archived, not deleted.
- Dry run in `begin … rollback` on the live database: clean (Incubator › Shop at sort 7, Shop circle archived).
- **Not applied yet**: waiting on Sonia's go-ahead to run it on the live database. No deploy needed (data only).
- Second brain: the Shop circle's folder (`shop`) is left as it is; nothing was written there.
