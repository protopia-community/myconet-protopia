# Sales

`/sales`, admins only. Overview (strategy in short, revenue, costs, profit, revenue by pillar, open deals), `/sales/tracker`, `/sales/money` (the Money page, `modules/money`) and `/sales/strategy` (`modules/strategy`).

- One read, `public.sales_now()`; one way to change things, `public.sales_act()`. Both check it's an admin. The tables can't be read past them.
- **Amounts live in one place.** `lib.ts › split` takes the Money page's list (`items`) and gives each amount that came in a pillar. A stay counts by what it is (guests and nomads: coliving, volunteers and apprentices: contribution), unless someone sorted it otherwise (`sales_sorted`). Money entered by hand has no pillar until someone picks one. Laundry and gifts aren't sales.
- **Pillars and offers** are in `lib.ts`: B2C, B2B2C, B2B. A deal without an offer shows as "No pillar yet".
- **The tracker** is for partners, organisers, companies and listings. People who ask for a stay are leads (People › Leads) and aren't copied here. A deal that is taken out is kept (`removed_at`).
- Circle leads see only how many deals there are, on Performance (`public.performance_now()`): no names, no amounts.
- No real names, amounts or strategy text in this repo: they're data.
- Checks: `lib.test.ts`, `supabase/tests/sales-boundary.sql`.
