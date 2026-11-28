---
bump: patch
title: People shows what needs action first
public:
  - People lists Applied first, then stays waiting on money, Fully paid, Ready to arrive, Staying, and the closed ones last; within each, what's due now comes first.
  - Group by status uses the same order. Sort by next step date, last touch or name is still there.
---
Sonia, 28 Nov: "we should see in order from top Applied, then Fully paid, then Staying, in order from which ones
require action". The default sort was "next step date", and most rows have none, so the list fell back to A–Z.
`status-ui.ts` gains `ACTION_ORDER` (New/Applied, In review, Call booked, Lead, Approved, Deposit paid, Waitlist, Fully
paid, Ready to arrive, Staying, Departed, Cancelled, Declined; no stay last) and `actionRank()`. `ContactsTable.tsx`
adds the sort "what needs action" and makes it the default: by that order, then what's due now by `next-action`'s
urgency, then by arrival (Departed: the most recent first), then name. `SheetTable.tsx` groups by status in the same
order.
