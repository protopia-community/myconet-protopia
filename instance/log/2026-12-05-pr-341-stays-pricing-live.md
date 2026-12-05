# 2026-12-05 — Stays pricing rules and the clearer breakdown are live (PR #341) (Claude, for Sonia)

Sonia, in this session: "Yes, merge and deploy".

- **Merged:** PR #341 into `main` as `7e981d98` (the newest `main`, b6c2db07, merged into it first; one conflict in
  `instance/LOCAL-CHANGES.md`, both entries kept). Checks on the PR: lint, notes and check passed; **drift failed, as
  expected** (a core exception, see below).
- **Deployed:** `~/.local/bin/protopia-deploy` from an up-to-date `main`, Worker version `48e01790`. `npm run start-work`
  afterwards: live runs commit `7e981d9`. No migration, no new secret.
- **What's live now** (decisions #150, #151; details in `2026-12-04-stays-pricing-rules.md`):
  - the dorm bed for 20 h a week only on a stay of 28 nights or more; a shorter stay gets $150 off a month per 5 h;
  - the apprentice price ($500 a month) only when the team sets a stay's Type to Apprentice;
  - the team's breakdown shows what work-trade hours take off in one line (Oscar's "math is funny here", 3 Dec), and a
    food-only total has no VAT note.
- **Not checked:** signed in, in a browser: the stay page's Deal and payment, People's side panel, the wizard's hours
  step. Only the numbers were checked, with made-up stays through `stayPrice` and `stayMoney`.

**Open, and who it waits on**
- **Sonia:** a signed-in look at a 20 h stay's breakdown; OK (or not) on the couples column `stays.work_trade_people`
  (two people at 20 h is in the price function, not wired).
- **Next core round (Sonia / Claude):** this is a **core exception** in `instance/LOCAL-CHANGES.md`; the Core drift
  check fails until it goes to core (`changes/stays-work-trade-month-couples-apprentices.md` is its note).
- **Alban:** whether Key Facts' $1,200 dorm month includes food (Oscar says so); Key Facts to match the 4 Dec decisions.
