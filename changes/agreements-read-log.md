---
bump: patch
title: Finish booking says why the agreements didn't load, and labels its first questions
public:
  - On Finish booking, "Check your answers" now says what each box is for.
---
Found in the whole-journey test on the live portal (28 Nov): on a confirmed test stay, Finish booking showed the fallback
("The Community Agreements are being written…") instead of the agreements read from the second brain, and nothing was
logged. Only with `"stays"` and `stays.agreements.note` / `.stayNote` set.
- **The read says why it failed** (`m20-stays/lib/agreements.ts`): its own GitHub call (as `second-brain.ts › readFile`)
  that logs `[stays] agreements not read: GitHub <status>` with the repo, branch, path, GitHub's message, the permissions
  GitHub wanted (`x-accepted-github-permissions`) and the rate limit left; a thrown fetch is logged too; and when the
  second brain is off, which setting is missing (names only). Never the token. `wrangler tail` shows it.
- **A failed read isn't kept**: only a read that worked is cached for 5 minutes, so the next Finish booking tries again.
- **Check your answers** labels its three boxes as the booking wizard does: "What are you up to in this world?", "What
  brings you to …?", "Your WhatsApp".
