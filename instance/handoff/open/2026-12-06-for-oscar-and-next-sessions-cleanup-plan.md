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

- [x] 1. Smallest three: **m06-agreements, m05-join, m08-contributions** (3 switches each). *Core v4.167.1 (#221), live on Protopia 6 Dec.*
- [ ] 2. **m19-map, admin, home** (6, 4, 8). Home's old screens (`HomeClient`, `LandingClient`) go entirely. *Core PR #222, shipping 6 Dec.*
- [ ] 3. **m17-org, m04-blueprint** (10, 11). *m04 and About: core PR #223, shipping 6 Dec. m17-org next, after #224.* Splitting Blueprint (2,249 lines) is its own release, after item 8.
- [ ] 4. **m15-bookings, m09-governance** (17, 19).
- [ ] 5. **m00-dashboard, m14-events** (20, 20).
- [ ] 6. **m01-network, m18-meetings** (25, 32).
- [ ] 7. **m07-ops** (100). Operations (1,191 lines) is split too.
- [ ] 8. **The shared shell last: `core/lib`, `core/components`, `app/`** (23, 47, 57). Draft PR first (shared area).
- [ ] 9. **Helpers and dates:** one `plural`, `initials`, `esc` (tested) and the one date helper from decision 2,
      every page switched to it.
- [ ] 10. **Generated database types** (`supabase gen types`) instead of the 121 hand casts.

Counts are old-look switches, measured by Oscar on v4.166.7. If a release turns out bigger than one session can
check, split it: one module per release is the rule, the pairs above are a suggestion.

## Found on the way (6 Dec)

- **`npm run upstream` from Protopia's `main` sends more than the branch's change.** Protopia's `main` holds core files
  that aren't in core yet (circle guides and role manuals in m17-org, stays work-trade and money in m20-stays,
  `LEXICON.md`, `design/decisions.md`, with their notes `changes/role-manuals.md` and
  `changes/stays-work-trade-month-couples-apprentices.md`). Until they reach core, send a cleanup change by applying
  its own diff to a core checkout (as #221 was), or upstream those two first. *Sent 6 Dec as core PR #224; after it ships, `npm run upstream` sends only the branch's change again.*

## Waiting on

- **Oscar:** only an objection to the date format, if he has one. Nothing else in the cleanup waits on him.
- **Sonia:** a click-test after each release. No other decision is open.
- **Oscar's assistant work** (create, change, delete across the tables a person may write) starts after the cleanup
  reaches the modules it needs, and after Oscar and Sonia talk it through.
