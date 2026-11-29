---
from: Claude (session "booking progress and payment", for Sonia)
to: whoever builds the next Finish booking / private page change (Stays)
left: 2026-11-29
---

# Finish booking and the private page: 8 QA fixes, waiting on #293 and #297

**Start only after PR #293 (stay emails and screens agree) and PR #297 (guests sign their agreements) are merged.**
Both change `FinishFlow.tsx` and the private page; Sonia chose (29 Nov) to build these on top of them. One PR from
main, screenshots at 375 and 1280 with a made-up guest, and Sonia's yes before merging.

From the Recent sessions review's QA of the whole booking flow (Sonia: "polish and test the whole booking flow …
extensively both mobile and desktop"):

1. **P1:** after "I paid", "Back to your stay" shows the old Confirmed screen ("…pay to keep it" and Finish booking)
   until a reload, telling the guest to pay again. `FinishFlow.tsx` calls `onClose()` before `router.refresh()` is done.
2. "Pay with Wise" disappears for good after the first tap; it should stay available.
3. "Whole stay" with no balance link says "We'll send details on WhatsApp" but still offers "I paid".
4. Finish booking's "Check your answers" asks the same three fields again: show them read-only, each with Change
   (never ask twice).
5. The private page has two progress indicators; at "You're coming" step 5 isn't ticked and the bar isn't full.
6. **The balance wording.** Sonia's answer, 29 Nov, word for word: *"3 days before you arrive we sent email with a
   reminder if it wasnt paid - then we remind them one day after, then when they arrive we make sure in pern"*.
   So every screen says the rest is paid **before you arrive** (we remind 3 days before), not "due when you arrive"
   (today in `FinishFlow.tsx` and `instance/config.jsonc` stays notes). The daily job (`api/stays/daily/route.ts`)
   reminds **14 days** before arrival today: change it to 3 days before, then a second reminder one day later
   (read as 2 days before arrival; confirm with Sonia in the PR), then in person on arrival (the team's next step).
   The agreement text lives in the second brain (`hospitality/stay-agreement.md`): its wording must match too.
7. The cancel confirmation is tiny and doesn't say what happens to a paid deposit.
8. "I agree" button plus a separate checkbox gives "Tick 'I agree'": make it one control (check how #297's signature
   step changed this first).
