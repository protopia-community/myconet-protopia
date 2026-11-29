# 2026-11-29 — Live data: desks tagged, a stay added by hand, a shared room linked (coordinator, for Sonia)

Data only, by hand in the database (Supabase Management API). No code, no migration, no deploy.

- **Desks** (Sonia: "each private cabin - glass and bamboo, no3 priv room for now"): the `desk` tag added to Glass
  house 1, Glass house 2, Bamboo house and Private Room 3 (`booking_items.tags`). The booking form's desk mark and
  filter now have data.
- **PROTO-7030** (Sonia: "russel is in room 5 from today for 3 days - all i know"): a stay added by hand (`entered_via`
  hand, source in-person), one person, first name only, no email or WhatsApp, no price; On site, 28 Nov – 1 Dec;
  Private Room 5 booked and approved (the room was free). A line in its log. Still missing: contact details, a price,
  whether he's on work-trade.
- **PROTO-4752** (Sonia: "link my stay to oscars room booking"): now points at PROTO-3535's room booking (Private
  Room 3, 9 Nov – 9 Dec, for 2). Only the link changed; the room booking and its dates are as before. A line in its log.
  This closes the follow-up from `2026-11-28-shared-beds-people-order-live.md`.
