# 2026-11-29 — Your stay keeps the portal's menu when signed in (PR open, not merged)

Who: Claude, for Sonia ("the navbar disappears in this view"). Code only; no migration, no deploy yet.

- Signed in, a stay's private page (`/stay/<token>`) opens inside the portal with its menu and top bar; the booking
  wizard, "lost your link" and visitors keep the bare layout. Decision #130.
- Found on the way: the private page's progress bars never turned dark on current main (the wizard's bars got step
  names, `span > i`; the private page's are bare `i`). One CSS rule fixes it. The live portal (v4.154.0) may still show
  them dark; the next deploy would have lost them.
- Checked locally against the live database, signed in as the made-up test guest (PROTO-5656): desktop and phone, the
  Finish booking button stays reachable above the phone tab bar; signed out, the bare layout as before.
- Waiting on Sonia: merge and deploy.
