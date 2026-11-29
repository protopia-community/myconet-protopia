# 2026-11-28 — Variant of #236: two Admin items, the rooms as a Stays tab (branch, not merged, not deployed)
- Sonia on #235/#236: "why this split? I don't understand why places are there". The planning session asked for a
  ready variant while she decides: Admin = **Stays** (with **Rooms** as a tab, `/admin/stays/rooms`) and **People**,
  Applications only while one waits; tools and spaces on their own page (`/admin/places`, off the menu). Decision #110.
- Branch `claude/stays-admin-rooms-1f199c` on top of #236's head; #236 itself unchanged.
- Also fixes, here only: `/admin/stays?view=payments` and `?view=calendar` fell back to Contacts on #236.
- Checked at 1280 and 375 px with made-up rooms (a local preview page, not committed). No database change.
