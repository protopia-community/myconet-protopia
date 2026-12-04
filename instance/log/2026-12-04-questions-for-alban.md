# 2026-12-04: open questions for Alban, in one message (drafted; answers pending)

Who: Claude, for Sonia. One WhatsApp message gathers every question older sessions left for Alban (the 4 Dec handoff,
items P2 and P3). Sonia sends it herself; no agent sends it. Nothing in code, config, prices, Key Facts or the website
was changed.

**State:** drafted 4 Dec, **not sent yet**. Item 1 has two versions for Sonia to pick (ask everything, or treat the
shared inbox as settled and ask only for the filter and sample emails). When answers come, tick them below and act
on each one in its own change.

Each was checked against the code, the config and the live website (protopia.community, read 4 Dec) first, so none is
already answered:

1. **Payments reader** (`2026-12-01-payments-inbox.md`): which ways guests pay; whether the shared inbox is OK or a
   separate one; one sample "money received" email each from Wise, PayPal and Revolut; his Gmail forwarding filter.
   Nothing for PayPal or Revolut is built until he answers.
2. **Extra days past a week or month:** Key Facts says the daily rate; `estimateStay` (m15-bookings `lib/pricing.ts`)
   charges the daily rate but never more than a month (27 dorm nights = $1,200, not $1,335). Keep the cap?
3. **Half volunteers (10 h a week):** Key Facts says $40 a day in the dorm ($1,200 a month); the live rule (#319,
   `stays.food`) takes $300 off a month ($900). Which one?
4. **Key Facts out of date** (his sheet, not ours to edit): "10% off for 5 h" vs $150 off a month per 5 h (decision
   #146); laundry $3 → $5/kg; the balance "on arrival" vs before arrival. The website's Guest Visit and Digital Nomad
   pages also still say "10% off for 5 hours a week": change them once he agrees.
5. **Work-trade** (`m20-stays/lib/work-trade.ts`): no VAT on food today; a couple both at 20 h (today one dorm bed off,
   food for one); apprentices at $500 a month (website) vs $600 of food (config note says "ask the team"); short stays
   at 20 h (website: volunteers 1-month minimum; the portal gives food-only from 1 night); a volunteer in a private room
   (website: "depending on availability"; the portal charges the difference).
6. **Prices for two:** the website confirms $90 / $130 a night and $2,300 / $3,200 a month; the week for two ($660 /
   $920) and the Bamboo house priced as a cabin come only from `20261230900000_protopia_stay_prices.sql`.
7. **Stay documents** (second brain `hospitality/orientation-guide.md`, open items): guests and the weekly duties, who
   cooks, where used linen goes; emergencies, departure (check-out time), compost toilets, the Berkey filter.

**Answers:** none yet.
