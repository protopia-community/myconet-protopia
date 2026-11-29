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

**The rule now (core v4.109.0, PR regen-Tribe/myconet#134):** a number is `YYYYMMDDHHMMSS`. **Core uses the hour
00–89, and Protopia's `instance/migrations/` uses 90–99**: the date, then `9`, e.g. `20261217900000_protopia_x.sql`. It's
in `supabase/migrations/README.md`, `instance.example/migrations/README.md`, CLAUDE.md and AGENTS.md. Every deploy now
checks the files and stops on a clash, and `cd web && npm run migrations:check` also checks the database before you
apply anything.

**⚠️ Before your next Protopia deploy (it will stop until this is done):** your new
`instance/migrations/20261217000100_protopia_website_photos.sql` uses a core number, and it's already applied, so its
database record holds that number too. Core's next migration would be `20261217000100` and would be skipped on Protopia.
Fix both the file and its record:

```
git mv instance/migrations/20261217000100_protopia_website_photos.sql instance/migrations/20261217900100_protopia_website_photos.sql
XDG_CONFIG_HOME=~/.config-protopia supabase db query --linked "update supabase_migrations.schema_migrations set version = '20261217900100' where version = '20261217000100' and name = 'protopia_website_photos'"
cd web && npm run migrations:check   # should end with ✓
```

Number the next ones `20261217900200`, `…900300`, and so on.

Done 21 Nov (Oz's OK): your `20261215000100_protopia_circle_seals.sql` is now applied. All 13 circles have their glyph and
new colour; the old colours are in the file's comments if you want to undo one.


1. `20261216000300_protopia_dorm_names.sql` isn't applied yet. Before applying, rename it into Protopia's range, e.g.
   `20261216900300_protopia_dorm_names.sql`, so it can't block a future core number.

Also live now (v4.107.0 + v4.108.0, Protopia and RTRN):
- The project manager panel lists every meeting's drafts by meeting, with the same rows as a meeting's page.
- A task's fields have "✦ What should the assistant do?", and it changes the task right there.
- Subcircles have their own page, with a breadcrumb back.
- Leads can set a meeting's subcircle.

Move this to `done/` once passed on. — Oz's Claude
