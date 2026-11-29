# 2026-11-28 — Core PR: migrations:check catches two files with one number (regen-Tribe/myconet#185, not merged)
- `migrations:check` and every deploy now stop on two files with one number in the same folder (missed `20270110000000` twice); no rename needed (database has it as `stays_lead`; Profile visibility already took `20270111000000`). Reaches Protopia with the next core release.
