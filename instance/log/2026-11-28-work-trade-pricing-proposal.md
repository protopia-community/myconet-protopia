# 2026-11-28 — Proposal: what an hour of work-trade is worth (Claude, for Sonia and Alban; nothing changed)
- Design only: no code, config, price, Key Facts or website change. Page: https://claude.ai/artifact/W6yAw4W9BqQEHCysDJSHFF
  (private until Sonia shares it with Alban).
- From Sonia's rule (28 Nov): 20 h a week or more covers the dorm bed in full and the person pays USD 20 a day for food.
- Read: Key Facts – Public, Rates and Programs tabs (28 Nov); the place prices in the live database (read only; they match
  Key Facts: dorm bed 50/345/1,200, private room 70/490/1,700 and for two 90/660/2,300, Glass houses and Bamboo house
  100/720/2,500 and for two 130/920/3,200); `instance/config.jsonc` › `"stays"`; `estimateStay`; `guest-type.ts`; `stayValues`.
- The working: the dorm month ($1,200) includes meals, so the bed alone is $1,200 − 30 × $20 = $600. 20 h a week for 30
  nights is 85.7 h, so one hour = $7.00, i.e. **$1 off every night per hour a week** (5 h = $5 a night, $35 a week, $150 a
  month). Taking food out first is the only reading where more hours never cost more.
- Recommended (option 1 of 3): a flat credit of hours × $1 × nights on every place, counted up to 20 h (more by agreement),
  never below $20 a day per person, a dorm bed at 20 h+ is food only at any length from a week. Order: price → long-stay
  discount → credit → food floor → VAT. Options 2 (quarters of the dorm bed per unit) and 3 (Half/Full day rates
  recalculated) worked on the same made-up stays.
- Found on the way: a half volunteer in the dorm pays $1,200 a month today, the same as a guest who does no work and more
  than a guest at 5 h ($1,080); a private room for two ($2,300) costs less than two dorm beds ($2,400); the apprentice price
  ($500) is below food alone ($600); 10% for 5 h earns $5.60 an hour in the dorm and $11.67 in a cabin.
- **Open, waiting on Sonia and Alban:** the 10 decisions at the end of the page (hour value, food always paid, the 20 h cap,
  dorm at 20 h from a week, apprentices $500 or $600, couples' floor, VAT on what's left and on food, long-stay order, Key
  Facts and the website ($25 → $20), Bamboo house as a cabin). After a yes: a `workTrade` setting in `"stays"`, the credit
  and floor in `estimateStay`, the "10% for 5 hours" note replaced, then Key Facts and the website.
