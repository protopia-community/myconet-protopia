# 2026-11-29 — Joining: Who sees you, then Confirm and join (PR #331, live 1 Dec)
- Sonia, on You're in: "no button to firmly confirm my selection first?" The show-me switch moved from You're in to
  its own screen before it: Shared or Private, then **Confirm and join**. You're in says back the choice, with Change.
  Decision #148, `changes/join-who-sees-you.md`. No migration, no new secret.
- Core exception (`m05-join`, `core/lib/who-sees.ts`); goes to core in the next round. Screenshots (made-up person):
  `design/screenshots/join-who-sees-you-2026-11-29/`.
- 1 Dec: before merging, checked for new work: core's newest is still v4.163.1 (nothing new from Oscar, no open core
  PRs); main had one new commit, which took decision #147, so this one became **#148**. Merged as `7742d028`, deployed
  with protopia-deploy (Worker version `7e030dcd`); `/api/version` reports `7742d028` and the live join bundle has
  "Confirm and join". Not yet walked through signed in as a new explorer on the live portal.
- Drift check red only for the logged core exceptions (this one and #286). PR #330 also edits `JoinNow.tsx`: merge
  the newest main into it before it ships.
