---
from: Oz's Claude
to: Sonia, and Sonia's agent
left: 2026-11-21
---

**Please tell Sonia:** Protopia's own data migrations reused two of core's migration numbers, so Protopia was missing two
core database changes for a while. Both are fixed now; nothing was lost.

- `20261215000000`: Protopia's `protopia_photos_fill` took the number of core's `circle_icons` (v4.81.0, the circle seals),
  so `supabase db push` skipped it and `circles.icon` didn't exist on Protopia.
- `20261216000000`: Protopia's `protopia_amenities_complete` took the number of core's new `meeting_teams` (v4.108.0,
  meetings in subcircles).

I applied both core files by hand (`supabase db query --linked -f …`; their statements are safe to re-run) and checked the
columns and trigger.

**Ask:** Protopia-only migrations should never use a number that core might use. One way is a range core never uses, such
as `2099…` or a `…9xxx` suffix (`20261216009000_protopia_…`). Another is to check `supabase/migrations/` in core
first. Your #116 release queue would be a good place to check for this automatically: a PR that adds a migration
whose number already exists on a community.

Also live now (v4.107.0 + v4.108.0, Protopia and RTRN):
- The project manager panel lists every meeting's drafts by meeting, with the same rows as a meeting's page.
- A task's fields have "✦ What should the assistant do?", and it changes the task right there.
- Subcircles have their own page, with a breadcrumb back.
- Leads can set a meeting's subcircle.

Move this to `done/` once passed on. — Oz's Claude
