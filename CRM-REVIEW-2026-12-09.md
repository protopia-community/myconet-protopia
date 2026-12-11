# Stays CRM review — 9 Dec 2026 (v4.180.1)

> **Status (9 Dec, evening): fixed and live in v4.180.2 – v4.180.5** (core #254–#257, Protopia update PRs #386–#389,
> logged in `instance/log/`). What's still open is listed at the end.

Read-only review of the whole stays CRM: Admin › People and Today, the stay page, the guest's private page and
emails, the menu and navigation. Four reviewers read the code; the starred items (★) I re-checked in the code myself.
Paths are under `web/src/`. Nothing is changed yet.

---

## A. Guests get the wrong email, money or button (fix first)

| # | What happens | Where |
|---|---|---|
| A1 ★ | **More › "Send their link" on an On site guest emails "Thank you! We got your request… Nothing to pay yet."** Same mistake as Oscar's, still reachable from People. The route only refuses Departed/Cancelled. | `ContactsTable.tsx:307`, `api/stays/admin/[id]/send-link/route.ts:21-35` |
| A2 | Send-link sends the wrong email elsewhere too: a **Lead** gets "We got your request" (they only DM'd); an **apprentice application** gets the stay-request email; a guest who already tapped **"I paid"** gets "pay the deposit" / "the rest is due". | same route |
| A3 ★ | **"Pay the rest" when there are extra charges is broken.** The page's amount includes food/laundry, the route records the total without them; and once the stay turns Fully paid the page still shows "Pay the rest · $extras" but "I paid" fails: "There is nothing to pay on this stay right now." | `api/stays/link/[token]/paid/route.ts:29-34`, `StayStatus.tsx:53,122`, `lib/my-stay.ts:160` |
| A4 | **Booked before guests are shown money** ("About $X · an estimate") on their page, in "You're coming!" ("Estimate… we confirm the total when we say yes"), and in Change your dates. | `StayStatus.tsx:199`, `lib/email-facts.ts:79-92`, `messages.ts:93`, `AskDates.tsx:83` |
| A5 ★ | **A companion is told "Finish booking by …"** in the menu/Dashboard; their page says "Check your answers, agree… and pay". Only the booker can. | `lib/my-stay.ts:161`, `StayStatus.tsx:86` |
| A6 | **A $0 stay (full work-trade) is asked to "pay the deposit ($0)"**, and "I paid $0" goes to the team. | `confirm/route.ts:20`, `messages.ts:222` |
| A7 | **Companion invite says "Nothing to do yet. We talk it through with {booker} first"** even when it goes out after the stay is booked (it's sent the first time the booker opens any link). | `book/private-server.ts:50`, `messages.ts:205-208` |
| A8 | **Arrived? guests can't move their arrival day** (flight delayed): from the arrival morning, Cancel is gone and Change your dates only moves the leaving day; the page says "You're here. Welcome." | `lib/asked-dates.ts:53-55`, `StayStatus.tsx:59,94` |

## B. The team's pipeline does the wrong thing

| # | What happens | Where |
|---|---|---|
| B1 ★ | **No-shows quietly become Departed.** The daily job moves every On site stay past its leaving day to Departed, including Arrived? ones nobody confirmed. | `api/stays/daily/route.ts:132-133` |
| B2 ★ | **An Approved stay that hasn't paid can't be marked arrived.** The morning summary says "you decide", but the stay page offers no Confirm arrival and no On site status for Approved (the database would allow it). | `StayPage.tsx:771`, `daily/route.ts:126` |
| B3 ★ | **A Lead can be approved but never given a room/dates**: "Pick a room and dates below first", and the room editor doesn't show for leads. | `StayPage.tsx:120` vs `:433` |
| B4 ★ | **Companions get their own "needs" rows**: one request shows twice in "Applications to review", counts double, and a companion is asked on WhatsApp for the agreements / arrival time only the booker can give. | `admin/contacts-server.ts:208-223`, `next-action.ts:42,60` |
| B5 ★ | **"Answer: <dates>" stays the next action on Cancelled and Departed stays** (an On site guest asks to extend, then leaves). | `next-action.ts:37` |
| B6 | **"Left 28 Nov" for people who never came** (Waitlist / In review whose dates passed). | `SheetTable.tsx:72-79` |
| B7 | A Lead's late next step shows red "Late" but never counts in Needs action (the file's own `OPEN` omits `lead`). | `contacts-server.ts:114` |
| B8 | "To be paid" shows money for Cancelled and Declined stays (grid and Sheets export). | `contacts-server.ts:311` |
| B9 | Right after Approve, the stay page's main button says "Send the Finish booking link" for the email already on its way; clicking it gives no "Sent" — easy to send twice. | `StayPage.tsx:72,150`, `lib/notify.ts:12` |
| B10 | Login ignores `next`: a stay link from an email (or any admin page) lands on /home after signing in. | `app/auth/login/page.tsx:69,83,120`, `admin-server.ts:41` |
| B11 | Circle leads without the hosting duty see Bookings and People in the menu; both lock them out, and they've lost the only place to approve requests for their own tools/spaces. | `core/lib/nav.ts:63-68`, `StaysAdminPage.tsx:100,159`, `BookingsV4.tsx:475` |
| B12 | The Bookings badge counts room + tool requests, opens the Calendar (which doesn't list them), and "X asked to book" always opens Rooms — a tool request shows "No requests waiting". | `menu-server.ts:132,204`, `nav.ts:7` |

## C. Unclear words and numbers

- **One action, five names**: "Send the Finish booking link", "Email the private link", "Email their link again", "Send their link", "Link not opened: send again". → **"Email their link"** everywhere, named by what goes out: *Email the Finish booking link* / *Email a reminder about what's still to pay* / *Email "You're coming!"*.
- **The People "1" matches nothing on the page.** Badge = stays at Applied; tab = people with any need (companions twice); strip = early rows due now + join applications; the daily summary counts something else again. → one "needs action" list, a stay counted once, the badge = that list.
- **The "?"s**: "Volunteer ?" (a guess, explained only in a footnote) → *Volunteer (guessed)*; "Arrived?" has no tooltip → *Moved On site on their arrival day; an admin confirms they're here*; "?" under To be paid → *no total*.
- **"not recorded" in orange** under Hours on every stay added by hand (all Booked before), plus leads, Cancelled, Departed → quiet "–", warn only for Volunteers.
- **Account column "Link not opened"** for anyone with no profile (also On site / Departed) → *No account*.
- **Check payment always says "{name} is told they're coming"**; that email only goes out from Approved.
- **Decline doesn't say it emails the guest** ("Why (for the team only)") → *Decline and email them*.
- **Status dropdown shows stage names** (Cancelled for a Declined stay, Fully paid for Booked before, On site for Arrived?).
- "Approve again" opens a form titled "Change the deal" / "Save the deal" (it emails them).
- "Checked" as a button reads like a state → *Mark as checked*. "Move them first" / "Change first" → *Change their dates first*.
- "Everyone" chip vs "Show everyone" vs "All" mean three different things on Contacts.
- "Add a person" button opens "Add a stay"; "Due" on an overdue arrival reads like money → *Late*.
- Lost-link email always says "your request" → *Your private link to your stay at {community}*.
- "Write to us on WhatsApp" with no number or link (lost-link page, account route).
- LEXICON words on screen: "balance" (→ *the rest*), "Manage places" / "Inventory" vs LEXICON.

## D. Layout and navigation

- **The stay page has no way back** (no "← People"), and the menu highlights People even when you came from Bookings.
- On phones: no numbers show anywhere until you open Menu (no dot on the Menu tab); People's six tabs scroll sideways with no cue, so Roles is likely off-screen at 375px.
- Copy the Meet link shows on every status; Copy their private link shows on Cancelled but not Departed.
- One-tap "Change the status" to Cancelled/Departed with no confirm (Decline asks first).
- Ask about their arrival on WhatsApp stays due daily even after the team wrote.
- `/accommodation` is a leftover page nothing links to.

## Checked and fine

Confirm arrival / Check payment admin-only on screen and in the database; hospitality lead's status moves match
the database; Cancel limited to before On site; Finish booking limited to Approved; children never get emails or
link actions; lost-link reveals nothing; Booked before shows no money in the admin row/panel; Departed guests see no
actions; the Arriving & leaving count matches its list; the unopened-link reminder now stops at arrival.

---

## Fix plan (one core release each, smallest risk first)

1. **Guests get the right thing** — A1–A8, B9. Send-link chooses by stage and refuses On site/Lead; Pay the rest
   with extras and at Fully paid; no money for Booked before; companions get nothing to do; $0 skips paying;
   invite and lost-link text by stage; Arrived? can still move the arrival day.
2. **The pipeline** — B1–B8. Daily job keeps unconfirmed arrivals; Confirm arrival for unpaid Approved; leads get
   the room editor; companions' rows quiet; closed stays drop "Answer"; "Dates passed" instead of "Left"; money
   hidden on closed stays.
3. **One count, one name** — section C. One `needsAction()` for badge, tab, strip and summary; one name per action;
   the "?"s, "not recorded", "No account", Decline/Check wording, status labels, LEXICON.
4. **Getting around** — B10–B12 and section D. Login follows `next`; "← People" on the stay page; menu only shows
   what opens; requests reachable from Bookings; phone dot and tabs.

---

## What shipped

| Release | Core PR | Covers |
|---|---|---|
| v4.180.1 | #253 | The unopened-link reminder stops at arrival (Oscar) |
| v4.180.2 | #254 | A1–A5, A7, A8, B9, lost-link / balance / "place" wording, account line |
| v4.180.3 | #255 | B1–B8 |
| v4.180.4 | #256 | Section C: one Needs action count, strip = menu badge, the words |
| v4.180.5 | #257 | B10, B11 (menu), B12 (next step link), D: back link, phone dot |

## Still open

- **$0 stays (A6):** the emails no longer ask for a $0 deposit, but Finish booking still shows its payment step.
- **Circle leads without hosting (B11):** the menu no longer shows them People and Bookings, but there is still no
  screen where they approve requests for their own tools and spaces.
- **Bookings badge (B12):** the next step opens the right tab; the badge itself still opens the Calendar.
- **"Ask about their arrival on WhatsApp"** still stays due daily after the team wrote.
- **Phones:** People's six tabs may still scroll Roles off-screen at 375px (not checked on a device).
- **LEXICON** still lists "Manage places" / "Inventory" as words to avoid while the screens use them (decision #116).
- `/accommodation` is still a leftover page.
- Nothing here was click-tested in the live portal yet: lint, the type check and the unit tests passed for each.

## Live click-test, 9 Dec (v4.180.5, read-only)

Works as meant:
- Signing in from /admin/people lands back on People.
- Contacts tab 5 = Needs action 5; menu People 1 = "New requests to answer" 1.
- On site guests (oscar) get no link email in More; Applied (Thomas) gets Approve / Decline.
- "← People" on the stay page; the dot on the phone Menu tab.

Found:
1. Approved stay whose dates are over (Alban Geci, 30 Nov–4 Dec, hold ran out 2 Dec): next action is still "Confirm arrival", More still offers "Email the Finish booking link", and the status menu only offers In review / Cancelled. An expired hold is never flagged or released.
2. "Bed and food" says different things for the same stay: the panel says "Their hours pay for a dorm bed · food $20 a day" for oscar, the stay page says "As agreed with the team".
3. The stay page's Bed and food line ends with a bare link "· the money" that reads like a broken sentence.
4. Thomas's estimate: place $2,825 − hours $796 = about $2,029, while Food shows $560 in its own column. It's unclear whether food is in the $2,029. (Pricing: see the stay pricing rethink.)
5. Phone: People's tab bar is 389px wide; on a 375px phone Roles sits past the edge (it scrolls sideways, with no cue).
6. Small: "Hours a week for Sasha: not recorded" in the screen-reader label of a Guest; the status menu has no label of its own.

**Fixed in v4.180.6 (core #258) and v4.180.7 (core #259), live and checked 9 Dec:** 1 (Alban's row says "Dates over: did they come?", the stay page explains Confirm arrival or Cancelled, no Finish booking email), 2 (oscar's panel says "As agreed with the team"), 3 ("see Deal and payment"), 4 (wording: food is in what they pay), 5 (tabs wrap under 420px, not seen on a real phone), 6a (hours label). 6b was wrong: the status menu has a hidden label.
