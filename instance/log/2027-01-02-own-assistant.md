# 2027-01-02 — The portal's own assistant (20270528900000)
- The round button is gone. Ask in the top bar opens the assistant: floating, beside the page, full screen, or `/assistant`. How it works: `web/src/modules/assistant/README.md`.
- Order to go live: the migration, then the website (its route `/api/public/assistant/v1/messages`), then the portal. Before the first two the new window answers that it can't be reached.
- The key for Claude is the website's `ANTHROPIC_API_KEY`; the portal has none and needs none. Names only here.
- Conversations from before go on: what was said is kept, and the assistant starts again from that.
- Admins no longer find every question in Admin › Questions, only those the assistant noted as unanswered, and those of visitors.
