---
bump: minor
title: Booking a stay, clearer on every screen: places that fit, free nights, desks and bathrooms, no-WhatsApp, a nicer page after sending
public:
  - On a computer, booking a stay always scrolls when it needs to, and Back and Continue stay at the bottom of the screen; the questions sit in the middle of the screen.
  - The places show three a row and fit on a laptop screen without scrolling. A card for several places says so: "Private rooms", "Female dorm bed".
  - More about it shows when a place is free in the next six weeks, and places show a desk or their own bathroom with a shower.
  - Where would you like to help shows each circle with its seal; the country code is a searchable list with flags; you can say you don't have WhatsApp.
  - Tell us about yourself asks both questions (needed for a new request), with bigger boxes on a computer.
  - After sending, your request's page looks like Check and send, with your reference to copy, what happens next, and a way into the portal.
  - Your stay on the Dashboard and in the menu says where it is: Waiting for approval, On the waiting list, Finish your booking, Booked, You're here.
---
Sonia, testing `/book` live on a desktop (about 1900x1000): "i cannot scroll down / also make it 3 each row / fully
visible on the page without scrolling / when it is multiple beds/rooms in one card make it clear 'Private rooms' 'Female
dorm bed'". Decision #119. Only with `"stays": { "requests": true }`; no migration.
- **The bug** (`m20-stays/book.css`): from 1024px the step was a fixed-height grid and only the answers box scrolled. On
  step 1 that box was 52px shorter than its cards, with no visible scroll bar on a Mac, and the wheel over the margins
  or the bar did nothing, so the second row looked cut off. Now the step grows with its answers, the page scrolls and
  Back and Continue are pinned to the bottom of the screen (sticky), on every desktop step. Phones and tablets (under
  1024px) are unchanged.
- **Step 1 fits the screen**: three places a row; the photo's height comes from the screen's height
  (`clamp(96px, calc((100dvh - 296px) / 2 - 96px), 260px)`), so both rows, the title and Continue fit from 1280x720 up.
  The title is one compact block, More about it sits on the price's line, and None of these work for me sits in the bar
  beside Continue (`BookFlow.tsx`; the phone keeps it under the cards). Measured: 1280x720, 1440x900 and 1920x1000 fit
  with nothing to scroll; 1366x650 scrolls the page 14px, and the wheel over the side margin scrolls it.
- **Clear names** (`m20-stays/book/kinds.ts`): a card for several places says so, from the data: several beds (the
  `dorm-bed` tag) "Female dorm bed", several rooms the plural "Private rooms"; a whole place keeps its name (Glass house
  1). The same name in More about it and Free on these dates; sentences use one of it ("A private room is free",
  "A female dorm bed isn't free on all those nights"). Check and send and the team's email say "Female dorm bed" or
  "Private room, any one", and the email reads "in a female dorm bed", "in a private room", "in Glass house 2",
  "in the Bamboo house" (`lib/messages.ts`).

Then, the same day, Sonia's next round on the live wizard (decision #120):
- **Free nights in More about it** (`book/places.tsx › Availability`, `kinds.ts › freeAhead, freeStretches`): six weeks
  from this week's Monday, free / some free (with how many, for a card of several places) / taken, and the free
  stretches in words ("Free 28 Nov – 9 Dec · from 14 Dec"). From the nights the page already loads: no new query.
- **Desk and private bathroom** (tags `desk` and `private-bathroom`, both now suggested in Manage places:
  `m15-bookings/lib/inventory.ts`): What's included says "A desk to work at" / "Your own bathroom with a shower" ("Each
  has…" or "Some have…" for a card of several), and the card shows a small mark (faint for "some"). No tag, nothing
  said (`kinds.ts › shareOf`, `included`).
- **Centred two-column steps** (`book.css`): see #120. Measured at 1920x1000: the answers start 2px from the question's
  line, the block sits 292–776 of 1000, the tiles fill the column, Continue at its right edge.
- **Where would you like to help** (`BookFlow.tsx`, `book-server.ts` now reads each circle's colour and glyph): tiles
  with the circle's seal (`Seal`), filled with a check when picked; 3 a row on a desktop, 2 on a phone. "Did you do work
  exchange or volunteering before?" as a question with the two big tiles.
- **Country code** (`core/components/v4/ComboBox.tsx`, new, generic, with `combobox.css`; `book/PhoneField.tsx`):
  search by name, code or ISO letters, Common first, arrows / Enter / Escape, combobox and listbox roles, a bottom sheet
  on a phone; the closed field shows the flag and +code joined to the number. Other native selects that could switch
  later: the admin forms (`AddStay`, `StayPage` log kind, `ContactsTable` note kind).
- **"I don't have WhatsApp. This is my phone number"** (`answers.no_whatsapp`, `lib/input.ts`, `lib/types.ts`): the step
  says "Your phone", Check and send "phone (no WhatsApp)", the guest's email and done screen say "call or text you"; the
  team's email says they have no WhatsApp; the stay page shows Phone with Call and Text (tel:, sms:) instead of
  WhatsApp; People's next action is "Call or text them" and its actions Call and Text message (`admin/next-action.ts`,
  `ContactsTable.tsx`, `StayPage.tsx`, `lib/show.ts › telLink, smsLink`).
- **Tell us about yourself**: questions in the shared question style (`.sb-ask`), boxes about five lines on a desktop;
  both questions required for a new request, in the wizard (a line under the empty field, the focus moved to it) and
  on the server (`/api/stays/request`, `parseStayInput({ needAbout })`). Changing an older request from the private
  link and Finish booking don't ask for them. Signed in with both answers on the profile, the step is skipped as before.
- **The private page while a request waits** (`book/RequestSent.tsx`, new; `book/SummaryCard.tsx`, new, also used by
  Check and send): the wizard's look, the reference with Copy, what happens next (request sent → we reply on WhatsApp /
  we call or text → we confirm → you finish booking), Change your request and Cancel in the bar. `PrivateStay.tsx` only
  gains one early return for the stages Lead, New, Talking, Call booked and Waiting list; Confirmed and after, and
  `FinishFlow.tsx`, are unchanged.
- **The private page's next step** (`RequestSent.tsx`; `app/stay/[token]/page.tsx` says who's looking): not signed in,
  **Explore the portal** (`/about`, what a visitor can read) and **Join the portal** (`/join`), both in a new tab, and
  "Keep this link: it's how you come back to your stay"; signed in, **Go back to the portal** (`/dashboard`), and, when
  they're on this stay, "You can review your booking in your Dashboard, under Your stay" (true: Your stay opens
  `/stay/me`, this page with a fresh link, for every open stage). On a narrow phone the bar says Cancel · Change.
- **Your stay says where it is** (`lib/my-stay.ts › stayTag`, `StayButtons.tsx`, so the menu's button, the phone strip
  and the Dashboard): a tag in guest words by phase, never the team's statuses: Waiting for approval (amber) for Lead,
  New, Talking, Call booked; On the waiting list; **Finish your booking by <date>** as the main button when confirmed;
  Booked (green) for deposit paid, fully paid, ready to arrive; You're here. Departed, cancelled or declined stays don't
  show (Stay with us instead). On a phone the dates go first so it stays one line.
