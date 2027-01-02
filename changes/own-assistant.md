---
bump: minor
title: An assistant that does the work, floating, beside the page, full screen or on its own page
public: Ask in the top bar opens an assistant that looks things up and does them for you, step by step, with what you may see and do.
---
The round button and its pop-up are gone. `Assistant` stands in the shell in one of four shapes, `/assistant` is its own page, and
`/api/assistant/turn` runs Claude with the central tools (`hub_call`) and the portal's buttons until the work is done. Needs migration
20270528900000 and, without an `ANTHROPIC_API_KEY` in the portal, the website's route `/api/public/assistant/v1/messages`.
Run that migration after the marketing and sales ones (up to 20270535900000), so the assistant knows those pages too.
