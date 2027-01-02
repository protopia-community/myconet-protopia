---
bump: minor
title: The portal knows when a post has gone out
public:
  - When a scheduled post is published, the posting plan and the marketing assets show it within moments, with a link to the post.
  - The portal also looks every hour by itself, so a post shows as out even when nobody has the page open.
---
Roux (2 Jan 2027). `api/marketing/postiz/webhook` (called by Postiz), `api/marketing/postiz/run` (hourly, `worker.ts`), `marketing/postiz-server.ts › heard`. Postiz's notices aren't signed, so they are only a reason to ask Postiz.
No migration.
