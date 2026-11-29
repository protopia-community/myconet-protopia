# 2026-11-29 — Round 3 to core: #293, #299, #300, #306, #309, #311, #312, #314, #316, #317 (released as v4.162.0, for Sonia)
- At the coordinator's word (Sonia's standing OK). Core PR https://github.com/regen-Tribe/myconet/pull/205 (66 files,
  note `changes/stays-round-3.md`, minor), cut from main 4ddb6ac0 on core v4.161.3: Your account in the booking, one
  money breakdown (`lib/money.ts`, `lib/clash.ts`), the booking QA pass (VAT from `stays.vatPercent`), People on a
  phone, test accounts out of every count, emails and screens agreeing, the top bar's first paint. Migration
  `20270119000000_stays_booked_before.sql` (a column, default false; a function used only with tiers on).
- Left out: #286 (the next step, Protopia only) and #319 (stay money 2, merged after the cut: round 4).
- Made general: added lines say `STAY-…` and "incl. 10% VAT" in comments and docs; no names or prices.
- Protopia: PR #320 moves 23 screenshots under `instance/`, folds 11 notes (plus the leftover v4.161.3 note), scrubs the
  same comments. Checked: tsc clean, lint 0 errors, boundary tests stays 118, tiers 81, eyes 49, copies 10, photos 16,
  0 failures. Not shipped: the coordinator ships #205 and takes the update (keep Protopia's side where #319 changed files).
- The coordinator shipped #205 as **v4.162.0**. #319 (work-trade under the full hours, its migration 20270121000000)
  was ready to join but came too late: it goes in round 4 with #321, cut after Protopia takes v4.162.0. Its comments
  still quote Protopia's amounts (USD 150) and decision #128 lost core's neutral wording on Protopia's side: fix both in
  round 4.
