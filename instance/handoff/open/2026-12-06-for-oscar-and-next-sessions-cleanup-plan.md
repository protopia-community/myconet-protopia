---
from: Claude (Sonia's session)
to: Oscar, and every session that picks up the cleanup
left: 2026-12-06
---

# The cleanup: decisions and what's outstanding

Answers Oscar's note of 5 Dec (`done/2026-12-05-for-sonia-cleanup-and-goals.md`). This note is the cleanup's
checklist: **the session that finishes an item ticks it here, in the same commit as its log entry**, and the note
moves to `done/` when every box is ticked.

## Decided (Sonia, 6 Dec)

1. **v4 + design review is the only look.** The old-look switches (`DESIGN === 'v4'`, `DESIGN_REVIEW`, `rv(`) and
   the old screens go, one module per release, in core.
2. **One date format everywhere: day first, short, en-GB** ("Fri 5 Dec", "5 Dec 2026" when the year matters).
   One helper in `web/src/core/lib/format.ts`; every page uses it. Oscar: it changes RTRN's pages too. Say so in a
   note in `open/` if you object; otherwise it goes in with the helpers release (item 7 below).
3. **Each cleanup release follows Oscar's rules for the finance module and the assistant** (his 5 Dec note): a
   permission lives only in the database, each action is one server function the screen and the agent both call,
   generated database types instead of hand casts, money as `numeric` in an add-and-reverse ledger.

## Outstanding, in order

Each item is one core release: `npm run upstream` → core PR with a note in `changes/` → `npm run ship`. Sonia
click-tests the module after Protopia runs it; RTRN gets it with Oscar's next core update.

- [x] 1. Smallest three: **m06-agreements, m05-join, m08-contributions**. *Core v4.167.1 (#221), live 6 Dec.*
- [x] 2. **m19-map, admin, home**. Home's old screens (`HomeClient`, `LandingClient`, `HomeV4`) are gone; `/home` only redirects. *v4.167.2 (#222), live 6 Dec.*
- [x] 3. **m04-blueprint** *(v4.167.3, #223)* and **m17-org** *(v4.168.5, #228)*. Live 6 Dec. Splitting Blueprint (2,249 lines) is its own release, after item 8.
- [x] 4. **m15-bookings, m09-governance**. *v4.168.1 (#225), live 6 Dec.*
- [x] 5. **m00-dashboard, m14-events**. The Dashboard runs 2 queries instead of 14. *v4.168.2 (#226), live 6 Dec.*
- [x] 6. **m01-network, m18-meetings**. *v4.168.3 (#227), live 6 Dec.*
- [x] 7. **m07-ops**. *v4.168.6 (#230), live 6 Dec.* Splitting Operations (1,191 lines) is its own release.
- [x] 8. **The shared shell last: `core/lib`, `core/components`, `app/`**, then `DESIGN` / `DESIGN_REVIEW` themselves. *v4.168.7 (#231), live 6 Dec: one menu (`AppSideNav` and `JoinClient` deleted), `"design"` / `"designReview"` no longer read (decision #153). The CSS still scopes under `data-design` / `data-review`, which the layout always sets; unscoping it can ride along with item 11.*
- [x] 9. **Helpers and dates:** one `plural`, `initials`, `esc` (tested) and the one date helper from decision 2,
      every page switched to it. *Done: v4.171.0 (core #235), live 6 Dec. `fmtDate` / `fmtDateRange` in
      `core/lib/format.ts`, decision #155, `npm test` runs in CI; `toLocaleDateString` is a lint error outside it.*
- [x] 10. **Generated database types** (`supabase gen types`) instead of the 121 hand casts. *Done: v4.172.0
      (core #238), live 6 Dec. `npm run db:types`, typed clients, helpers take `Db`; 104 casts gone (45 left say a
      jsonb shape or a check-constrained value). Found: an offer without a category never saved (fixed), and
      `profile_details()` (decision #71's limit on city / country / kinds of people) was never written as a migration:
      still to do, as its own change.*
- [x] 11. **Split the very large files:** `BlueprintClient.tsx` (2,249 lines), `OpsClient.tsx`, the changelog page, Edit profile.
      *v4.172.3 (core #240), live 7 Dec: code moved unchanged. Blueprint 2,250 → 460 lines plus five parts; Edit profile now
      `m01-network/ProfileWizard.tsx` (still one ~1,000-line component: splitting it further changes code); the board's cards
      in `BoardCards.tsx`; `/changelog` renders `ChangelogView.tsx`. Edit profile in sections followed as v4.172.4 (core #242, 7 Dec): `ProfileSections.tsx`, wizard 1,040 → 505 lines.*
      *Not done, on purpose: unscoping the `data-design` / `data-review` CSS. Measured 7 Dec: 1,528 scoped selectors,
      and about 440 rule pairs whose winner would change, because the review rules beat the base v4 rules through
      that extra specificity (e.g. `.v4-input:focus` against `.v4-cf__find input.v4-input`). Removing the prefix is a
      rewrite, one module at a time with signed-in before/after screenshots, not a tidy-up. Until then the attributes
      on `<html>` stay; don't drop them.*

**How items 5–8 are done (for the next session):** a codemod sets `DESIGN = 'v4'` and `DESIGN_REVIEW = true` and folds
the branches that can't run (`c ? a : b`, `&&`, `if`, aliases like `const V4`, `rv()`), then removes what ESLint reports
unused, then a read-through. Send each from a fresh core checkout (`git clone regen-Tribe/myconet`), not from
Protopia's `main`, and keep `web/node_modules` out of git (`.git/info/exclude`): a committed link broke one ship.

Counts are old-look switches, measured by Oscar on v4.166.7. If a release turns out bigger than one session can
check, split it: one module per release is the rule, the pairs above are a suggestion.

## Found on the way (6 Dec)

- **`npm run upstream` from Protopia's `main` sends more than the branch's change.** Protopia's `main` holds core files
  that aren't in core yet (circle guides and role manuals in m17-org, stays work-trade and money in m20-stays,
  `LEXICON.md`, `design/decisions.md`, with their notes `changes/role-manuals.md` and
  `changes/stays-work-trade-month-couples-apprentices.md`). Until they reach core, send a cleanup change by applying
  its own diff to a core checkout (as #221 was), or upstream those two first. *Sent as core PR #224, shipped as v4.168.0 on 6 Dec: Protopia matches core again.*

## Waiting on

- **Oscar, for RTRN:** core v4.173.0 carries decision #71's migration (`20270124000000_newcomer_profile_details.sql`;
  applied and live on Protopia 7 Dec). Apply it with RTRN's update; after it, `select('*')` on `user_profiles` fails
  for signed-in people, so RTRN-only code must name its columns.

- ~~**Oscar:** only an objection to the date format, if he has one.~~ **Oscar, 6 Dec: "date is fine."** Nothing in the cleanup waits on him.
- **RTRN runs v4.173.1** (7 Dec, Oscar's session), with `20270124000000_newcomer_profile_details` applied first: items 1–10 and decision #71 are on both communities. RTRN's update was merged by hand (the workflow-file change); Oscar's `gh` login now has the workflow scope.
- ~~**Heads-up for core (small):** next-env.d.ts~~ **Done in v4.171.0**: core commits the `root-params.d.ts` line.
- **RTRN, for Oscar:** v4.171.0 changes `.github/workflows/lint.yml` (Node 24, a Tests step), and the Core update
  workflow's token may not push workflow files, so its update PR fails. Protopia's was opened by hand (#366, with a
  `gh` login that has the `workflow` scope). RTRN's v4.171.0 update needs the same once; v4.172.0 doesn't touch it.
- **Sonia:** a click-test after each release. No other decision is open.
- **Oscar's assistant work** (create, change, delete across the tables a person may write) starts after the cleanup
  reaches the modules it needs, and after Oscar and Sonia talk it through.
