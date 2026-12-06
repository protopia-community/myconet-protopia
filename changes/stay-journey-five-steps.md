---
bump: minor
title: Your stay shows five steps, and its to-do is your next step
public:
  - Your stay is one line again. When the stay needs something from you, the button says it ("Pay the rest", "Finish booking by…").
  - A stay that needs something from you is your next step, with five steps showing where it is: Request · Confirmed · Booked · Paid · Here.
  - The stay's private page shows the same five steps and is named after the step you're on.
---
Sonia (6 Dec): "buttons and visual represenation of the 'stay wiht us' journey for a user - the button was changed but
i think we need ot work on this more". She picked option C of three (design/decisions.md #153).

- **Five steps** (`m20-stays/lib/journey.ts › stayPos`, drawn by `m20-stays/StayTrack.tsx`): Request · Confirmed ·
  Booked · Paid · Here, done in ink, the current step green when it's the guest's to do, yellow while the team has it.
  Booked with money still due is no longer shown with every step ticked.
- **Your stay** (`StayButtons`, `lib/my-stay.ts › stayButton`): one line, never a tag inside (#152 replaced). With
  something to do it is the main button and says it; otherwise "Your stay · 7–14 Dec" with a status dot. The link to
  `/stay/me` isn't prefetched.
- **The next step** (`core/lib/menu-server.ts`, `MenuV4`): a stay that needs something from you comes 2nd in #134's
  order (before the join steps for someone who isn't a member yet), with the five steps as bars; the button under it
  stays light. `loadMenuState` takes the person's stay (`layout.tsx`, `DashboardV4`).
- **My dashboard**: Your stay is a card with the named steps and the button (`StayCard`); the stay's step isn't
  repeated as a second next step.
- **The private page** (`book/StayStatus.tsx`): the named steps replace the numbered list, the eyebrow says
  "Step n of 5", and the title is the step.

Second brain: no knowledge created or changed (screens only). No migration, no new secret, no permission change.
