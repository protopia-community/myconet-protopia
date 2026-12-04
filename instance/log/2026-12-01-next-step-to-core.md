# 2026-12-01 — #286 (the next step shows only what's yours) to core, behind "nextStepMine" (PR open, not merged)
- Sonia, 1 Dec: "Yes, send #286", to clear the Core drift check (she had kept it Protopia-only on 29 Nov).
- Core PR https://github.com/regen-Tribe/myconet/pull/210: a switch `"nextStepMine"`, off by default; without it core
  keeps the earlier next step and the card's two-line look, word for word. Built from core main v4.163.2; tsc and eslint
  clean there.
- Protopia: this PR has the same files byte for byte and turns `"nextStepMine": true` on in `instance/config.jsonc`, so
  the menu and My dashboard stay exactly as they are live. No migration, no new secret.
- Order: merge this PR before Protopia takes the core release with #210. Otherwise the update turns the switch off here
  (the menu would go back to drafts and votes) until this is in.
- Core drift after #209 (Wise link) and #210 are released and taken: only #331's files (Who sees you; and decisions
  #147, #148) remain. Waiting on Sonia to send #331 too.
