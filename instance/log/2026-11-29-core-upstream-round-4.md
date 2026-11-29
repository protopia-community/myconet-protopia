# 2026-11-29 — Round 4 to core: #319, #321 (core PR open, for Sonia)
- Core v4.162.0 (round 3) taken by hand as PR #322 (Protopia's side kept where #319 and #321 changed files; 11
  LOCAL-CHANGES entries left), live as v4.162.0.
- Core PR https://github.com/regen-Tribe/myconet/pull/206 (17 files, note `changes/stays-round-4.md`, minor): work-trade
  under the full hours (`stays.food.everyHours`, `offPerMonth`, 0 = off), migration 20270121000000 (import marks On site
  stays Booked before; tiers only), the stay page at 1024 wide. #286 left out (Protopia only).
- Protopia PR #323: the two notes out, Protopia's USD 150 out of comments (it stays in `instance/config.jsonc`), core's
  wording back on decisions #111, #112, #128, #129, #141. Checked: tsc clean, lint 0 errors, boundary tests 0 failures.
- After #323, core #206 and its update: Core drift differs only by #286's files and decision #134, by Sonia's choice.
