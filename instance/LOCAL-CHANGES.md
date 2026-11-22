# Protopia: local changes

Changes made only for Protopia, not sent to MyCoNet core. One entry per change, newest first.
Mark an edit to a file outside `instance/` as **core exception**: the Core drift check fails until
it's moved into core or undone. Core releases and deploys stay in `instance/log.md`.

<!-- ## YYYY-MM-DD — Short title (who)
- What: …
- Why only here: …
- Files: `instance/…`
- Core later? yes / no / maybe -->

_No local changes yet: as of 2026-11-16 everything outside `instance/` matches core v4.18.1._
- Instance: `"design": "v4"` in instance/config.jsonc — Sonia's v4 look on for Protopia (Oscar, 2026-11-19).

## 2026-11-22 — Design review: icons and decorative colour (Sonia, via Claude) · **core exception**
- What: the icon and decorative-colour part of the 22 Nov design review, behind `"designReview": true` (core `DESIGN_REVIEW`, `html[data-review]`). Icons snap to three sizes (16 / 20 / 24); icon tiles, About's tiles, member-card lines, map pins and meetings' violet go neutral; circles on member cards and My dashboard show their seal; empty values ("No circle yet", "0 subcircles", "No offers yet") are left out; ~45 hard-coded hex colours in modules became `var(--rv-…, #old)` tokens; a few icons that meant two things were swapped (tab bar Menu, Amenities & tools, map zoom, About's Water and Energy); new `list` icon, `share` renamed `external` (unused). The full review: `design/icons.md`.
- Why only here: Sonia chose to try the review on Protopia first. Every change is behind the switch, so other communities see nothing until they turn it on.
- Files (core): `web/src/core/components/v4/{icon-size.ts,icon-meanings.ts,icons.ts,index.tsx,lucide-compat.tsx,SiteMap.tsx}`, `web/src/app/v4-review.css` (block "Icons and decorative colour"), `web/src/app/design/page.tsx`, shell `TabBarV4.tsx`, `TopBarSearch.tsx`, `AppSideNav.tsx`, `SpaceTabs.tsx`, `DraftBadge.tsx`, and screens in admin, assistant, home, m00, m01, m04, m06, m09, m15, m17, m19, login and profiles. Not touched: `m07-ops`, `m05-join`, `m14-events`, `AppTopBar.tsx`, `globals.css`.
- Core later? Yes: upstream with the rest of the design review once Sonia is happy with it on Protopia.

## 2026-11-20 — Only admins edit the Blueprint (Sonia)
- What: `"blueprintEditors": "admins"` in `instance/config.jsonc` (core v4.66.0 `canEditBlueprint`: only admins see Edit Blueprint and can edit the wizard), and `instance/migrations/20261210100000_blueprint_admins_only.sql`: the `blueprints` insert/update, `community_values` write and `community_documents` insert/update/delete policies narrowed from circle leads + admins to admins. Reading is unchanged.
- Why only here: Sonia chose admins only for Protopia; other communities keep circle leads as Blueprint editors.
- Files: `instance/config.jsonc`, `instance/migrations/20261210100000_blueprint_admins_only.sql`
- Core later? No (the switch is in core; the rule is Protopia's choice). If core ever renames these policies, this migration needs checking.

## 2026-11-20 — the spiral beside "Protopia on MyCoNet" in the menu (Sonia)
- `instance/config.jsonc`: `brandMark` = the spiral cut from the logo, uploaded to the `branding` bucket as `mark-spiral.png`. Read by core v4.70.1 (`NEXT_PUBLIC_BRAND_MARK`). No core files changed here.

## 2026-11-20 — Places and accommodation from the second brain (Sonia, applied)
- What: `instance/migrations/20261212000000_protopia_places_from_brain.sql` (place descriptions/photos by slug, bookable rooms, cabins and dorm beds), photos in `instance/places-photos/`, upload script `instance/scripts/upload-place-photos.sh`.
- Why only here: Protopia's own land, rooms and photos.
- Files: `instance/migrations/20261212000000_protopia_places_from_brain.sql`, `instance/places-photos/*.jpg`, `instance/scripts/upload-place-photos.sh`
- Core later? No.
