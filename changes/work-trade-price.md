---
bump: patch
title: Work-trade in the price: 20 hours a week covers a dorm bed, food is $20 a day
public:
  - With 20 hours a week or more of work-trade, a dorm bed is yours in exchange and you pay $20 a day for food; a nicer place costs its price less a dorm bed, plus the food. The estimate says so.
---
Sonia, 28 Nov: "let's use 20 usd a day for volunteers for now everywhere for 20h of work for food (full dorm bed
exchange) and we can align with Alban tomorrow"; for a nicer place: "difference plus food". Decision #128. No migration.
- One rule, `m20-stays/lib/work-trade.ts` (`stayPrice`): from `stays.food.fromHours` (20) hours a week a dorm bed costs
  only the food (`stays.food.perDay`, USD 20 a day); any other place costs its price less the cheapest dorm bed's for
  the same nights, plus the food. Under 20 hours nothing changes yet (the "10% for 5 hours" note is still a note).
- Used by the wizard (the hours question says it, a line under the hour tiles at 20+, the estimate on Check and send
  says "the dorm bed for your hours" or "$773 off for your hours"), the guest's private page, Admin's stay page and the
  stay emails' estimate. The stays notes in `instance/config.jsonc` say it too ("Volunteers … ask the team" replaced;
  apprentices still ask).
- Example, one person, 32 nights: a glass house $2,938 → $2,166 at 20 hours; a dorm bed $1,413 → $640.
