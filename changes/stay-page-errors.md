---
bump: patch
title: The stay page shows errors where you are, warns before Confirm when the room is taken, and updates after Save
public:
  - On a stay's page, an error shows beside the button that caused it, and scrolls into view.
  - When the room is already booked on some of those nights, Confirm says "Change the room first", with a button to change the room or dates right there.
  - After Change room or dates → Save, Confirm or a payment checked, the page shows the new state at once, without a reload, and keeps what you typed in the Confirm form.
---
From the planning session's whole-journey test (as admin, on test stay PROTO-3910):
- **Errors out of view**: Confirm on a stay whose room was taken returned the right 409 ("That room is already booked on
  some of those nights."), but it showed in the page's top alert while the admin was down at the Confirm button, so
  nothing seemed to happen. Each action's error now shows under its own button (`StayPage.tsx › Oops`: header actions,
  room editor, Confirm, Decline, Payments, Next step, Log) and scrolls into view if it's off screen.
- **Warn before Confirm**: `loadStay` now reads the room bookings that hold the stay's room on its nights (pending or
  confirmed, not the stay's own: what `bookings_no_overlap` would refuse) and which stays hold them (`bedTaken`).
  Confirm or decline then says "This room is already booked on some of these nights, by PROTO-…" with **Change room or
  dates**, which opens the room editor and scrolls to it, and the Confirm button reads "Change the room first",
  disabled. The server still refuses with 409 if something changes in between.
- **No refresh after Save**: `router.refresh()` didn't redraw this page (the same as PROTO-5656 after Confirm, which
  is why Confirm reloaded the whole page). The page now reads the stay again after each action from a new route,
  `GET /api/stays/admin/[id]` (the team only; `loadStay` with the caller's own rights), and keeps every form's typed
  values. Confirm and Decline no longer reload the page: the form folds and the new status shows.
- **"Member" with "?" in the top bar after Confirm**: not this page's bug. The top bar (`core/components/shell/
  AppTopBar.tsx`) reads the name in the browser after each full page load and shows "Member" and "?" until it arrives.
  Confirm no longer reloads, so it doesn't happen here any more; elsewhere a full reload still flashes it.
No migration.
