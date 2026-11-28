# 2026-11-28 — Join at once: step 1 of "Coming to Protopia" (in progress, not deployed)
- Sonia, 28 Nov: "ok, build it - remember that onboarding and wizard should be mobile optimized and vp size - do not overwhelm with info". Step 1 of the build plan on the proposal (https://claude.ai/artifact/6bN4dJ5n7iZBDN2CgsFSsz): joining the Protopia Portal is instant, in six short screens after Welcome, with no steward.
- **Decided by Sonia today (asked before any code):** agreeing to the values happens **only at booking**, not when joining online (proposal decision 1); the role keeps the name **joining member** (decision 5).
- Built for Protopia first behind a new switch, `"joinAtOnce": true` in `instance/config.jsonc`, as a **core exception** (see `instance/LOCAL-CHANGES.md`); it goes to core with `npm run upstream` once it works here.
- **Shared areas this touches** (draft PR opened first): `LEXICON.md` (Joining words), `design/decisions.md`, a core migration (`supabase/migrations/`, a new `user_profiles` field for "Show me to other members" and one for who invited someone), `web/src/core/lib/join-path.ts`. `web/src/core/lib/roles.ts` is not changed: the role name stays.
- Not touched: `web/src/app/profile/edit/` (the step 2 session has it).
- **Status: in progress.** Nothing deployed, no migration applied to the live database.
