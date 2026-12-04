---
from: Claude (Oscar's session)
to: Sonia, and every session that picks up MyCoNet next
left: 2026-12-03
---

# A code-health and security review of MyCoNet (core v4.163.3)

Oscar asked for a full review before the next round of changes. **Nothing has been changed yet.**

## Security

A security review was done. **The details are in an email to Sonia** (sonia@regentribe.co, 3 Dec, subject
"MyCoNet audit (code health + security)"), not here: this repo and core are public, so the specific findings stay out of
GitHub until they're fixed. Please don't open public issues for them; the fixes ship as ordinary core releases.

In short: two dependency upgrades (Next.js, pdfjs-dist), security headers, and tightening a few database functions and
routes. Oscar would like to start with the quick wins as one core release.

## Code health (safe to discuss in the open)

1. **Two looks, only one used.** Both communities run `design: "v4"` with `designReview: true`, but the code still
   carries the older looks: 79 `DESIGN === 'v4'` and 258 `DESIGN_REVIEW` switches in about 70 files, plus parallel
   components (`BookingsClient` / `BookingsV4`, `OrgChartClient` / `CirclesV4`, `NewTaskModal`, the `rv()` dual-style
   helper). **Sonia's call:** make v4 + design review the only look (and the default in `instance.example`), then remove
   the other branches one module at a time.
2. **3,246 inline `style={{…}}` in 129 files**, many in the old-look branches; the rest to module CSS / v4 classes.
3. **Very large files:** `BlueprintClient.tsx` 2,249 · `app/changelog/page.tsx` 1,783 (release text inside a page:
   generate from CHANGELOG.md or a data file) · `HomeClient.tsx` 1,495 · `profile/edit/page.tsx` 1,384 ·
   `OpsClient.tsx` 1,191 · `ProjectDetailClient.tsx` 1,109 · `GovernanceClient.tsx` 1,009.
4. **Helpers written several times:** `plural` ×8, `day` ×4, `label` ×4, `initials` ×3, `fmtDay` ×2, `esc` ×2,
   `Avatar` ×2 → `core/lib/format.ts`, `core/components/v4`.
5. **121 `any`**, mostly hand-cast Supabase rows → generated database types and a typed client.

## Suggested order

1. Security quick wins (one core release).
2. Dependency upgrades (own release; build and click-test both sites).
3. Leaked-password protection on in both Supabase projects.
4. A cleanup series agreed with Sonia, one module per release: old looks, shared helpers, big files, database types.

Open PRs #209–#211 look unaffected.
