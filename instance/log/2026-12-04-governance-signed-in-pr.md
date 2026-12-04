# 2026-12-04 — Governance is for signed-in people: PR #340 open, migration not applied (Claude, for Sonia)
- `instance/migrations/20270122900000_protopia_governance_signed_in.sql`: visitors stop reading proposals, votes and
  comments (decision #74); commenting from joining member. Rebuilt from closed #192. Proven on a throwaway local
  Postgres; lint and type check pass. No code change, so applying it needs no deploy.
- **Waiting on Sonia:** the go to merge #340 and apply the migration to Protopia's database (Management API + the
  `schema_migrations` row, after `npm run migrations:check`), then a live check with the public key.
