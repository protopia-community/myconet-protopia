# 2026-11-28 — Dropdown arrows inside their frame: core v4.155.2 (regen-Tribe/myconet#186), live 29 Nov
- Alban (WhatsApp, meeting review screenshot): the dropdown arrow is cut off at the right edge, "happening in many places".
- Cause: the browser's own arrow sits on the box edge; pill (`.v4-select`) and rounded frames clip it.
- Fix: one rule in `web/src/app/globals.css`, a drawn chevron 12px inside every single-choice `<select>`; note `changes/dropdown-arrows.md` (patch).
- Sonia chose core too. Sent as only this commit (not `npm run upstream`, which would have carried the Stays core exceptions).
- 29 Nov: Sonia said "Yes, ship it". First `npm run ship -- 186` stopped on a GitHub DNS failure (nothing pushed); the retry shipped it as **v4.155.2** (core 393cf7b, update PR #296, deployed, live 1022116c). Checked live: the new rule is in the CSS and the arrow sits 12px inside pill and plain selects. Ship entry: `2026-11-29-core-v4-155-2.md`.
