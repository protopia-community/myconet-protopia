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
`GET /api/admin/whatsapp?since=` for new or changed messages every 5 seconds while the tab is visible. Laid out like a
chat app: conversations (one per phone number, newest first, with a count of new messages) on the left, the chosen
conversation as bubbles on the right. Emoji reactions show on the message they react to; voice notes, photos, videos,
stickers and files play or show through `GET /api/admin/whatsapp/media/<id>`, which fetches them through the community's
website (`GET /api/public/whatsapp/media/<id>` on the Lovable app that holds the WhatsApp connection) and keeps a copy in the private Storage bucket `whatsapp-media` when it exists
(WhatsApp deletes media after about 30 days).

A right-hand column: the conversation's 24-hour window (open with the time left, or closed), automatic replies, and
WhatsApp's rules for sending in plain words. Under the chat, a reply box: free text while the window is open, an
approved template (from the website's template list, with its values) otherwise; `POST /api/admin/whatsapp/send` checks
the window again and sends through the website's `POST /api/public/whatsapp/send` (Lovable's WhatsApp connection, so no
Meta token; settings `WHATSAPP_SITE_URL` and `WHATSAPP_PORTAL_SECRET`), with a reference per message so a retry never
sends twice. The website writes the message to `whatsapp_messages` (source 'portal').
Automatic replies: rules (first message / any message / keywords / outside opening hours → a text or a template,
after a delay, at most once per N hours per number, in order), each off until an admin turns it on, with a Test that
sends nothing. A trigger on `whatsapp_messages` queues each inbound message and asks
`POST /api/whatsapp/rules/run` (key `WHATSAPP_RULES_KEY`), and pg_cron asks again every minute while a reply waits;
tables and functions in `instance/migrations/20270125900000_protopia_whatsapp_rules.sql`.
Test mode (on by default): while it's on, automations only answer the test numbers an admin lists (with labels; "Add
this conversation" adds the open chat's number); everyone else is skipped before any handler runs and shows as
"skipped: test mode" in the log. Turning it off asks first. Other modules check it with `automationAllowed(db, phone)`
(`web/src/modules/whatsapp/test-mode.ts`, re-exported from `runner.ts`). Stored in `whatsapp_auto_settings`
(`instance/migrations/20270126900000_protopia_whatsapp_test_mode.sql`, not applied yet); until it exists, automations
send nothing.
