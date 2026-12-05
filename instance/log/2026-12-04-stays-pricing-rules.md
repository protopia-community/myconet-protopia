# 2026-12-04 — Stays: work-trade from a month, couples, apprentices (Claude, for Sonia; PR #341 open, not merged or deployed)

What: Sonia's three pricing rules of 4 Dec (`2026-12-04-questions-for-alban.md`), built in `lib/work-trade.ts › stayPrice`
(one function for the wizard, the private page, the team's stay page, People and the emails). Design decision #150;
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

## 2026-12-05 — the team's breakdown says what the hours are worth (Claude, for Sonia; same PR #341, not merged or deployed)

Oscar (3 Dec, a photo of a stay page): "math is funny here… the 20 hrs x week make the room free but still pay for
food. so the 80 hrs actually cover 600$". The breakdown read: The place $1,356 · Their hours pay for the dorm bed
− $1,356 · Food $600 · About $600, incl. 13% VAT. The total was right (decision #128); the lines weren't.

- `lib/money.ts › stayMoney`: one work-trade line, the price less what's left: "Their hours of work-trade (what's left
  is food, $20 a day) − $756". Another place: "(what's left: the difference from a dorm bed, and food, $20 a day)".
  Shown on the stay page (Deal and payment, and Approve's estimate sentence) and People's side panel. No total changes.
- A food-only total no longer says "incl. 13% VAT" there (Sonia, 4 Dec: no VAT on food; the wizard and the private page
  already didn't).
- Design decision #151. Checked: lint (0 errors), `tsc --noEmit`, four made-up stays through `stayPrice` + `stayMoney`
  (dorm 20 h: 1,356 − 756 = 600; a 2,260 place at 20 h: − 756 = 1,504; dorm 10 h: − 300 = 1,056). Not looked at in a browser.
- Not checked: whether Key Facts says the $1,200 dorm month includes food (Oscar says so). The words don't depend on it.
- The newest `main` (b6c2db07) is merged into PR #341, 5 Dec: one conflict, `instance/LOCAL-CHANGES.md` (both entries kept).
  Lint (0 errors), `tsc --noEmit` and the made-up stays again after the merge. Still not merged or deployed: Sonia's go,
  and her OK on the couples column (above).

