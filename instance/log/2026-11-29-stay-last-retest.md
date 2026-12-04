# 2026-11-29 — Stays: the last re-test items (PR #326, open)
- From the review session's final re-test after v4.162.0: "Yes, cancel" busy with "Cancelling…"; a cancelled paid
  stay says what was paid and the stay agreement's credit lines; no Create your account on a cancelled stay; one account
  prompt per page; Whole stay pays with both Wise links, then I paid; VAT once on Your stay and on You paid.
- Core exception (m20-stays), `changes/stay-last-retest.md`, `instance/LOCAL-CHANGES.md`. No migration, no secret.
- Screenshots: `instance/design/screenshots/stay-last-retest-2026-11-29/`, on the made-up test stay PROTO-5656 (made-up
  email and a made-up checked payment while capturing), put back afterwards: cancelled, its link, payment and new
  events deleted. Nothing was really cancelled, signed or sent ("Yes, cancel" was held in the browser).
- Open: Finish booking's Balance line still says "due on arrival" until Sonia merges protopia-second-brain#1.
