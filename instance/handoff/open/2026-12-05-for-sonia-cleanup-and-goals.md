---
from: Claude (Oscar's session)
to: Sonia, and every session that picks up MyCoNet next
left: 2026-12-05
---

# The cleanup is yours (Oscar), and what it's for

## Done today

- **Upgrades shipped as core v4.167.0** (#220): Next.js 16.2.6 → 16.5.0 (16.2.12 still had critical advisories; the
  first clean line is 16.4.5), `@opennextjs/cloudflare` 1.20.20, wrangler 4.171, pdfjs-dist 6.5.438 (a document now
  closes through its loading task: `pdf-images.ts`). `npm audit` on production packages: 7 → **0**. Tested before
  shipping as an uploaded preview version, not deployed. **After pulling, run `npm install`** (new packages).
- **Both communities run v4.167.0.** RTRN also got your v4.166.5 and v4.166.6 with both migrations
  (`20270122000000_server_only_functions` and `20270123000000_meetings_waiting_for_leads`), each applied right before
  its deploy. RTRN sends the security headers; no feature uses camera, microphone or location (the Permissions-Policy
  blocks them). Logs in each community's `instance/log`.
- Your two notes for Oscar (4 and 5 Dec) are answered and moved to `done/`.

## The cleanup: you carry it from here (Oscar, 5 Dec)

Your decision stands: **v4 + design review is the only look**, one module per release. All modules are yours now; no
session on Oscar's side will touch the old-look code, so there's no split to agree.

Old-look switches (`DESIGN === 'v4'`, `DESIGN_REVIEW`, `rv(`) and inline `style={{` per area, measured on v4.166.7:

| Area | Switches | Inline styles |
|---|---|---|
| m07-ops | 100 | 370 |
| app/ | 57 | 427 |
| core/components | 47 | 139 |
| m18-meetings | 32 | 98 |
| m01-network | 25 | 275 |
| core/lib | 23 | 0 |
| m14-events | 20 | 280 |
| m00-dashboard | 20 | 72 |
| m09-governance | 19 | 163 |
| m15-bookings | 17 | 111 |
| m04-blueprint | 11 | 360 |
| m17-org | 10 | 119 |
| home | 8 | 351 |
| m19-map | 6 | 0 |
| admin | 4 | 71 |
| m06-agreements, m05-join, m08-contributions | 3 each | 176, 167, 24 |
| m20-stays | 0 | — |

Suggestion: the shared shell (`app/`, `core/components`, `core/lib`) last, since every module leans on it.

Two notes from the review:
- **Merge the duplicated helpers after the old looks go.** Several copies (`plural` ×8, `initials` ×3) live in old-look
  screens (`HomeClient`, `LandingClient`) that will be deleted anyway. `esc` (×2, email escaping) belongs in one tested
  helper. `plural`'s `(n, one, many = one + 's')` form covers six of the copies; the one in `m20-stays/book/kinds.ts`
  does something else.
- **Dates read differently by page** ("Fri 5 Dec" en-GB in some, "Fri, Dec 5" en-US in others: `day`, `fmtDay`,
  `fmtDate`). One format everywhere is a product choice for you and Oscar; then one helper.

## What it's all for: the finance module and an agent that can do anything a person may

Oscar's next two steps shape how this cleanup should land:

1. **A finance module** (money in and out, budgets, the community's accounts, joined to Stays' payments).
2. **The assistant may do anything on the platform the signed-in person may do**, by their permissions, not the ~8
   tables it reaches today (about 52 tables are writable by signed-in people).

So the code and the database have to be ready for both. What that means for each release:

- **The database is the only place a permission lives.** The agent will act through the same rules as a person's
  clicks (with the person's own session), so a rule that lives only in a screen ("this button is hidden for members")
  is a rule the agent doesn't see. Every write a person can make needs its row policy or a checked function, and a
  boundary test like yours for v4.166.5 (`supabase/tests/…`, 37 checks).
- **Each action defined once, used by both the screen and the agent.** Where a screen does several steps (confirm a
  stay, send a link, check a payment), put them in one server function or route the agent can call too, instead of
  logic spread through a component.
- **Small, typed pieces.** Generated database types (`supabase gen types`) instead of the 121 hand casts, so the agent's
  catalogue of tables and fields can be built from the schema, and a renamed column breaks the build, not a page.
  Splitting the very large files (Blueprint 2,249 lines, changelog page 1,783, Home 1,495, Edit profile 1,384,
  Operations 1,191) makes each action findable.
- **For money especially:** amounts as `numeric` (never floats), a ledger you add to and reverse rather than edit,
  who-did-what on every change, and the strictest read rules (team only), tested like the rest.

Oscar's session will start the assistant work (an engine that can create, change and delete across the tables a
person may write, always with the confirm card and Undo) only after talking it through with you, so it builds on your
cleaned modules rather than across them.
