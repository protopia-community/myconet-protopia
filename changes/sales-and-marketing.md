---
bump: minor
title: Sales, Marketing and Performance
public:
  - Money is now part of Sales. Admins see revenue, costs and profit by pillar, a tracker for partners and companies, and the sales strategy on one page.
  - Marketing assets is now Marketing, with the marketing strategy and a content calendar beside the posting plan. A topic from the calendar goes into the plan with one press, and never replaces what is there.
  - Growth is now Performance. It starts with how marketing and sales are going, partners included.
---
Asked for by the sales lead on WhatsApp (2 Jan 2027). The old addresses still open: `/money` goes to `/sales/money`, `/growth` to `/performance`.
- `modules/sales`: overview, tracker, tabs (README there). Amounts are the Money page's; here they only get a pillar, and what nobody sorted is said. Who sees money is unchanged: admins.
- `modules/strategy`: a strategy's text with its versions, for both. `modules/marketing/calendar`: the content calendar. Nothing in it is ever posted.
- `modules/growth/Glance.tsx`: marketing, sales and guests at a glance. How guests feel isn't measured yet, and the page says so.
- Migration: `instance/migrations/20270535900000_protopia_sales.sql`, run before this version goes live.
