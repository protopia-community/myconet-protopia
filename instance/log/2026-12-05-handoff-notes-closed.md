# 2026-12-05 — Two handoff notes closed; what's still open and who it waits on (Claude, for Sonia)

Sonia: the same notes were read out in every session. Each item was checked against `instance/log/`, the config and
GitHub. Two notes moved to `instance/handoff/done/`; no code, config, database or deploy changed.

- **`2026-11-28-for-sonia-and-next-sessions.md` (the CRM handover): closed.** Workstreams A–E are done: A (People,
  Bookings, stay page, wizard, emails, bugs) live since 28–29 Nov; B tiers on 29 Nov; C profile eyes on
  (`sectionVisibility`); D agreements read from the second brain (stay agreement v0.3); E in core since v4.155.0. The
  daily jobs run from the Worker's cron; the signed-in checks were done 4 Dec.
- **`2026-12-03-for-sonia-audit.md` (Oscar's audit): closed.** It asked for Sonia's decisions; she gave them on 4 Dec
  in `2026-12-04-for-oscar-audit-who-does-which.md`, which stays in `open/` until Oscar answers.

## Still open

**Waiting on Oscar**
- His security quick-wins core release (migration 20270122000000): no core PR from him since v4.163.3 (3 Dec).
- Core PR regen-Tribe/myconet#214 (checks green) ships after his, with Sonia's go.
- Whether he takes the Next.js and pdf.js upgrades, and who takes which module in the old-look cleanup.

**Waiting on Sonia**
- Send the drafted WhatsApp message to Alban (`2026-12-04-questions-for-alban.md`: drafted, not sent).

**Waiting on Alban** (after that message)
- The Gmail forwarding filter for payment emails; the payments reader isn't set up until it runs.
- His Meet booking page (`stays.meetLink` is empty), the Key Facts update, the orientation-guide answers, and the Wix
  edits (including "Stay with us" → `/book?via=website`).

**For a later session**
- Two core exceptions to send upstream: the 4 Dec work-trade pricing rules and Roles & guides (`instance/LOCAL-CHANGES.md`).
- Stay emails still go out from protopiaregenhood@gmail.com, not the portal's domain.
- Never checked: People's side panel following a checked payment (no test stay had one waiting).
