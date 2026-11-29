# 2026-11-28 — Dropdown arrows inside their frame: sent to core (regen-Tribe/myconet#186, not merged)
- Alban (WhatsApp, meeting review screenshot): the dropdown arrow is cut off at the right edge, "happening in many places".
- Cause: the browser's own arrow sits on the box edge; pill (`.v4-select`) and rounded frames clip it.
- Fix: one rule in `web/src/app/globals.css`, a drawn chevron 12px inside every single-choice `<select>`; note `changes/dropdown-arrows.md` (patch).
- Sonia chose core too. Sent as only this commit (not `npm run upstream`, which would have carried the Stays core exceptions).
- Waiting on: a maintainer to ship #186 (`cd web && npm run ship -- 186`); it reaches Protopia with that release. Not live here; no core exception added.
