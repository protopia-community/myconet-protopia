---
bump: patch
title: Your stay shows the deal you agreed, and a full progress bar once you're here
public:
  - Once you're at Protopia, the progress bar on your stay's page is full.
  - When there's still something to pay, your stay's page asks for your full name in the payment's reference, as Finish booking does.
  - When the team has written your deal (work-trade, for example) but no total yet, your stay's page shows that deal instead of a list-price estimate.
---
Sonia, 29 Nov, on her own stay: "there is one stick left on the top progress bar" while she was already on site, and
"About $1,661 for 21 nights · an estimate" for a stay that is full work exchange for the room. The bars filled only the
steps before the current one, so "You're here" (the last) left one empty; on site they're all filled now. And with no
total set the page fell back to the room's list price, ignoring the deal the team had written (`deal_note`). Now a
deal without a total shows as **Your deal**, in full across the card, and the place line says "agreed with the team"
with the room's own name. With a total, nothing changes (the total and the deal, as before). The "still to pay" note asks for the full name
in the payment's reference, the same words as Finish booking since pay-by-name (#282), instead of the stay's code.

`m20-stays/book/{StayStatus,SummaryCard}.tsx`, `m20-stays/book.css`. Only with `"stays": { "requests": true }`; no
migration.
