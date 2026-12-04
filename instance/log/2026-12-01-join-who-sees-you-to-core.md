# 2026-12-01: #331 (Who sees you, then Confirm and join) sent to core as regen-Tribe/myconet#211

- Sonia: "Yes, send #331". Core PR [regen-Tribe/myconet#211](https://github.com/regen-Tribe/myconet/pull/211)
  (branch `upstream/protopia-join-who-sees-you`) carries #331's files byte for byte: `LEXICON.md`,
  `changes/join-who-sees-you.md`, the four screenshots, `core/lib/who-sees.ts` and the four `m05-join` files, plus
  decisions #147 and #148 in `design/decisions.md`. #147 (a guest who paid the deposit stays a member) was on the
  drift list too, so it goes along. tsc, eslint and icon-check pass on the core branch. Not merged, not released.
- Core drift goes green once all three core PRs are released and Protopia takes the update: #209 (Wise amount link),
  #210 (next step behind `nextStepMine`; merge community PR #334 first) and #211. Releasing (`npm run ship`) deploys:
  only on Sonia's yes.
