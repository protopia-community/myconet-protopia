---
bump: minor
title: Admin organised around what the team does; Stays as a CRM with each person's next action; rooms by kind
public:
  - Admin is now Stays (with the rooms as a Rooms tab) and People, plus Applications while one waits. Tools and spaces have their own page. The old addresses still work.
  - Each person in Stays has their next action as one button (Reply on WhatsApp, Confirm, Check payment, Send the link again, Set a next step…), the rest under More. Today lists those actions when they're due.
  - New Payments and Calendar tabs; counts on every tab.
  - Booking a stay shows one row per kind of place with how many are free, and keeps your answers if the page reloads.
---
Sonia, 28 Nov: "organize them in a way that makes the most sense for our activities. It needs to be a beautiful rich
CRM with immediate actions outlined"; and the planning session's first live test. Only with `"stays": { "requests": true }`.
- **Admin menu** (decisions #109, #110): with Stays on, **Stays** (the rooms are its **Rooms** tab,
  `/admin/stays/rooms`: the Bookings inventory limited to places to stay, embedded without its own header) and
  **People** (`/admin/people`, was Permissions; Roles and circles and Questions as tabs), Applications only while one is
  pending. `/admin/places` is **Tools and spaces** (off the menu; Amenities' Manage and Rooms link to it); without Stays
  it stays **Places** in the menu, every place as before. `/admin/bookings`, `/admin/permissions` and `/admin/users`
  redirect (v4); booking requests in the bell and the next step open Rooms with Stays on; LEXICON updated.
  `/admin/stays?view=payments` and `?view=calendar` now open those tabs (they fell back to Contacts).
- **Next action** (`m20-stays/admin/next-action.ts`, shared by the rows and Today): Check payment ("I paid" or Wise
  saw money; admins) · Reply on WhatsApp / by email (New) · Send the link again (sent 2+ days ago, not opened) · the late
  next step · Confirm (admins; Talking, Call booked, Waiting list with a room and dates) · Send the Finish booking link
  (confirmed; due when the hold ends tomorrow) · Remind about the balance (due two weeks before arrival) · the next step ·
  Set a next step (an open stay with none; due for Talking, Call booked, Waiting list) · Open. The rest under More.
  **Today** is every row whose action is due, the most urgent first. Payments (to check, no stay found, deposits due,
  balances due) and Calendar (8 weeks by room, holds and requests) are tabs; every tab has a count; pastel stage tags.
  `/api/stays/admin/<id>/send-link` sends the email that fits the stage (request, Finish booking, balance).
- **The room step by kind** (`m20-stays/book/kinds.ts`): a place's kind is its name without its number ("Female dorm
  – bed 3" → Female dorm, "Glass house 2" → Glass house); one row per kind with "N free" and the estimate, cheapest
  first, one photo per kind. Choosing a kind takes a free place of it; the bed or room is chosen only if it matters
  ("Any" by default; the check screen says "Female dorm, any free bed"). The server request is unchanged.
- **Answers kept on reload**: the booking keeps its answers and step in `sessionStorage` (this tab only) until it's
  sent; the private link's edit mode doesn't.
- **Boundary test**: Postgres keeps a trigger's compiled expressions for the rest of a transaction, so the seed (run as
  the owner) hid a missing grant from the later service-role checks: that's how the live bug fixed by
  `20270107000000_stays_server_grants.sql` passed the harness. The service role now writes a stay, an event, a next
  step, a payment and a Wise email first in the session (rolled back), and a check fails if any non-definer function
  calls one the server or members may not run. Without 20270107 five checks fail; with it 113 pass. The stub's grants
  already matched Supabase (no private schema for the service role); a comment now says so.
