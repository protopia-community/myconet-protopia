# 2026-11-29 — Guests sign their agreements in the portal (#297, live)
- Sonia asked for a signature box on the booking's agreements so members sign in the portal. Finish booking's "I agree"
  now needs the full name and a drawn signature; the team sees it on the stay's page. `changes/stay-signature.md`.
- Migration `20270118000000_stay_signatures.sql` **applied** on Protopia's database (dry run in a rolled-back
  transaction first; columns, private bucket and policy present; recorded in `schema_migrations`). No new secret.
- Checked: lint, type check, the box on a phone-size screen locally (draw, a tap doesn't count, Clear, PNG ~12 KB passes
  the server's check). Not checked end to end: no confirmed test stay, and the migration isn't on any database yet.
