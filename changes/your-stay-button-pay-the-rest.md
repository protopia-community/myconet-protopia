---
bump: patch
title: Your stay shows what's still to pay, and its tag is never cut
public:
  - The Your stay button in the menu shows its whole tag: when it doesn't fit beside the dates it goes on a second line.
  - If you booked a stay and something is still to pay, the button turns green and says "Pay the rest" with the amount.
---
Sonia (5 Dec): "the button for 'your stay' doesnt look good - it is cut out"; "there is an action to be performed
supposedly - pay money - so it should be clearly indicated". In the menu the tag ("You're coming") was cut to "You'"
beside the dates. Now the tag wraps under the dates and the button grows (`m20-stays/stay-buttons.css`,
`StayButtons.tsx`). `lib/my-stay.ts › loadMyStay` works out what the booker of a booked stay still has to pay, with
the private page's sum (`lib/deal.ts › balanceDue`: total plus extra charges, less checked payments; 0 while a claimed
payment waits for the team; none for a stay booked before the portal). Payments and charges are the team's to read,
so it uses the service client, only after the person's own session has read the stay and only for its booker.
`stayTag` then says "Pay the rest · $X" with the `act` tone (the filled button). The collapsed menu's bed icon says
the tag in its tooltip (`core/components/shell/MenuV4.tsx`). Design decision #151. No migration.
