---
bump: patch
title: Finish booking and the stay page: QA fixes
public: Finishing a booking is clearer: your answers are shown with Change, you sign once to agree, Wise stays at hand, the rest is paid before you arrive, and cancelling says what happens to what you paid.
---
The coordinator's QA of the whole booking flow (Sonia, 29 Nov: "polish and test the whole booking flow … extensively
both mobile and desktop"), eight fixes on Finish booking (`FinishFlow`) and the private page (`StayStatus`,
`PrivateStay`):

1. After "I paid", Back to your stay waits ("One moment…") for the stay to be read again, so it never shows the old
   Confirmed screen asking to pay again (`useTransition` around `router.refresh()`; closes when it's in).
2. "Pay with Wise" stays at hand after the first tap: "Open Wise again" under the note.
3. With no Wise link and no account details, the payment screen says the details come on WhatsApp (by phone or text
   without WhatsApp) and offers Back to your stay, not "I paid".
4. Check your answers shows the booking's answers read-only, each with Change; an empty answer opens to be filled.
5. The private page has one progress, the labelled list (the bar above it said the same again); at You're coming,
   You're here and after, every step is ticked.
6. The rest is paid **before you arrive** (Sonia, 29 Nov: "3 days before you arrive we sent email with a reminder if
   it wasnt paid - then we remind them one day after, then when they arrive we make sure in pern"): Finish booking
   says "Pay the rest, $X, before you arrive. We'll remind you 3 days before." The reminders themselves are #303.
7. Cancel asks in a card where the bar was: nothing paid says nothing is lost; a paid stay (or one waiting for its
   payment to be checked) shows the stay agreement's own "You cancel…" lines from the second brain, and the days
   until arrival.
8. One "I agree": signing is the agreement. The tick box is gone; the screen says "By signing, I confirm …" above the
   name and signature (#297), and the button says **I agree and sign** (Go to payment once signed).

Files: `web/src/modules/m20-stays/book/{FinishFlow,StayStatus,PrivateStay}.tsx`, `web/src/modules/m20-stays/book.css`.
No migration, no new setting.
