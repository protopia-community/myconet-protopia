# 2026-11-29 — Guests sign their agreements in the portal (#297, live)
- Sonia asked for a signature box on the booking's agreements so members sign in the portal. Finish booking's "I agree"
  now needs the full name and a drawn signature; the team sees it on the stay's page. `changes/stay-signature.md`.
- Migration `20270118000000_stay_signatures.sql` **applied** on Protopia's database (dry run in a rolled-back
  transaction first; columns, private bucket and policy present; recorded in `schema_migrations`). No new secret.
- **Live** with v4.157.0 (live sha `3579ad46`, deployed by the `ship.mjs --community v4.157.0` run; #297 merged as
  `5d3b9f30`). Not deployed by hand: the ship queue held the lock.
- Checked: lint, type check, the box on a phone-size screen locally (draw, a tap doesn't count, Clear, PNG ~12 KB passes
  the server's check). Not checked end to end on live: the only test stay (PROTO-5656) is not coming, so there was nothing to sign
  without making data. First real or test Finish booking: check the stay's page shows the Signed row.
