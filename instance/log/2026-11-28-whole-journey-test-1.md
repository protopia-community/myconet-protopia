# 2026-11-28 — Whole-journey test, round 1 (stopped before "I paid")
- Sonia: "Yes, test it now". Coordinator session, on test stay PROTO-3910 (its only email is Sonia's), as admin in
  Chrome and as the guest via the private link from the email.
- Done: Confirm (total $893, deposit $447, dummy Wise link `wise.com/pay/r/TEST-PROTO-3910`, note "TEST stay…"); the
  stay was moved from Female dorm bed 2 (taken by PROTO-5656) to bed 3 first. The guest email went out and the private
  link opened; Finish booking steps 1–3 opened. **Bed 3 is now held for 15–31 Dec until 1 Dec** (test).
- Not done: "I paid" (it emails the whole team: waiting for Sonia's OK), Checked, "You're coming!".
- Found:
  1. Stay page: Confirm's 409 "That room is already booked…" shows at the top, out of view (→ tiers session).
  2. Stay page: after Change room → Save, the page keeps the old warning until a reload (→ tiers session).
  3. The new-layout guest email (#262) went to Gmail Spam; old-layout emails reached the Inbox (→ emails session).
  4. Finish booking: the Community Agreements and stay agreement don't load on live (fallback text), so no deposit or
     balance in Your stay (→ agreements session).
  5. Finish booking "Check your answers": boxes without labels (→ agreements session).
  6. Private page's confirmed state still in the old look (→ wizard session).
  Unverified: the admin's top-right pill showed "Member" once after Confirm.
- The Gmail connector in this Claude account is signed into another person's Google account: not used.
