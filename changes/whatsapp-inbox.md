---
bump: minor
title: Admin › WhatsApp, incoming messages as they arrive
public: Admins of a community with a WhatsApp Business number see every message it receives in Admin › WhatsApp, a few seconds after it arrives.
---
Roux (Protopia, 11 Dec): "a new page which just shows all the WhatsApp messages as they come in". A new optional
module, `"whatsapp"` in `instance/config.jsonc` › modules (off by default): an Admin › WhatsApp menu item and the page
`/admin/whatsapp` (`web/src/app/admin/whatsapp/page.tsx`, `web/src/modules/whatsapp/`), admins only. It reads
`public.whatsapp_messages`, which the community's own WhatsApp webhook fills (Protopia: the main website); the table
isn't in core's migrations, so the module is only for a community that has it. The page reads on the server with the
service role after checking the person is an admin (the table isn't exposed to the Data API), and asks
`GET /api/admin/whatsapp?since=` for new or changed messages every 5 seconds while the tab is visible. Incoming, Sent
and All, a search, and New on messages that arrived while the page was open. No migration.
