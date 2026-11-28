# 2026-11-28 — Admin around what the team does, Stays as a CRM, the room step by kind (PR pending, not merged, not deployed)
- Sonia: "organize them in a way that makes the most sense for our activities. It needs to be a beautiful rich CRM with
  immediate actions outlined" (relayed by the planning session), plus the planning session's live test findings.
- #234 merged only its first commit; the CRM commit is carried over from main into this new PR.
- Admin is **Stays, Places, People** (and Applications while one waits); `/admin/bookings`, `/admin/permissions` and
  `/admin/users` redirect. Each person's **next action** is the row's button (Reply on WhatsApp, Confirm, Check payment,
  Send the link again, Set a next step…), the rest under More; **Today** lists those actions when due; Payments and
  Calendar tabs; counts on every tab.
- Booking: **one row per kind of place** with "N free" (a bed only if it matters); answers **kept on reload** in this tab.
- Harness: why the grants bug passed (a trigger's compiled expressions are kept within the transaction, and the seed ran
  first as the owner); the service role now touches every stays trigger first. Audit: the only non-definer function
  that calls a revoked one is `private.stays_guard` → `new_stay_ref` (fixed by 20270107). 113/113 with it, 5 fail without.
- Checked at 375 and 1280 px with made-up people (Today, Contacts, the room step, after a reload); local preview pages,
  not committed. No database change, no new secret.
