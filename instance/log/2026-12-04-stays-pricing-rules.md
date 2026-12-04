# 2026-12-04 — Stays: work-trade from a month, couples, apprentices (Claude, for Sonia; PR #341 open, not merged or deployed)

What: Sonia's three pricing rules of 4 Dec (`2026-12-04-questions-for-alban.md`), built in `lib/work-trade.ts › stayPrice`
(one function for the wizard, the private page, the team's stay page, People and the emails). Design decision #149;
core note `changes/stays-work-trade-month-couples-apprentices.md`; core exception in `instance/LOCAL-CHANGES.md`.

- **Food-only from a month:** `stays.food.fromNights: 28`. A shorter stay at 20 h+ pays the place less USD 600 a month
  (its hours counted as 20), pro rata; under 20 h as before. Config notes and the wizard's hours line say so.
- **Apprentices:** `stays.apprentice: { perMonth: 500, url: …/apprentice-program }`. Only when the team sets Type to
  Apprentice; the form never does (Type is no longer worked out as Apprentice). The hours step says "Want to become an
  apprentice? Read more".
- **Couples both at 20 h:** the price function can count two (`workers: 2`: two dorm beds off, food for two, floor their
  food), but **not wired**: a stay stores one `hours_per_week` for the whole stay, so nothing says the second adult
  does 20 h too. Proposed in the PR: one column `stays.work_trade_people` (1–2), a "Both of us" choice in the wizard
  when there are two adults at 20 h+, and the team can change it on the stay page. **Waiting on Sonia's OK.**

Checked: `npm run lint` (0 errors), `npx tsc --noEmit`, made-up stays through `stayPrice`, screenshots at 375 and 1280.
No migration, no secret, no deploy. Key Facts (Alban's) and the website are not changed by this.
