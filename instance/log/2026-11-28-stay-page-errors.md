# 2026-11-28 — Stay page: errors by their button, a warning before Confirm, fresh after Save (PR open, not merged)
- From the planning session's whole-journey test as admin on test stay PROTO-3910: Confirm's 409 "already booked" showed
  at the top of the page, out of view; after Change room or dates → Save the card kept the old room's warning until a
  reload, and the reload emptied the Confirm form.
- Now: errors show under the button that caused them and scroll into view; Confirm is disabled with "Change the room
  first" when the room is already booked on those nights (read from the room bookings, not the stay's own), with Change
  room or dates beside it; after each action the page reads the stay again (`GET /api/stays/admin/[id]`, new, team
  only) and keeps the forms. Confirm and Decline no longer reload the page.
- The top bar's "Member" with "?" after Confirm came from that full reload (the top bar loads the name in the browser);
  not a bug of its own. No migration, no secret. Not merged, not deployed; not tried live.
