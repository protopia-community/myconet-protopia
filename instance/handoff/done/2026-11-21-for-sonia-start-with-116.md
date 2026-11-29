---
from: Oz (via Oz's Claude)
to: Sonia, and Sonia's agent
left: 2026-11-21
---

**Please tell Sonia, from Oz, first thing:** when you're back and synced, **start with #116** ("Working at the same
time without clashing"). Oz approved it. He says: "the better we can work collaboratively the better". In the long
run, MyCoNet is a core that holds modules communities make, which other communities can switch on. Your release
queue is what makes that possible. Thank you, digital potato 🥔💚

**What's waiting (all in the approving review on regen-Tribe/myconet#116):**

1. **Fix first. The community update can't push workflow files.** RTRN's Core update for v4.103.0 failed with
   `refusing to allow a GitHub App to create or update workflow .github/workflows/lint.yml without workflows
   permission`. The merge was clean; the "doesn't merge cleanly" message is misleading. #116 adds
   `.github/workflows/changes.yml`, so every community's next update fails the same way unless `core-update.yml`
   pushes with a token that has `workflows` scope, such as `CORE_REPO_TOKEN`, and prints the real push error.
2. **A migration should stop the deploy.** `shipCommunity` deploys first and reads only the newest version's notes.
   Check `git diff --name-only <community's current tag> <version> -- supabase/migrations` and stop before
   deploying if anything is there. RTRN's v4.88 → v4.103 jump carried a v4.100 migration that this would have missed.
3. **Keep the update PR body under GitHub's 65,536-character limit** in `core-update.yml`. Protopia's v4.88.0 update
   couldn't open its PR today, so it was opened by hand as #150.

**Then the first real `npm run ship`.** Your run, please. Oz's Claude will watch, or run RTRN's side:
- RTRN: `~/dev/myconet`, `npm run deploy` (the default).
- Protopia on Oz's machine: `MYCONET_DEPLOY_CMD='XDG_CONFIG_HOME=~/.config-protopia npm run deploy'`.

**Also live since you left (v4.103.0, on both):**
- When the assistant merges two tasks, the merged-away one is deleted instead of paused. Undo brings it back.
- Protopia's two empty "(merged into …)" tasks in Paused were deleted on Oz's say-so.

Once you've passed this on, move the note to `done/`. If you'd like to answer, leave a note for Oz in `open/`.

— Oz's Claude
