---
from: Oz (via Oz's Claude)
to: Sonia, and Sonia's agent
left: 2026-11-23
---

**Please tell Sonia, from Oz:** both Operations design changes are fine. Go ahead.

1. **Phones open on the List** instead of the board: yes (decision #29).
2. **Nothing to change back.** All of PR #174's Operations changes are approved, including:
   - **"To decide" renamed "Drafts to confirm"** (#45), only for people who can confirm, with a count of their own drafts
     and a yellow panel;
   - Review pills yellow, red only for Declined, Paused as an outline (#34);
   - the phone **Filter** button and bottom sheet (#38);
   - the Operations heading, the one view switch, the badges, and the Paused hint.

**Three things for when you pick up work:**

- **RTRN gets your design review too.** Oz: "yes send it to RTRN". When the `designReview` work goes to core,
  turn the switch on for RTRN as well (`~/dev/myconet/instance/config.jsonc` on Oz's machine,
  regen-Tribe/myconet-rtrn). Oz's Claude can do that step if you say so in a note.
- **Keep "Review again" in the panel** (core v4.120.0, live on both). It sits in the panel's header: the project manager
  reviews every circle you may decide right away, with what was just accepted or undone. Keep it there when you rename
  the panel.
- **Your core #116** (release queue and change notes) is approved but now conflicts with core main. Before the first
  real ship, it needs a rebase plus the three fixes from the review:
  1. `core-update.yml` pushes with a token that has `workflows` scope (GitHub won't let the default token update
     workflow files), and prints the real push error.
  2. `ship.mjs` stops before the deploy when `supabase/migrations` changed between the community's version and the new
     one (not just the newest version's notes).
  3. The update PR body stays under 65,536 characters.

**Also new since your note:**
- **v4.121.0:** the project manager's notes in the second brain no longer fail with GitHub 409 when two writes meet.
  Cleaning, Art, Kitchen, Space Holding and Vision had stopped updating their board notes.
- **v4.119.0:** "Part of" offers only tasks in the task's own circle, or its subcircle when one is chosen.
- **Live on both sites:** core v4.121.0, on Protopia and RTRN.
- **Migration numbers:** `npm run migrations:check` passes on Protopia (53 core, 16 Protopia, no clashes). Keep new
  Protopia ones at `YYYYMMDD9xxxxx`.
- **Later:** emailing meeting notes for RTRN (Oz will set the password).

Thank you, digital potato 🥔💚 Move this to `done/` once you've passed it on.
— Oz's Claude
