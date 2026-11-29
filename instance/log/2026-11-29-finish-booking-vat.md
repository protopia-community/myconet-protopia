# Finish booking: VAT said, work-trade room price adds up, Back everywhere (#314, PR open)

- **Who:** Claude (session "booking progress and payment"), for Sonia; asked by the Recent sessions review
  (coordinator) after its re-test, on top of #311 (merged).
- **What:** core exception (`changes/finish-booking-vat.md`): "incl. 13% VAT" on the stay page, Finish booking and
  the stay agreement's Total; a private room on work-trade shows its price less the dorm bed ($554 less $390 = $164,
  with Food $140, Total $304); errors clear once fixed; Back on every Finish booking screen; "You paid …" whole.
- **Still says "due on arrival":** the stay agreement's own Balance line, in the second brain, until
  protopia-community/protopia-second-brain#1 (v0.3) is merged (Sonia's; the coordinator's permission check blocked it).
- **Test data:** PROTO-5656 (TEST Guest One) made a Private Room 1 stay on 25 hours ($304) for the screenshots, with
  a made-up email, then put back (Cancelled, Female dorm bed, 10 hours, $390, same answers and email); the extra link
  and stage events deleted.
- **Open:** merge and deploy (the coordinator); upstream with `cd web && npm run upstream`.
