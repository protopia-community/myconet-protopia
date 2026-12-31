# Hosted WhatsApp Web-protocol (linked-device) API services: comparison as of November 2026

Scope: hosted services that attach to an ordinary WhatsApp / WhatsApp Business app number by scanning a QR code (the WhatsApp Web / multi-device protocol), and expose a REST API and webhooks. Use case: one coordinator, one WhatsApp Business app number used daily on his phone, low budget. Goal: incoming and outgoing messages, and ideally Business LABEL changes, go to a Google Sheet (later a Next.js + Supabase app on Cloudflare Workers).

Research date: 22 Nov 2026. Method notes:
- Fetched directly: Whapi.Cloud (pricing, labels webhook doc, Oct-25 update, ban page, Terms), Green API (webhook types, tariffs doc, homepage), Wassenger (pricing, comparison help page, coexistence page), WaAPI pricing, 2Chat developers page, the WhatsApp FAQ on linked devices, WABetaInfo, Green API article, TimelinesAI help article.
- **Could not fetch:** `timelines.ai`, `docs.timelines.ai`, `periskope.app`, `docs.periskope.app` and `periskope.featurebase.app` were blocked by the fetch tool ("Unable to verify if domain ... is safe to fetch"). `maytapi.com/pricing` and `ultramsg.com/pricing` returned 404. Facts for TimelinesAI, Periskope, UltraMsg and Maytapi come from **search-engine summaries of those pages** and are marked "(search summary)". Treat them as lower-confidence and re-check on the live pages.

---

## 1. How does each service connect, does the phone keep working, and does it use a linked-device slot?

### Takeaway
All services in scope connect by scanning a QR code from the phone's "Linked devices" menu, so each one takes **one of WhatsApp's 4 linked-device slots** and the phone app keeps working alongside it. Wassenger is the odd one out in Nov 2026: it now markets itself as built on the official API and also offers an official "Coexistence" mode (Business app + Cloud API on the same number), with QR linking kept as a secondary, "higher risk" option.

### Cited Findings
- WhatsApp allows linking "up to four devices at a time" to one account; linked devices connect to WhatsApp independently; the primary phone is needed to register the account and to link new devices; linked devices are automatically logged out after **30 days of inactivity** — [WhatsApp Help Center (FAQ 378279804439436)](https://faq.whatsapp.com/378279804439436)
- **2Chat** connects existing numbers "via Linked Devices and scanning a QR code"; it can show the QR inside your own app and act as "just as an invisible intermediary" — [2Chat developers](https://2chat.co/developers)
- **Wassenger** help: WhatsApp lets you connect several WhatsApp Web / Desktop linked devices, and "one of these device sessions should be connected to Wassenger" (search summary) — [Wassenger help, number disconnected](https://app.wassenger.com/help/number-disconnected)
- **Wassenger** comparison page, "WhatsApp QR" column: "Phone must stay online"; reconnection: "Manual QR scan if disconnected"; "Limited to one active session at a time (excluding official apps)". Cloud API column: "No phone required", "Number cannot be used simultaneously on WhatsApp App" — [Wassenger help, comparison](https://app.wassenger.com/help/comparison)
- **Wassenger Coexistence** (official route): "Both can run at the same time" (Business app and Wassenger); "Messages sync automatically between platforms"; "Messages sent from your WhatsApp Business App are free and also appear in the platform's conversation history"; requires WhatsApp Business app 2.24.17 or later; "To keep using Wassenger, keep the app installed and active on your phone" — [Wassenger coexistence](https://wassenger.com/whatsapp-coexistance)
- **Wassenger** migration to the official API is one-way for QR: after migrating to WABA "you cannot use the QR connection method in Wassenger for the migrated number" (search summary) — [Wassenger help, migration](https://wassenger.com/help/migration)
- **TimelinesAI** connects by QR: "The QR code is generated only when you explicitly request to connect or reconnect your WhatsApp number"; WhatsApp may show "This may be a scam" or "Suspicious device" warnings when scanning, which TimelinesAI says "does **not** indicate that your account is at risk" — [TimelinesAI help, WhatsApp safety warning](https://help.timelines.ai/en/articles/12952308-whatsapp-safety-warning)
- **Whapi.Cloud** describes itself as an API on a "dedicated instance" per channel (Terms §13) — [Whapi.Cloud Terms](https://whapi.cloud/terms). Its pricing page lists a periodic-activity requirement for the free sandbox — [Whapi.Cloud pricing](https://whapi.cloud/price)
- **Green API** reports a webhook type "deviceInfo" and "stateInstanceChanged"/"statusInstanceChanged" for session state — [Green API webhook types](https://green-api.com/en/docs/api/receiving/notifications-format/type-webhook/)

### Inferences
- For every QR-based service (Whapi, Green API, Wassenger-QR, TimelinesAI, Periskope, Maytapi, UltraMsg, WaAPI, 2Chat), the coordinator keeps using the Business app normally; the service is one more "linked device". With WhatsApp Desktop/Web on a laptop, he'd still have 2 free slots.
- Wassenger's "Phone must stay online" claim conflicts with WhatsApp's own multi-device model (linked devices work independently; only 30 days inactivity logs them out). Likely a cautious or outdated vendor statement. Safe assumption: open the phone app regularly.
- **Coexistence (official Cloud API + Business app on the same number)** meets "phone keeps working" without the unofficial-client risk. It's worth comparing against these QR services, because Wassenger and other BSPs now sell it. It is covered by other researchers' scope (official API).

### Gaps
- Could not confirm from primary pages whether TimelinesAI, Periskope, Maytapi or UltraMsg need the phone online. WhatsApp's FAQ says no, apart from the 30-day inactivity logout.
- No vendor states explicitly "we occupy one of your 4 slots". That follows from the linked-device mechanism, not from their docs.

---

## 2. How does each describe itself regarding Meta/WhatsApp (official, partner or unofficial), and does it warn about bans?

### Takeaway
Only Whapi.Cloud and WaAPI state plainly, in their own legal text, that they are unofficial and not affiliated with Meta. Green API, 2Chat, TimelinesAI and Periskope mostly avoid the word. Wassenger now brands itself "Official Meta WhatsApp Business Partner", which is true of its Cloud API and Coexistence product, not of its QR mode. Its own comparison page flags ban risk for QR. All vendors that address bans say they can't prevent or reverse them.

### Cited Findings
- **Whapi.Cloud** Terms §8.1: an "independently developed, unofficial tool"; "We are not endorsed by, supported by, or associated with WhatsApp™, Meta™, or any of their affiliates or subsidiaries." §8.2: "Provider is not responsible for any enforcement actions, account restrictions, or bans." §8.5: "Whapi.Cloud is not responsible for such blocking or banning." — [Whapi.Cloud Terms](https://whapi.cloud/terms)
- **Whapi.Cloud** ban page: "There are no guarantees that your number won't be suspended"; "The number's blocking and unblocking occur automatically; we can't influence WhatsApp's internal procedures"; advice: "don't send more than 2 messages per minute, more than 6 hours a day, more than 3 days in a row" — [Whapi.Cloud support, how to not get banned](https://support.whapi.cloud/help-desk/blocking/how-to-not-get-banned)
- **Whapi.Cloud** marketing (contrast): "Skip Meta approvals, skip message fees, skip complexity." — [Whapi.Cloud pricing](https://whapi.cloud/price)
- **WaAPI** footer: "is not affiliated with, endorsed by or sponsored by WhatsApp LLC or Meta Platforms, Inc."; FAQ: "We recommend a minimum of 15 seconds between messages to avoid account bans"; default send protection "20 new conversations an hour and 60 a day per number" — [WaAPI pricing](https://waapi.app/pricing)
- **Wassenger** pricing page: "Official Meta WhatsApp Business Partner", "Verified · Certified API access", "All built on the official WhatsApp Business API" — [Wassenger pricing](https://wassenger.com/pricing). But its comparison page, QR column, says "Higher risk of temporary blocks if limits exceeded"; Cloud API column says "No number ban risk" — [Wassenger comparison](https://app.wassenger.com/help/comparison). A Wassenger FAQ warns that sending marketing or unsolicited messages puts "your WhatsApp number in a high risk of getting banned" (search summary) — [Wassenger help FAQ](https://app.wassenger.com/help/category/faq)
- **Green API** homepage: no official/unofficial statement found; ban FAQ advises "Warm up the number, add keywords, contact by name" and "Send messages only to customers who have added you to contacts" — [Green API homepage](https://green-api.com/en)
- **2Chat**: no official/unofficial statement; says QR numbers have "no Meta approval process", contrasted with "Official Cloud API numbers"; API built "respecting WhatsApp's limits and best practices" — [2Chat developers](https://2chat.co/developers)
- **TimelinesAI**: help article says warnings "do not indicate that TimelinesAI is unsafe"; no official/partner claim found on that page — [TimelinesAI safety warning](https://help.timelines.ai/en/articles/12952308-whatsapp-safety-warning). Its best-practice and ban articles say adding a linked device can itself be a ban trigger (account flagged "suspicious"), and advise rescanning from a different Wi-Fi and ramping activity up gradually (search summary) — [TimelinesAI mass-messaging best practices](https://help.timelines.ai/en/article/whatsapp-mass-messaging-best-practices-185u61o/); [TimelinesAI: what to do if banned](https://help.timelines.ai/en/articles/12353539-whatsapp-bans-what-to-do-if-my-number-was-banned)
- **Periskope** docs (best practices) say account status remains under WhatsApp's control; list bulk and sudden high-volume activity as triggers; say Periskope checks that a recipient exists on WhatsApp before messaging a new number (search summary; page not fetchable) — [Periskope best practices](https://docs.periskope.app/get-started/best-practices)
- **WhatsApp itself** is testing a warning on the Linked devices screen for accounts linked through an "unofficial WhatsApp Web client", asking users to "switch to the official WhatsApp Web"; found in Android beta 2.26.35.1; "WhatsApp is already detecting unofficial Web clients in the background"; no release date — [WABetaInfo, 1 Sep 2026](https://wabetainfo.com/whatsapp-is-testing-a-safety-warning-for-unofficial-web-clients/); also reported by [Green API article, 3 Sep 2026](https://green-api.com/articles/en/whatsapp-says-no-more-unofficial-clients/)

### Inferences
- Every QR-based service here is, technically, an unofficial WhatsApp Web client. The WABetaInfo report means WhatsApp can already tell them apart from the real WhatsApp Web, and may soon show the coordinator a nag on his own phone. This is the single biggest **forward-looking risk** for this whole category (Nov 2026).
- Wassenger's "official partner" branding must not be read as covering its QR mode.
- For a low-volume, mostly inbound community use (no bulk sending), vendor guidance and anecdotes point to lower ban risk, but no vendor guarantees anything.

### Gaps
- Exact Terms wording for Green API, 2Chat, TimelinesAI, Periskope, Maytapi and UltraMsg on official status and ban liability was not retrieved.
- Whether WhatsApp's warning has shipped to stable releases by late Nov 2026: not confirmed.

---

## 3. Labels: can it read WhatsApp Business labels, does it send a webhook when a label is added or removed on a chat, and does it see messages the owner sends from the phone?

### Takeaway
**Whapi.Cloud is the only service confirmed to expose native WhatsApp Business labels with webhooks for label assignment changes** (`chats.patch` with `changes: ["labels"]`, plus `labels.post` / `labels.delete`, since Oct 2025). Green API has no label webhook. TimelinesAI and Periskope have their *own* labels (Periskope says explicitly they don't sync with Business-app labels). Wassenger exposes a `labels` array on chats but no confirmed label-change event. Outgoing "sent from phone" events are confirmed for Green API (`outgoingMessageReceived`), Whapi ("Sent message") and Wassenger (`message:out:new`, plan-restricted).

### Cited Findings
- **Whapi.Cloud** label webhooks: label created `labels.post`; label deleted `labels.delete` (payload `labels_removed`); label assigned to or removed from a chat: `chats.patch` with `chats_updates[].before_update/after_update` and `changes: ["labels"]` (removal shows `after_update.labels: []`). Caveat: "Currently, if you change a label, the system will trigger the same event as if a new label had been created." The page does not say whether changes made in the phone app trigger it — [Whapi labels webhook doc](https://support.whapi.cloud/help-desk/receiving/webhooks/incoming-webhooks-format/other/labels)
- **Whapi.Cloud** Oct-2025 update added `GET /labels` ("Get a list of labels (20 in total)"), `GET /labels/{labelID}` (associations), `POST/DELETE /labels/{labelID}/{itemID}` (attach or detach to a chat or message); new webhooks `labels.post`, `labels.delete`; `messages.patch` and `chats.patch` now fire on label changes — [Whapi update Oct-25](https://support.whapi.cloud/help-desk/updates/update-oct.-25)
- **Whapi.Cloud** webhook categories include "Incoming message", "Sent message", "Chats", "Groups", "Contacts", "Account and device status", "Calls", "Labels" — [Whapi webhook format](https://support.whapi.cloud/help-desk/receiving/webhooks/incoming-webhooks-format)
- **Green API** `typeWebhook` values: incomingMessageReceived, outgoingMessageReceived ("notification about a message sent from phone"), outgoingAPIMessageReceived, outgoingMessageStatus, stateInstanceChanged, statusInstanceChanged, deviceInfo, incomingCall, outgoingCall, incomingBlock, quotaExceeded, IncomingMessageStatus. **None are label-related** — [Green API webhook types](https://green-api.com/en/docs/api/receiving/notifications-format/type-webhook/)
- **Wassenger** events (from its blog, search summary): `message:in:new`, `message:out:new` ("On every outbound message delivered from the connected WhatsApp number ... (only for Platform plans)"), `message:out:ack`, `message:out:failed`, `message:update`, `message:reaction`, `contact:update`, `chat:update` ("when a chat status is assigned, unassigned, resolved, or unresolved"). Sample chat payloads include a `labels` array; **no dedicated label-change event found** — [Wassenger blog, webhooks](https://wassenger.com/blog/how-to-use-webhooks-for-whatsapp-messages). Labels are listed as a feature on all plans — [Wassenger pricing](https://wassenger.com/pricing). An n8n community node has a "Chats: Update Chat Labels" action — [n8n-nodes-wassenger listing](https://frontend-f26.pages.dev/package/n8n-nodes-wassenger/wassenger/Chats:Update%20Chat%20Labels)
- **TimelinesAI** API: `GET/PUT/POST /chats/{id}/labels`; unknown label names "are created automatically" in the workspace; webhook events include `chat:assigned`, `chat:unassigned`, `message:received:new`; **no label webhook found** (search summary) — [TimelinesAI API: replace chat labels](https://timelines.ai/docs/public-api-reference/replaces-labels-for-the-chat); [TimelinesAI webhook reference](https://timelines.ai/docs/webhook-reference/overview)
- **Periskope**: a public feature request says Periskope's labels are separate from WhatsApp Business app labels and are not synchronized; it proposes importing and two-way syncing the first 20; status "In Review" (search summary) — [Periskope feature request](https://periskope.featurebase.app/p/native-whatsapp-business-labels-import-and-bi-directional-sync). API has `PATCH /v1/chats/labels` for Periskope's own labels (search summary) — [Periskope API: update chat labels](https://docs.periskope.app/api-reference/chat/update-chat-labels.md)
- **WaAPI** pricing page: labels and webhook events not mentioned — [WaAPI pricing](https://waapi.app/pricing)
- **2Chat**: can "Subscribe to WhatsApp Web, WhatsApp Business API, SMS and call events"; no detail on outgoing-from-phone or labels — [2Chat developers](https://2chat.co/developers)
- Other providers in the wider ecosystem document label webhooks too, e.g. Wawp's `label.upsert` (a WAHA-based service, not researched further) — [Wawp docs, label.upsert](https://api.wawp.net/en/docs/label.upsert)
- Meta's official webhooks (for comparison) have no label-change events; `smb_app_state_sync` covers contacts for Business app (coexistence) users (search summary) — [Meta smb_app_state_sync](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/smb_app_state_sync)

### Inferences
- If label changes made by the coordinator on his phone must flow automatically to the Sheet, **Whapi.Cloud is the only vendor whose docs make this plausible**. It must be tested: the docs don't confirm that changes made in the phone app fire `chats.patch`. Since the multi-device protocol syncs label state to linked devices, it very likely works, but treat this as unverified.
- Labels are a WhatsApp **Business** app feature. Whapi's "20 in total" matches the Business app's label limit.
- For the others, a fallback is polling labels via API (where one exists) on each message event. Green API offers no label API in the webhook list; label endpoints there were not confirmed.

### Gaps
- Not confirmed for any vendor that a label added *on the phone* triggers the webhook; needs a live test.
- Maytapi and UltraMsg label support: not found. UltraMsg webhook event names (e.g. a message-create event covering phone-sent messages) not confirmed from primary docs; Integrately lists a "Message is created in Ultramsg" trigger — [Integrately UltraMsg](https://integrately.com/integrations/ultramsg/webhook-api)
- Periskope and TimelinesAI outgoing-from-phone events: not confirmed from primary docs.

---

## 4. Pricing per number per month (Nov 2026) and free tier limits

### Takeaway
Cheapest per-number options: **WaAPI $10/mo**, **2Chat ~10–15/mo** (inconsistent on its own page), **Green API Business ($12/mo** on homepage). **Whapi.Cloud $29/mo** with a usable but tight free sandbox (5 chats/month). UltraMsg ~$39 (third-party listings). Wassenger starts at $39.90 (CRM-style, with agents). TimelinesAI ~$25–$60 per seat (a number needs a seat). Periskope: first phone free, then ~$25 per extra phone plus user seats (older "August" page). Maytapi: no price found.

### Cited Findings
- **Whapi.Cloud**: Developer Sandbox free ("Free for Development"): 5 active conversations/month, 150 messages/day, 30 number checks/day, 1,000 API requests/month, "requires periodic activity". Developer Premium **$29/month** (shown as 33% off $40); "Discounts for multiple numbers" without figures; a "5-day trial" badge — [Whapi.Cloud pricing](https://whapi.cloud/price)
- **Green API**: Developer plan free: 1 instance, "interaction and notifications limited to 3 chats (contacts or groups)", monthly method limits (e.g. checkWhatsapp 100); Business plan paid per instance, no instance cap — [Green API tariffs doc](http://green-api.com/en/docs/about-tariffs/). Homepage shows Business "**$12 per month**" and Developer "$0 per month" with a "+3 months free" promotion — [Green API homepage](https://green-api.com/en)
- **Wassenger** (each plan includes 1 number): Professional **$39.90/mo** ($33.25 annual), 3 agents; Business $69.90 ($58.25), 6 agents; Enterprise $99.90 ($83.25), 9 agents; 7-day free trial, no card; Meta message fees billed separately (for the API route) — [Wassenger pricing](https://wassenger.com/pricing)
- **WaAPI**: "USD10,00 per instance / month" (1 instance = 1 number); first instance free for first month with code `FREEINSTANCE` — [WaAPI pricing](https://waapi.app/pricing)
- **2Chat**: "paying 10/connection (or 0.33 per day)" in one section and "Our standard pricing is 15 per connected number when choosing the Pro plan" in the FAQ; currency not stated — [2Chat developers](https://2chat.co/developers)
- **TimelinesAI** (search summary): priced per seat, each connected number takes one seat, no platform fee; official page's example Starter **$35/month per seat**; Capterra/GetApp list $25 (CRM Integration) / $40 (Shared Inbox) / $60 (Mass Messaging & Automation) per user per month (may be outdated); free trial — [TimelinesAI pricing](https://timelines.ai/pricing); [Capterra TimelinesAI pricing](https://www.capterra.com/p/211597/TimelinesAI/pricing/)
- **Periskope** (search summary of a page titled "pricing-august"): users and phones billed separately; first connected phone free; extra phones **$25/month** (one tier $35); may be outdated — [Periskope pricing-august](https://periskope.app/pricing-august)
- **UltraMsg** (third-party only): $39/month starting price, "no cost per message"; free trial status conflicting (SourceForge/Slashdot "Yes", Capterra "not available") — [SourceForge UltraMsg](https://www.sourceforge.net/software/product/Ultramsg); [Capterra UltraMsg](https://www.capterra.com/p/240633/Ultramsg/)
- **Maytapi**: G2 says Maytapi "has not provided pricing information"; vendor pricing page returned 404 — [G2 Maytapi pricing](https://www.g2.com/products/maytapi/pricing)

### Inferences
- For one number at low volume, the realistic budget is $10–$30/month. Whapi's free sandbox (5 chats/month) is enough to **test** label webhooks, not to run production. Green API's free plan (3 chats) is similar.
- Green API's $12 homepage figure vs. "per instance" billing in docs: treat $12 as per instance per month, but confirm in the console (currency and region pricing may vary).

### Gaps
- Primary-source prices for TimelinesAI, Periskope, UltraMsg and Maytapi not retrieved (blocked or 404). Annual prices for Whapi not shown.

---

## 5. Native Google Sheets / Zapier / Make / n8n integrations

### Takeaway
Wassenger (Zapier, Make, n8n on all plans) and TimelinesAI (Zapier templates for Sheets) have the strongest no-code paths. Green API has an official Google Sheets add-on (mainly for **sending**) plus a Make connector (incoming trigger). Whapi has a Make app and a guide for n8n (HTTP nodes, plus a custom module for self-hosted). 2Chat has Zapier→Sheets templates. For "log both directions + labels to a Sheet", a small webhook receiver (e.g. a Cloudflare Worker or Apps Script web app) is more reliable than any off-the-shelf integration.

### Cited Findings
- **Wassenger**: "Zapier, Make.com, and n8n" connectors included on all plans; Google Sheets not mentioned — [Wassenger pricing](https://wassenger.com/pricing)
- **Green API**: official Google Sheets add-on for sending to recipients in a sheet (statuses written back); Make "GREEN-API + Google Sheets" connector with a trigger on the incomingMessage webhook; Integrately listing "In Review" — [Green API Google Sheets docs](https://green-api.com/en/docs/integration/google-sheets/); [Make: Green API + Google Sheets](https://www.make.com/en/integrations/green-api/google-sheets); [Integrately](https://integrately.com/integrations/google-sheets/green-api)
- **Whapi.Cloud**: Make app listing; n8n Cloud guide uses HTTP requests, with a dedicated custom module for self-hosted n8n; no confirmed Zapier app; Integrately offers Sheets↔Whapi (third party) — [Make: Whapi.Cloud](https://www.make.com/en/integrations/whapi-cloud); [Whapi n8n guide on dev.to](https://dev.to/whapicloud/building-whatsapp-automation-with-n8n-cloud-complete-integration-guide-52fb); [Integrately: Sheets + Whapi](https://integrately.com/integrations/google-sheets/whapi); [Whapi integrations help](https://support.whapi.cloud/help-desk/integrations)
- **TimelinesAI**: Zapier templates "Add newly received messages in TimelinesAI to Google Sheets rows" and "Create new Google Sheets rows for new sent messages" — [Zapier: TimelinesAI received → Sheets](https://zapier.com/de/apps/google-sheets/integrations/timelinesai/1525990/add-newly-received-messages-in-timelinesai-to-google-sheets-rows); [Zapier: TimelinesAI sent → Sheets](https://zapier.com/fr/apps/google-sheets/integrations/timelinesai/1719496/create-new-google-sheets-rows-for-new-sent-messages-in-timelinesai)
- **2Chat**: Zapier template "Log new 2Chat whatsapp calls as rows in Google Sheets" — [Zapier: 2Chat → Sheets](https://zapier.com/apps/2chat/integrations/google-sheets/255628641/log-new-2chat-whatsapp-calls-as-rows-in-google-sheets)
- **UltraMsg**: Integrately trigger "Message is created in Ultramsg" — [Integrately UltraMsg](https://integrately.com/integrations/ultramsg/webhook-api)

### Inferences
- For the later Next.js + Supabase on Cloudflare Workers app, all these vendors just POST JSON webhooks, so a single Worker endpoint can write to Supabase and to Sheets (via the Sheets API) without Zapier/Make fees.

### Gaps
- Periskope and Maytapi native integrations not confirmed. Whether any off-the-shelf connector passes Whapi's label events (`chats.patch`) through: not confirmed.

---

## 6. Data handling and privacy (storage, retention, GDPR/DPA, company location, who sees content)

### Takeaway
Whapi.Cloud has the clearest written data terms (no persistent message storage, metadata kept 24 h, Romanian law). Green API is a Kazakhstan LLC that says in a Nov-2026 policy that it relays and does not store message text. TimelinesAI and Periskope are inbox/CRM products that **must** store message history to work. Wassenger's public privacy page covers website visitors only. No vendor DPA was retrieved.

### Cited Findings
- **Whapi.Cloud** Terms §13: "Provider does not persistently store your message content"; data "processed in transit and may be temporarily cached" on the dedicated instance; operational metadata "retained for a maximum of 24 hours"; no backups. Governing law Romania, "exclusive jurisdiction of the competent courts of Romania"; no legal entity name or address in the Terms — [Whapi.Cloud Terms](https://whapi.cloud/terms). Privacy policy: personal data kept "until the purpose for which it was collected no longer applies" (search summary) — [Whapi.Cloud privacy](https://whapi.cloud/privacy)
- **Green API**: footer "«Green-API» LLC", "Astana, Kabanbai Batyr Avenue, building 47/2" (Kazakhstan) — [Green API homepage](https://green-api.com/en). Google Sheets add-on policy (updated 3 Nov 2026): GREEN-API acts as a relay, "We do not store message text"; deletion of logs or media on request via support@green-api.com (search summary) — [Green API Sheets privacy](https://green-api.com/en/docs/integration/google-sheets/privacy/). Russian processing policy (updated 13 Nov 2026): acts as processor for the client; automated processing (search summary) — [Green API privacy (RU)](https://green-api.com/ru/privacy-policy)
- **TimelinesAI**: "TimelinesAI operates secure cloud servers that may be hosted in regions such as the United States or Europe" — [TimelinesAI safety warning](https://help.timelines.ai/en/articles/12952308-whatsapp-safety-warning)
- **Wassenger**: privacy page covers website data ("across our website, https://wassenger.com"); no message-storage, hosting or DPA details found; trial expiry: "no data is deleted" and chats remain readable — [Wassenger privacy](https://wassenger.com/privacy); [Wassenger pricing](https://wassenger.com/pricing)
- **General linked-device risk**: linking a device via QR sends an end-to-end encrypted copy of recent message history to that device, i.e. the vendor's server becomes a full participant that decrypts messages — [MITRE ATT&CK T1676 Linked Devices](https://attack.mitre.org/techniques/T1676)

### Inferences
- With any QR service, end-to-end encryption ends at the vendor's server: the vendor's systems (and anyone with access) can technically read all chats of the number, including private ones unrelated to the community, plus recent history synced at link time. For a GDPR-bound community this needs a DPA and an honest notice to contacts.
- Whapi's "no persistent storage" model is better for privacy but means the Sheet/Supabase becomes the only record; webhook delivery failures = lost data (no backups).

### Gaps
- No DPA, sub-processor list or server location found for Whapi, Wassenger, Periskope, Maytapi, UltraMsg, WaAPI or 2Chat. Company locations not confirmed from primary sources for Wassenger, TimelinesAI, Periskope, Maytapi, UltraMsg, WaAPI, 2Chat.

---

## 7. Reliability: session disconnects, re-scan frequency, does the phone need to be online?

### Takeaway
WhatsApp's own rule is that linked devices work without the phone but are logged out after 30 days of inactivity. Vendors still recommend keeping the phone active. QR sessions can drop and need a manual re-scan (Wassenger says so explicitly). The coming "unofficial client" warning adds a new risk of forced unlinking or user confusion.

### Cited Findings
- Linked devices log out after 30 days of inactivity; primary device needed to link new devices — [WhatsApp FAQ](https://faq.whatsapp.com/378279804439436)
- Wassenger QR: "Phone must stay online"; "Manual QR scan if disconnected"; Cloud API: "Automatic, no intervention needed" — [Wassenger comparison](https://app.wassenger.com/help/comparison)
- Whapi sandbox "Requires periodic activity" — [Whapi.Cloud pricing](https://whapi.cloud/price)
- Green API exposes `stateInstanceChanged` / `statusInstanceChanged` webhooks, so a disconnect can trigger an alert — [Green API webhook types](https://green-api.com/en/docs/api/receiving/notifications-format/type-webhook/)
- TimelinesAI: suspicious-device warnings appear "when a new device connects from a different location" — [TimelinesAI safety warning](https://help.timelines.ai/en/articles/12952308-whatsapp-safety-warning)
- WhatsApp is "already detecting unofficial Web clients in the background" — [WABetaInfo](https://wabetainfo.com/whatsapp-is-testing-a-safety-warning-for-unofficial-web-clients/)

### Inferences
- Plan for a "session disconnected" alert (via the state webhook) to the coordinator plus a simple re-scan procedure. Expect occasional re-scans; no vendor publishes a frequency.

### Gaps
- No vendor-published uptime or re-scan frequency figures found. Independent measurements not found.

---

## 8. Reviews and reports of number bans tied to these services (anecdotal)

### Takeaway
Little hard evidence ties bans to a specific vendor. Most claims come from vendors selling the official API (biased) or from vendors' own help pages. Practitioner opinion: low-volume inbound use is rarely banned, but it does break WhatsApp's Terms "on paper". **All items below are anecdotal or vendor-interested.**

### Cited Findings
- Zapier community thread "How do I unblock my number after using Whapi Cloud for WhatsApp and is it official" (a user whose number was blocked); a moderator replied Whapi is not an official WhatsApp application (search summary; anecdotal) — [Zapier community](https://community.zapier.com/how-do-i-3/how-do-i-unblock-my-number-after-using-whapi-cloud-for-whatsapp-and-is-it-official-31052)
- Whapi's own blog claims a countdown timer indicates a soft ban (24–72 h) and permanent-ban appeals succeed under 20% (vendor claim, unverified) — [Whapi blog: how to avoid WhatsApp ban 2026](https://whapi.cloud/blog/how-to-avoid-whatsapp-ban-2026)
- A developer comment: the unofficial Web protocol "does violate their TOS on paper", but for inbound, customer-initiated traffic "ban risk is genuinely low across the deployments I've seen" (anecdotal) — [dev.to comment](https://dev.to/mrdiin/comment/37b1h)
- A GitHub community list of "blacklisted providers" lists Whapi.Cloud tagged as still working (unofficial, unverified) — [GitHub whatsapp-blacklisted-providers](https://www.github.com/yredsmih/whatsapp-blacklisted-providers)
- Z-API (another QR vendor) says in its own tests simply connecting a new number could trigger a ban and blocks happened after ~10 messages to different recipients (vendor, general, not about these services) — [Z-API blocked number tips](https://developer.z-api.io/en/tips/blockednumbernew)
- Competitors pushing the official API (Spoki, Asksuite, Chatfuel) call QR tools high-risk; commercially biased — [Spoki vs Wassenger](https://spoki.com/en/spoki-alternatives/spoki-vs-wassenger-why-official-whatsapp-api-is-crucial); [Asksuite](https://asksuite.com/blog/unofficial-whatsapp-api-hotels-risks/); [Chatfuel](https://chatfuel.com/blog/self-hosted-whatsapp-api-warning)
- TimelinesAI's own help: linking a device can itself be a ban trigger (search summary) — [TimelinesAI best practices](https://help.timelines.ai/en/article/whatsapp-mass-messaging-best-practices-185u61o/)

### Inferences
- For one coordinator sending normal one-to-one replies, the main risks are (a) WhatsApp's new unofficial-client detection and (b) the number being new or previously flagged. Bulk messaging through these APIs is where bans cluster.

### Gaps
- No Trustpilot or Reddit threads were retrieved (search returned none). No data-backed ban rates exist for any vendor.

---

### Summary table (for the report writer; details and sources above)

| Service | Connect | Self-description | Native BA labels + label webhook | Phone-sent msgs event | Price/number/mo (Nov 2026) | Free tier |
|---|---|---|---|---|---|---|
| Whapi.Cloud | QR, linked device | "independently developed, unofficial tool" (Terms) | **Yes**: `chats.patch` (changes: labels), `labels.post/delete`; phone-originated not confirmed | Yes ("Sent message") | $29 | Sandbox: 5 chats/mo, 150 msg/day |
| Green API | QR, linked device | No statement found; LLC in Astana, KZ | No label webhooks | Yes `outgoingMessageReceived` | $12 (homepage) | 3 chats, 1 instance |
| Wassenger | QR **or** official Cloud API / Coexistence | "Official Meta WhatsApp Business Partner" (true for API mode); QR flagged "higher risk" | `labels` on chats; no label event found | `message:out:new` (Platform plans) | $39.90+ (incl. 3 agents) | 7-day trial |
| TimelinesAI | QR | No claim found; warnings "routine" | Own labels via API; no label webhook found | Zapier "new sent messages" | ~$25–60/seat (1 number = 1 seat) (search summary) | Trial |
| Periskope | QR (assumed; docs not fetchable) | Account status "under WhatsApp's control" | Own labels; **not synced** with BA labels (feature request) | Not confirmed | 1st phone free, +$25/phone + seats (older page) | Not confirmed |
| WaAPI | QR | "not affiliated with ... WhatsApp LLC or Meta" | Not mentioned | Not confirmed | $10 | 1st month free (code) |
| 2Chat | QR, linked device | "no Meta approval process"; no unofficial statement | Not mentioned | Not confirmed | 10–15 (currency not stated) | Not confirmed |
| UltraMsg | QR | Not retrieved | Not found | Probably (Integrately "message created" trigger) | ~$39 (third party) | Conflicting |
| Maytapi | QR | Not retrieved | Not found | Not confirmed | Not found | Not found |
