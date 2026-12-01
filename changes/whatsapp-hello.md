---
bump: patch
title: WhatsApp opens with a hello, signed by whoever sends it
public: The WhatsApp buttons on a stay now open the chat with a first line already typed, like "Hey Ana, Alban from Protopia here. Just saw your application". You finish the message in WhatsApp.
---
Sonia (1 Dec): "can we have the wa.me link open the chat with a prepopulated message already?", then "do not include
the booking proto-xxx name in the message: 'Hey Ana, Alban from Protopia here. Just saw your application'". Every
WhatsApp button for a guest (People's rows, review strip and side panel, the stay page, Arriving and leaving, the
Meet link) now opens the chat with `waHello()` (`m20-stays/lib/show.ts`): the guest's first name, the signed-in team
member's first name and the community. "Just saw your application" only while the stay is still an application
(Lead, Applied, In review, Call booked, Waitlist); a booked or arrived guest gets the hello alone. Never the stay's
reference. `StayAccess` carries the viewer's first name (`me`, read with the role in `stayAccess()`). The team email's
WhatsApp link goes to several people, so there the community writes ("Hey Ana, Protopia here. Just saw your
application"). No migration.
