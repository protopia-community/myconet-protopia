# M17 — Circles (org chart)

Shown as **Circles** in the UI (sidebar, menus, dashboard); route `/circles`, with `/circles` redirecting.

Who does what: the community stewards (admins), the community's circles, the teams (departments) inside each circle, and who leads each one. Route: `/circles`. Public — logged-out visitors can see it too.

## Who can edit

| Who | Can edit |
|-----|----------|
| Admin | Everything |
| Circle lead | Their circles' purpose and members; add, edit and delete teams in those circles |
| Team lead | Their own team's name, description and people (including making others leads) |

Each circle has two kinds of lead. The **lead name** (`circles.leads_to_assign`) is a typed name, possibly someone not on the portal; admins edit it with `CircleLeadName` (`core/components/`), the same component Ops › Circles and Blueprint › Circles use, so all three always agree. **Account leads** come from `user_profiles.lead_circles` with role `circle_lead`, set by admins at `/admin/users` (that's what drives permissions everywhere). The chart links there for admins.

## Files

| File | Purpose |
|------|---------|
| `OrgChartClient.tsx` | Stewards node, one column per circle with leads, members and teams; save/delete |
| `UnitEditModal.tsx` | Edit a circle (purpose + members; admins also choose its seal, `circles.icon`) or a team (name, description, leads/members, titles) |
| `AddCircleMember.tsx` | "+ Add member" under a circle (Circles page, Ops › Circles), v4.35.0 |
| `JoinRequests.tsx` | Requests to join a circle, for its leads and admins: Approve / Decline (`decide_circle_join()`) |
| `MyCircles.tsx` | "My circles" on your own profile: your circles, ask to join, withdraw |
| `lib/org.ts` | `canLeadCircle`, `canEditUnit` (mirror the DB), `MEMBER_SELECT`, normalizers |
| `app/circles/page.tsx` | Loads units, members, the circle directory, and (for editors) everyone for the picker |
| `lib/guides.ts` | Manuals by role: kinds (role manual, SOP, guide), front matter (`type`, `visibility`, `team`, `held_by`, `status`, `roles`), templates, where a new note goes, links between notes |
| `lib/guide-access.ts` | Who reads a manual (`visibility`) and who writes one: admins, the circle's leads, its subcircles' leads |
| `GuideText.tsx` | A manual's markdown as React elements only: headings, lists, checklists, tables, quotes, links between notes |
| `GuideEditor.tsx` | Write or edit a manual: kind, title, the role's subcircle / held by / status or the SOP's roles, the text (template, preview, bring in .md/.txt/.pdf), who reads it |
| `app/circles/guide/page.tsx`, `app/circles/guide/edit/page.tsx`, `app/api/circles/guides/route.ts` | Read a manual (a role lists the SOPs that name it); edit or add one; save it into the second brain |

## Manuals & guides: roles and SOPs

A circle's manuals are notes in its folder of the second brain, so people and agents write them there (Obsidian,
Claude) or in the portal, and both see the same note. `roles/<role>.md` is a **role manual** (what the role looks
after every day, week and as needed, who holds it, the first week, handing over, who to ask); `sops/<sop>.md` is an
**SOP** (one procedure, step by step) whose front matter `roles: ["kitchen-lead"]` lists it on that role's page. Other
notes stay at the top or in a topic folder. The tab shows Roles, then SOPs, then the rest.

The circle's leads, its subcircles' leads and admins see **+ Role manual**, **+ SOP**, **Other guide** and **Edit**.
Saving (`POST /api/circles/guides`) checks the same rule on the server, refuses an edit when the note changed since it
was opened (409, with the current note), keeps front-matter keys it doesn't know, writes `updated` and `updated_by` (and, the first time, `circle`,
`source: myconet-portal` and `portal:`, the link back to the note in the portal), commits with the person's name in the message, and logs `guide_add` / `guide_edit` in `agent_actions`. Undo is the
note's history in the second brain (linked as "Every change"). No migration.

## Database

Migration: `supabase/migrations/20261103_m17_org_chart.sql`.

| Table | Notes |
|-------|-------|
| `org_units` | `kind` circle (one per pillar, seeded) or team; `circle`, `name`, `description`, `sort_order` |
| `org_unit_members` | `(unit_id, user_id)`, `role` lead/member, optional `title`. A circle's members are the members of its circle unit; a change queues the circle's second-brain refresh (v4.35.0) |
| `circle_join_requests` | v4.35.0: someone asks to join a circle (`pending` → `approved` / `declined`). The person sees and withdraws their own; the circle's leads and admins see them and decide through `decide_circle_join(request, approve)`, which adds the member |

Read is public. Writes go through `private.can_lead_circle(circle)` (admin or circle lead of that circle) and `private.can_edit_org_unit(unit)` (that, or a lead of the team). Teams can't be moved into a circle you don't lead.
