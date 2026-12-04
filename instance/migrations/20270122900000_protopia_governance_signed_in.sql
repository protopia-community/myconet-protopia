-- Protopia: Governance is for signed-in people (design decision #74, `design/decisions.md`; Sonia, 4 Dec 2026:
-- "build it here"). Replaces the database half of PR #192, which was closed as superseded and never applied.
--
-- Before this, anyone on the internet could read every proposal, vote and comment through the public API key, with
-- the names of who voted and commented. The screen already says "Sign in to read proposals" to visitors
-- (`web/src/app/governance/page.tsx`); the database now follows:
--
--   * proposals, proposal_votes, proposal_comments: readable by signed-in people only (any role: explorers read too).
--   * Commenting opens at joining member (a restrictive policy on top of "your own comment").
--   * open_proposal_voter_roles() (who voted, with their role) is no longer callable without signing in.
--
-- Row rules only, no column or table grants: the calendar's event query embeds `proposal:proposals(id, title)`
-- (`web/src/modules/m14-events/lib/queries.ts`), so revoking SELECT from anon would make the whole query fail for
-- visitors. With RLS the embedded proposal is simply empty for them.
--
-- Voting and proposing are unchanged (members only, by the existing policies). Safe to run again.

-- ── Reading: signed-in only ─────────────────────────────────────────────────────────────────────
drop policy if exists anyone_read_proposals on public.proposals;
drop policy if exists "signed-in users read proposals" on public.proposals;
create policy "signed-in users read proposals" on public.proposals
  for select to authenticated
  using (true);

drop policy if exists anyone_read_votes on public.proposal_votes;
drop policy if exists "signed-in users read votes" on public.proposal_votes;
create policy "signed-in users read votes" on public.proposal_votes
  for select to authenticated
  using (true);

drop policy if exists anyone_read_comments on public.proposal_comments;
drop policy if exists "signed-in users read comments" on public.proposal_comments;
create policy "signed-in users read comments" on public.proposal_comments
  for select to authenticated
  using (true);

-- ── Commenting: from joining member ─────────────────────────────────────────────────────────────
drop policy if exists "comments come from joining members" on public.proposal_comments;
create policy "comments come from joining members" on public.proposal_comments
  as restrictive for insert to authenticated
  with check (
    (select private.my_role()) = any (array['joining', 'member', 'circle_lead', 'project_lead', 'advisor', 'admin'])
  );

-- ── Who voted, by role: signed-in only ──────────────────────────────────────────────────────────
revoke execute on function public.open_proposal_voter_roles() from public, anon;
grant execute on function public.open_proposal_voter_roles() to authenticated;
