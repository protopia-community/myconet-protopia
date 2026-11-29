# 2026-11-27 — Sonia's test account removed, to walk the joining flow again from the start
- Deleted on the live database at Sonia's request: the auth user and, by cascade, its profile, bio, one application, one request and 12 value signatures; its avatar file removed from the `avatars` bucket. Nothing else referenced it (checked every foreign key and uuid column first). Verified afterwards: no rows or files left.
- Done through the Supabase Management API and the auth admin API (keys read from Bitwarden, never printed). No code or migration involved.
