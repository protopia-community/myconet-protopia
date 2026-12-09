---
bump: patch
title: Guests get the email, price and button that fit where their stay is
public:
  - The team's "email their link" says which email goes out (Finish booking link, what's still to pay, "You're coming!", their request link), and isn't offered once a guest is here or for a lead who never asked.
  - Paying the rest now includes extra charges (food, laundry) and works after a stay is fully paid.
  - Stays booked before the portal no longer show guests an estimated price.
  - Someone added to a stay is no longer asked to finish booking, and their invite says the stay is booked when it is.
  - On their arrival day, guests can still move their arrival if they're running late.
---
Sonia asked for a review of the whole stays CRM after Oscar's "Send the link again" while On site (v4.180.1). This is
the first of four releases from it: what guests receive.

- `api/stays/admin/[id]/send-link`: refuses On site ("They're here already") and a Lead from a DM; sends the
  application email for an apprentice application, "Almost booked" when a payment waits to be checked (never "pay
  again"), no balance email for Booked before or a waiting claim; passes `account: 'mine'` when the booker has an
  account. People (`linkEmail` in `admin/next-action.ts`) and the stay page name the action by what it sends; the stay
  page remembers it sent the Finish booking email (it goes out after the response) and says "Email sent".
- `api/stays/link/[token]/paid`: "the rest" is `balanceDue` with charges, at Deposit paid, Fully paid, Ready to arrive
  and On site while something is due; refused for Booked before.
- `lib/email-facts.ts`: no estimate once a stay is approved, nor for Booked before (`bookedBefore`). `lib/messages.ts`:
  "You're coming!" for Booked before doesn't say "we checked your payment"; the companion invite and the lost-link
  email follow the stage; "Your place is held"; $0 stays aren't asked for a deposit; "Pay the rest" button; the
  "two days before" line drops once they're Ready to arrive; paying the rest while On site says thank you.
- Guest page (`book/StayStatus.tsx`, `AskDates.tsx`, `lib/asked-dates.ts`, `lib/my-stay.ts`): no estimate for Booked
  before or cancelled stays; a companion on an Approved stay reads "{booker} is finishing the booking"; no "Finish
  booking" button for companions; Arrived? (On site, not confirmed) reads "Your arrival day" and can still move the
  arrival.

No migration. Not done here: a $0 stay still goes through Finish booking's payment step (only the wording changed).
