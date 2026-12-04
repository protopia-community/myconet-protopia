# 2026-12-04: core PR regen-Tribe/myconet#214 open (not shipped)

**Who:** Sonia's session. **What:** a core PR, "Meetings waiting for a lead stay with the leads; a stay link leaves a
used account alone" (patch, `changes/meetings-waiting-and-link-accounts.md`), with core migration
`20270123000000_meetings_waiting_for_leads.sql`.

**State:** open, not merged, not deployed. It ships **after** Oscar's next core release (his migration is
`20270122000000`), with `npm run ship -- 214` and Sonia's go. When it reaches Protopia, apply the migration
(`npm run migrations:check` first).

**Who and what's next:** Oscar's core release first, then Sonia's go to ship #214.
