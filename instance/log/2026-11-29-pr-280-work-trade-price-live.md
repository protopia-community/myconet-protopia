# 2026-11-29 — #280 live: work-trade in the price (coordinator, for Sonia)

- Sonia: "Yes, ship #280". Merged onto a ship branch from main with no conflicts, pushed to main (cafec7c8), GitHub
  marked it merged. Lint 0 errors, `tsc` clean. Deployed via `protopia-deploy` (Worker version 9e45a618);
  `/api/version` reports cafec7c8. No migration, no secret.
- The rule (Sonia, quoted in the wizard session: "let's use 20 usd a day for volunteers for now everywhere for 20h of
  work for food (full dorm bed exchange) and we can align with Alban tomorrow"): from 20 h a week a dorm bed is in
  exchange and the person pays $20 a day for food; any other place costs its price minus a dorm bed's, plus food.
  Under 20 h nothing changes yet. One function (`m20-stays/lib/work-trade.ts` › `stayPrice`) for the booking form,
  the private page, the team's stay page and emails. Decision #128 (#127 is kept for #279).
- Live check: `/book` 200, and the new line ("…in exchange: you pay only … a day for food") is in the served code. Not
  yet walked through the form with hours ≥ 20. Food is counted for one person on a place for two.
- To align with Alban (tomorrow, per Sonia). #279 (People grid: hours and food) now takes its totals from `stayPrice`;
  its session has been told. Two other pricing sessions were asked to stop and comment on #280 instead.
