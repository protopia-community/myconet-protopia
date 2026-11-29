# 2026-11-29 — Core #194 live: one word per idea on every screen (v4.158.1)

- Sonia: "Yes, ship #194". The coordinator ("Recent sessions review") ran `npm run ship -- 194` from the core worktree
  `lexicon-core-words`, with the newest core main (v4.158.0, #199) merged in first: lint 0 errors, `tsc` clean, icon
  check clean. regen-Tribe/myconet#194 merged 18:51 UTC (b47f0763), tag **v4.158.1**.
- Reached Protopia with the core updates after it: live `/api/version` reported v4.159.0 (5851950), which contains
  b47f0763; at the check it showed v4.160.0. No migration of its own, no secret.
- What: "{community} Portal" instead of MyCoNet on screens, emails and second-brain notes; "a steward" reads a join
  application (Sent → In review); "the assistant", never "the agent", on screen; agreements say "Proposed"; Members
  instead of Residents on the landing cards. LEXICON rows: agreement, steward, Portal, assistant, Members.
- Live check, signed in as admin: the menu reads "Protopia · Portal", the footer and the tab title "Protopia Portal",
  the sign-in page "Protopia Portal", and no "MyCoNet" on the sign-in page.
- Still open: Agreements' admin filter tabs read "Pending" and "Rejected" (LEXICON: Proposed, Declined); after #193
  (now v4.156.0): AppTopBar, DecisionList, TaskModal and ProjectDetailClient wording.
