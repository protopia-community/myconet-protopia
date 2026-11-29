# 2026-11-28 — GitHub: Actions paused and repos hidden; Oscar removed from the orgs (no code, no deploy)

Who: Sonia, with a Claude session. GitHub settings only: no code, migration, deploy or secret.

- **What happened:** GitHub stopped starting workflow runs on both orgs, at 18:32 UTC on `regen-Tribe/myconet` and
  19:38 UTC on `protopia-community/myconet-protopia`. Pushes to `main` after that got no checks. Both orgs and their
  repos also showed 404 to anyone not signed in, although they are set to public. Both orgs changed at the same
  second (20:25:54 UTC), and the workflows were still switched on.
- **Fix:** Sonia removed Oscar (`brucester`) from both orgs and every repo he was on (23:22 UTC). By 23:37, both orgs
  and repos loaded publicly again and Actions ran again on Protopia (Lint, Skills and Change notes green on `main` and on
  two PRs; Core drift red as before, for the known core exceptions). Core has had no push since 20:24, so its Actions
  haven't been seen running yet.
- **Not a billing problem:** public repos run standard GitHub-hosted runners for free. The secret scan of all 11,533
  commits (gitleaks) found only Supabase anon keys, which are public by design: no service-role key and no `.env`.
- **Now:** Sonia is the only owner of `regen-Tribe` and the only maintainer who ships core. `protopia-community`:
  Sonia (owner), Max (member), one outside collaborator.

Open:
- Core releases v4.152.3 to v4.154.1 (pushed 19:24–20:24) never got their CI runs. They're live through the normal
  release; the next core push will show whether core's Actions run.
- Oscar's open core PR regen-Tribe/myconet#185 waits on Sonia. `CLAUDE.md` still names him as a maintainer (a core file:
  change it in core if this lasts).
- ~~Secret scanning and push protection off~~: switched on with Sonia's OK (same evening) for both repos and for
  `regen-Tribe/myconet-rtrn`, the third public repo. A push that contains a recognised secret is now refused.
- **Tokens that were Oscar's stopped working with his removal.** `SECOND_BRAIN_GITHUB_TOKEN` (Protopia: agreements and
  the meeting notes; see `2026-11-29-phone-fixes-team-inbox-live.md`). Also the Bitwarden item "RTRN — second brain
  GitHub token": checked 29 Nov, it belongs to `brucester` and now gets 404 on `regen-Tribe/rtrn-second-brain`, so RTRN's
  second brain is cut off too if its Worker uses it.
  - **Protopia fixed (29 Nov, ~01:40 UTC):** new fine-grained token on Sonia's account (`wensonia`; resource owner
    protopia-community, only `protopia-second-brain`, Contents read/write, expires 2027-11-29), in Bitwarden as
    "GitHub — Protopia second brain (MyCoNet)", in the Regen Tribe org's "Regen Tribe — shared" collection (Sonia and
    Oscar can both open it). Secret (name only) `SECOND_BRAIN_GITHUB_TOKEN` replaced on the Worker
    `myconet-protopia` with `wrangler secret put` (no code deploy). Checked with the token: both agreement notes and the
    meetings folder answer 200. Not yet seen: a Finish booking and a meeting note end to end on the live portal.
  - **RTRN token made, not installed:** new token on `wensonia` (resource owner regen-Tribe, only `rtrn-second-brain`,
    Contents read/write, expires 2027-11-29), in the same shared collection as "GitHub — RTRN second brain (MyCoNet)";
    it answers 200 on the repo and on `operations/meetings`. The old item is renamed "SUPERSEDED (dead 2026-11-28)".
    Its Worker (`myconet`) is on Oscar's Cloudflare account, so it can't be put in from here. Waiting on Oscar:
    `npx wrangler secret put SECOND_BRAIN_GITHUB_TOKEN --name myconet` with that item (or RTRN moves to a Cloudflare
    account Sonia controls).
- Core drift fails on every push and the daily Core update fails on `AppShell.tsx`, until the core exceptions go
  upstream (handover workstream E).
