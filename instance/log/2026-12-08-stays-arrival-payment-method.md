# 2026-12-08 — Stays: arrival confirmation, payment method, food in the price (Claude, for Sonia)

**Status: shipped as core v4.176.0** (core PR regen-Tribe/myconet#246, tag v4.176.0, Protopia update PR #377).
Migration `20270126000000_stays_arrival_and_payment_method` applied to Protopia on 8 Dec through the Management API
(dry run in a rolled-back transaction first; recorded in `supabase_migrations.schema_migrations`): 18 stays already On
site or Departed backfilled as confirmed. Protopia's `stays.food.inPrice` came with PR #376. Deploy: see the release's
own log entry for v4.176.0.

From Sonia's review of the first real booking through the portal (PROTO-4758, 2–3 Dec): request to paid in 42 minutes;
the guest arrived 4 Dec and was still Ready to arrive on 8 Dec; the $300 balance was recorded by hand with no method;
Alban added and removed food as an extra charge on a work-trade deal that already counts food; a "Money set" line with
nothing changed; a test payment by Oscar on the real stay (removed by hand, "paid $900" stays in its log); "pending"
as her About answer. Pay with Wise: Alban pasted his own Wise request link, so the auto-filled Wisetag link has still
not been used by a real guest (Sonia: "we will test in the future").

- Core change (note `changes/stays-arrival-and-payment-method.md`, decision #157, LEXICON **Arrived?** /
  **Confirm arrival**): On site on the arrival day by the daily job, unconfirmed until Confirm arrival
  (`public.stay_arrived`); Record and check asks how it was paid (`stay_payments.method`); "Money set" only when
  something changed; About step reworded ("Introduce yourself").
- Protopia only: `instance/config.jsonc` `stays.food.inPrice: true` (Sonia: "food is included in the price of
  accommodations except volunteers that are doing 20 hours a week and get free dorm bed"): Extra charges don't offer food.
- When the migration is applied: the first daily run moves the stays stuck at Ready to arrive past their arrival day
  (PROTO-4758, -8905, -6215, -9775) to Arrived? for the team to confirm. PROTO-5326 (approved, unpaid, arrival passed)
  and PROTO-8665 (approved, ended 4 Dec) aren't booked, so they stay as they are: the team decides.
- Correction to the morning's review: PROTO-4758 did give a phone; the booking form already requires one.
