# Self-hosted, open-source "linked device" WhatsApp gateways (WAHA, Evolution API, Baileys, whatsapp-web.js, whatsmeow servers) — state as of 22 Nov 2026

Research date: 2026-11-22. Repo metadata (stars, licence, last push, releases) was read live from the GitHub API (`gh api repos/...`) on that date; file contents quoted below were read from each repo's default branch the same day. Some websites (securityweek, thehackernews, koi.ai) blocked or redirected automated fetches; where that happened the claim is marked as coming from search-result summaries only.

Quick reference table (all verified on 2026-11-22 unless marked):

| Project | Type | Licence | Last release (date) | Built-in webhooks | Label-change events | fromMe / own-phone messages | Docker | Dashboard |
|---|---|---|---|---|---|---|---|---|
| WAHA (devlikeapro/waha) | HTTP server, 4 engines (WEBJS, WPP = Chromium; NOWEB = Node socket/Baileys-style; GOWS = Go/whatsmeow) | Apache-2.0 | 2026.10.1 (28 Oct 2026) | Yes | `label.chat.added`, `label.chat.deleted`, `label.upsert`, `label.deleted` on NOWEB and GOWS; chat add/remove only on WPP; none on WEBJS | `message.any` ("including your own") | `devlikeapro/waha` | Yes, `/dashboard` |
| Evolution API (evolution-foundation/evolution-api, formerly EvolutionAPI/evolution-api) | HTTP server on Baileys (+ official Cloud API channel) | Apache-2.0 **with extra conditions** (logo/notice) | 2.4.0-rc2 (17 May 2026); last stable 2.3.7 (5 Dec 2025) | Yes | `LABELS_EDIT`, `LABELS_ASSOCIATION` | `MESSAGES_UPSERT` (fromMe flag), `SEND_MESSAGE` | `evoapicloud/evolution-api` | Yes, `evoapicloud/evolution-manager` |
| Baileys (WhiskeySockets/Baileys) | Node/TS library (no server) | MIT | v7.0.0-rc14 and v6.7.24 (29 Jul 2026) | No (you write code) | `labels.edit`, `labels.association` (`type: 'add' \| 'remove'`) | `messages.upsert` (key.fromMe) | n/a | n/a |
| whatsapp-web.js (pedroslopez) | Node library driving Chromium via Puppeteer | Apache-2.0 | v1.34.8 (12 Nov 2026) | No (you write code) | **None** (only methods `getLabels`, `getChatLabels`, `addOrRemoveLabels`) | `message_create` | n/a | n/a |
| WuzAPI (asternic/wuzapi) | Go HTTP server on whatsmeow | MIT | v1.1.1 (13 Nov 2026) | Yes (HMAC-signed) | **No named label event** (only generic `AppState` / `All`; unconfirmed) | `Message` (whatsmeow IsFromMe) – payload not verified | Yes (compose) | Yes, `/dashboard` |
| GOWA (aldinokemal/go-whatsapp-web-multidevice) | Go HTTP server on whatsmeow | MIT | v9.10.0 (18 Nov 2026) | Yes (per-device, HMAC) | `label.edit`, `label.association` | `message` with `is_from_me` field | Yes | Yes (gowa-ui, downloaded at startup) |

---

## 1. Label support: reading WhatsApp Business labels and events when a label is added to / removed from a chat

### Takeaway
Three server products emit label add/remove events out of the box with no code: WAHA (NOWEB or GOWS engine, now free since Plus merged into Core in June 2026), Evolution API (`LABELS_ASSOCIATION`), and GOWA (`label.association`). whatsapp-web.js (and WAHA's default WEBJS engine) can read and set labels but emits **no** label events. WuzAPI can write labels but documents no label webhook.

### Cited Findings
**WAHA**
- WAHA label API (get/create/update/delete labels, get chats by label, set chat labels) is supported on WEBJS, WPP, NOWEB and GOWS — [WAHA Labels docs](https://waha.devlike.pro/docs/how-to/labels/)
- Label event support matrix: `label.upsert` and `label.deleted` = NOWEB and GOWS only; `label.chat.added` and `label.chat.deleted` = WPP, NOWEB, GOWS; WEBJS has **no** label events — [WAHA Labels docs](https://waha.devlike.pro/docs/how-to/labels/); same table on [WAHA Events docs](https://waha.devlike.pro/docs/how-to/events/)
- `label.chat.added` / `label.chat.deleted` payloads include `labelId` and `chatId`; the embedded `label` object "can be null right after scanning QR code" — [WAHA Labels docs](https://waha.devlike.pro/docs/how-to/labels/)
- "Built-in lists can be read and renamed, but you can not add chats to them via API." — [WAHA Labels docs](https://waha.devlike.pro/docs/how-to/labels/)
- Release 2026.10.1 (28 Oct 2026) added label `type` and `isActive` fields, label management in the Chat UI dashboard, and fixed label sync for GOWS and update/delete for WEBJS — [WAHA releases](https://github.com/devlikeapro/waha/releases)
- **Core vs Plus is no longer a distinction:** "WAHA Plus is now part of WAHA Core" from version 2026.6.1; former Plus features (unlimited sessions, media, all storages, security) are in the single free image `devlikeapro/waha` — [WAHA Plus page](https://waha.devlike.pro/docs/how-to/waha-plus/)
- WEBJS is the default engine if `WHATSAPP_DEFAULT_ENGINE` is not set; GOWS is described as "a future replacement for NOWEB engine" — [WAHA Engines docs](https://waha.devlike.pro/docs/how-to/engines/)

**Evolution API**
- Webhook env flags `WEBHOOK_EVENTS_LABELS_EDIT=true` and `WEBHOOK_EVENTS_LABELS_ASSOCIATION=true` exist in `.env.example` (also for RabbitMQ/SQS/Kafka/Pusher) — [evolution-api .env.example](https://github.com/evolution-foundation/evolution-api/blob/main/.env.example)
- In `whatsapp.baileys.service.ts`, Baileys' label events are mapped to `sendDataWebhook(Events.LABELS_EDIT, …)` and `sendDataWebhook(Events.LABELS_ASSOCIATION, …)` — [whatsapp.baileys.service.ts](https://github.com/evolution-foundation/evolution-api/blob/main/src/api/integrations/channel/whatsapp/whatsapp.baileys.service.ts)
- Third-party docs mirror: LABELS_ASSOCIATION fires "when a label is assigned to a conversation"; labels "are only available for WhatsApp Business accounts" and must be created in the WhatsApp Business app first — [Mintlify mirror of Evolution docs (third-party)](https://www.mintlify.com/EvolutionAPI/evolution-api/concepts/webhooks); [labels/assign (third-party)](https://www.mintlify.com/EvolutionAPI/evolution-api/api/labels/assign)
- An unmerged PR (#2421) claims labels created/renamed/recoloured on the phone after the initial connection were not reflected in API reads (proposes a 3-second wait) — search summary of [PR #2421 mirror (third-party)](https://mscord.duckdns.org/EvolutionAPI/evolution-api/pull/2421); not verified on GitHub itself

**Baileys**
- Event map in `src/Types/Events.ts`: `'labels.edit': Label` and `'labels.association': { association: LabelAssociation; type: 'add' | 'remove' }` — [Baileys Events.ts](https://github.com/WhiskeySockets/Baileys/blob/master/src/Types/Events.ts)

**whatsapp-web.js**
- Label methods: `getLabels()`, `getLabelById()`, `getChatLabels(chatId)`, `getChatsByLabelId(labelId)`, `addOrRemoveLabels(labelIds, chatIds)`; the Client events list has **no** label event — [wwebjs Client docs](https://docs.wwebjs.dev/Client.html)

**whatsmeow-based Go servers**
- GOWA webhook events include `label.edit` ("WhatsApp label metadata changed") and `label.association` ("Label applied to or removed from a chat"); filter with `WHATSAPP_WEBHOOK_EVENTS=label.edit,label.association`. Association payload: `{ "label_id": "9", "labeled": true, "chat_id": "…" }` — [GOWA webhook-payload.md](https://github.com/aldinokemal/go-whatsapp-web-multidevice/blob/main/docs/webhook-payload.md)
- WuzAPI API.md lists webhook types `Message, ReadReceipt, HistorySync, ChatPresence`; `constants.go` lists a longer set (`AppState`, `AppStateSyncComplete`, `HistorySync`, calls, presence, newsletters, … and `All`) but **no named label event**. It does have label-*writing* handlers (`handlers_labels.go`: label edit, label chat/message association) — [wuzapi API.md](https://github.com/asternic/wuzapi/blob/main/API.md); [wuzapi constants.go](https://github.com/asternic/wuzapi/blob/main/constants.go); [handlers_labels.go](https://github.com/asternic/wuzapi/blob/main/handlers_labels.go)
- WuzAPI README: WhatsApp syncs chat settings "(unread, mute, archive, pin, star, labels)" between devices as app-state collections; if a collection breaks, WuzAPI asks the primary phone for a fresh copy, and "The phone only answers while WhatsApp is open on it" — [wuzapi README](https://github.com/asternic/wuzapi/blob/main/README.md)
- `devlikeapro/gows` repo is archived (last push 27 Jun 2026); GOWS ships inside the WAHA image — GitHub API, [devlikeapro/gows](https://github.com/devlikeapro/gows)

### Inferences
- For "label change → Google Sheet" with no code beyond receiving a webhook, the realistic candidates are **WAHA with `WHATSAPP_DEFAULT_ENGINE=GOWS` (or NOWEB)**, **Evolution API**, or **GOWA**. Must not use WAHA's default WEBJS engine for this.
- All label events depend on WhatsApp's app-state sync from the phone (labels are app-state data). Expect occasional delayed or missing label events when app state desyncs (WuzAPI and the Evolution PR both describe this class of problem); a periodic "read all chats by label" reconciliation is a sensible safety net.
- Label events carry only IDs (`labelId`/`label_id` + `chatId`); the receiver needs the label list (from `label.upsert`/`label.edit` or a GET labels call) to map IDs to names.

### Gaps
- No official Evolution API doc page with the LABELS_* payload schema could be fetched (doc.evolution-api.com webhook pages returned 404); payload shape known only from source code and third-party mirrors.
- Whether WuzAPI's generic `AppState`/`All` webhook carries label association changes in a usable form was not confirmed.
- No independent test reports found on reliability of label events per engine.

---

## 2. Events for messages the owner sends from the phone ("fromMe")

### Takeaway
All options can see messages typed by the coordinator on his phone, but you must subscribe to the right event: WAHA `message.any` (not `message`), whatsapp-web.js `message_create` (not `message`), Evolution `MESSAGES_UPSERT` (check `key.fromMe`), Baileys `messages.upsert`, GOWA `message` with `is_from_me`.

### Cited Findings
- WAHA: `message.any` is "Fired on all message creations, including your own"; `message` is incoming only — [WAHA Events docs](https://waha.devlike.pro/docs/how-to/events/)
- WAHA 2026.8.2 fixed GOWS `fromMe` messages being mirrored to the wrong contact/conversation (#2241); 2026.9.1 changed ChatWoot to show outgoing messages sent from the WhatsApp app or API — [WAHA releases](https://github.com/devlikeapro/waha/releases)
- whatsapp-web.js: `message_create` "Emitted when a new message is created, which may include the current user's own messages"; `message` = received only — [wwebjs Client docs](https://docs.wwebjs.dev/Client.html)
- Evolution API: `WEBHOOK_EVENTS_MESSAGES_UPSERT=true`, `WEBHOOK_EVENTS_SEND_MESSAGE=true`, `WEBHOOK_EVENTS_SEND_MESSAGE_UPDATE=true` in default `.env.example` — [evolution-api .env.example](https://github.com/evolution-foundation/evolution-api/blob/main/.env.example)
- GOWA: common payload field `is_from_me` — "Whether the message was sent by the current user" — [GOWA webhook-payload.md](https://github.com/aldinokemal/go-whatsapp-web-multidevice/blob/main/docs/webhook-payload.md)

### Inferences
- Because these tools are a linked device (like WhatsApp Web), messages the owner sends from his phone sync to them and appear as fromMe events; this is the main advantage over the official Cloud API, which cannot coexist with the same number in the phone app in the same way (outside this note's scope).
- Evolution: phone-sent messages most likely arrive as `MESSAGES_UPSERT` with `key.fromMe: true`, while `SEND_MESSAGE` is for messages sent through the API — inferred from Baileys' event model, not confirmed in Evolution docs.

### Gaps
- WuzAPI's webhook JSON for own messages was not inspected (whatsmeow exposes `Info.IsFromMe`, but the exact WuzAPI payload field was not verified).

---

## 3. Built-in webhooks, Docker image, admin dashboard (no-code friendliness)

### Takeaway
WAHA, Evolution API, WuzAPI and GOWA are ready-made servers with webhooks, Docker images and web dashboards; Baileys and whatsapp-web.js are libraries that require writing and hosting your own Node app. Evolution's stack is the heaviest (API + manager + Redis + Postgres); WAHA, WuzAPI and GOWA can run as a single container.

### Cited Findings
- WAHA Docker image `devlikeapro/waha`; dashboard at `/dashboard` (example: waha.devlike.pro/dashboard); basic `docker run` is "good for development purposes, but not for production" — [WAHA install docs](https://waha.devlike.pro/docs/how-to/install/); [WAHA README](https://github.com/devlikeapro/waha)
- Evolution API compose file uses `evoapicloud/evolution-api:latest`, `evoapicloud/evolution-manager:latest`, `redis:latest`, `postgres:15` — [evolution-api docker-compose.yaml](https://github.com/evolution-foundation/evolution-api/blob/main/docker-compose.yaml)
- Evolution supports "both the Baileys-based WhatsApp Web API and the official WhatsApp Cloud API, plus integrations with Typebot, Chatwoot, Dify, OpenAI, RabbitMQ, Apache Kafka, Amazon SQS, Socket.io, Amazon S3 / MinIO"; README mentions webhook signature validation — [evolution-api README](https://github.com/evolution-foundation/evolution-api)
- The Evolution repo now resolves to `evolution-foundation/evolution-api` (GitHub API redirect from `EvolutionAPI/evolution-api`) — GitHub API, 2026-11-22
- WuzAPI: "A fully featured Dashboard to create, manage and test instances at /dashboard"; Docker Compose and Swarm files; HMAC-signed webhooks (`x-hmac-signature`) — [wuzapi README](https://github.com/asternic/wuzapi/blob/main/README.md); [wuzapi API.md](https://github.com/asternic/wuzapi/blob/main/API.md)
- GOWA: global `--webhook` flag plus per-device webhooks (`PATCH /devices/:device_id/webhook`) with event filters; HMAC verification; Chatwoot, MCP, Neon (Postgres) guides; web dashboard moved to a separate repo (gowa-ui) which the server downloads at startup and verifies by SHA-256 — [GOWA README](https://github.com/aldinokemal/go-whatsapp-web-multidevice)
- whatsapp-web.js "uses Puppeteer to access WhatsApp Web's internal functions and runs them in a managed browser instance" — [wwebjs README](https://github.com/pedroslopez/whatsapp-web.js)

### Inferences
- A Google Sheet can receive webhooks directly via a Google Apps Script web app (`doPost`), so with WAHA/Evolution/GOWA the only "code" is a short Apps Script or a Cloudflare Worker route; later the same webhook can point at a Next.js API route / Supabase Edge Function. (Apps Script approach is general knowledge, not researched here.)

### Gaps
- Evolution manager UI feature set was not reviewed.

---

## 4. Licence, maintenance in 2026, paid tiers

### Takeaway
All six are actively maintained in Nov 2026 except Evolution API, whose last tagged release is a May 2026 release candidate (stable 2.3.7 is from Dec 2025), though its repo was still pushed to on 12 Nov 2026. WAHA is now fully free (Apache-2.0); Evolution's licence adds attribution/notice conditions.

### Cited Findings
- GitHub API snapshot 2026-11-22 (stars / licence / last push): WAHA 7,899 / Apache-2.0 / 2026-11-11; Evolution API 10,169 / "NOASSERTION" (custom) / 2026-11-12; Baileys 11,696 / MIT / 2026-11-22; whatsapp-web.js 22,952 / Apache-2.0 / 2026-11-22; WuzAPI 1,061 / MIT / 2026-11-16; GOWA 5,079 / MIT / 2026-11-21; whatsmeow 7,920 / MPL-2.0 / 2026-11-16 — GitHub API ([waha](https://github.com/devlikeapro/waha), [evolution](https://github.com/evolution-foundation/evolution-api), [Baileys](https://github.com/WhiskeySockets/Baileys), [wwebjs](https://github.com/pedroslopez/whatsapp-web.js), [wuzapi](https://github.com/asternic/wuzapi), [GOWA](https://github.com/aldinokemal/go-whatsapp-web-multidevice), [whatsmeow](https://github.com/tulir/whatsmeow))
- Latest releases: WAHA 2026.10.1 (28 Oct), 2026.9.2 (2 Oct), 2026.9.1 (22 Sep) — roughly two releases/month — [WAHA releases](https://github.com/devlikeapro/waha/releases); Evolution 2.4.0-rc2 (17 May 2026), 2.4.0-rc1 (6 May 2026), 2.3.7 (5 Dec 2025); Baileys v7.0.0-rc14 and v6.7.24 (29 Jul 2026), v7.0.0-rc13 (21 May 2026); wwebjs v1.34.8 (12 Nov 2026), v1.34.7 (24 Apr 2026); WuzAPI v1.1.1 (13 Nov), v1.1.0 (26 Oct), v1.0.9 (17 Sep 2026); GOWA v9.10.0 (18 Nov), v9.9.0 (6 Nov), v9.8.0 (30 Oct 2026) — GitHub releases API, 2026-11-22
- WAHA pricing: software free; optional "Community" support tier at $5/month (Patreon, Boosty or crypto) that "offers no perks" — [WAHA Plus page](https://waha.devlike.pro/docs/how-to/waha-plus/)
- Evolution licence: Apache 2.0 plus conditions — you may not remove/modify the LOGO or copyright info in the Evolution console/frontend, and any project using Evolution API must "display a clear notification within the system that Evolution API is being utilized", otherwise a commercial licence may be required (contact suporte@evofoundation.com.br) — [evolution-api LICENSE](https://github.com/evolution-foundation/evolution-api/blob/main/LICENSE)
- Baileys asks businesses to sponsor/book meetings, adding "This is not condoning or endorsing businesses to use the library" — [Baileys README](https://github.com/WhiskeySockets/Baileys)

### Inferences
- **Flag outdated info:** many blog posts and AI answers still say WAHA labels/multiple sessions need paid "WAHA Plus" (~$19+/month historically). That is outdated since 2026.6.1.
- Baileys has had no tagged release since 29 Jul 2026 and v7 is still "rc" (commits continue daily); servers that embed it (Evolution, WAHA NOWEB) carry their own patched versions.
- For a tiny community, Evolution's notice clause is easy to satisfy (a line in the admin/settings page) but is an extra obligation the others don't have.

### Gaps
- No paid tiers found for WuzAPI or GOWA (none advertised in READMEs read); Evolution's commercial-licence price not published.

---

## 5. Hosting needs and cost; can it run on Cloudflare?

### Takeaway
Every option needs an **always-on process holding a persistent WebSocket to WhatsApp plus persistent session storage**, so it cannot run on plain Cloudflare Workers. Socket-based engines (WAHA GOWS/NOWEB, Evolution/Baileys, WuzAPI, GOWA) fit on the smallest VPS; Chromium-based ones (WAHA WEBJS/WPP, whatsapp-web.js) need more RAM. Cheapest realistic host found: Hetzner Cloud from €5.49/month; Cloudflare Containers is technically possible (~$5 Workers Paid + ~$7 usage for a 1 GiB always-on instance, by calculation) but session persistence on Containers is unverified.

### Cited Findings
- WAHA engines: WEBJS and WPP use a browser (Puppeteer); NOWEB (Node.js) and GOWS (Golang) use WebSocket with no browser; "Not running Chromium saves you CPU and Memory, so you can run more instances on a single server!" No RAM figures given — [WAHA Engines docs](https://waha.devlike.pro/docs/how-to/engines/)
- WuzAPI: whatsmeow "does not use Puppeteer on headless Chrome, nor an Android emulator… significantly faster and much less demanding on memory and CPU"; drawback: protocol changes "could break connections, requiring a library update" — [wuzapi README](https://github.com/asternic/wuzapi/blob/main/README.md)
- Hetzner Cloud: cheapest available shared plan "Regular Performance" from €5.49/month excl. VAT; "Cost-Optimized" (€5.99) shown as "Currently not available" — [Hetzner Cloud](https://www.hetzner.com/cloud/)
- Cloudflare Containers require Workers Paid ($5/month); included 25 GiB-hours memory, 375 vCPU-minutes, 200 GB-hours disk; overage $0.0000025/GiB-s memory, $0.000020/vCPU-s CPU (active only), $0.00000007/GB-s disk; instance types lite 1/16 vCPU 256 MiB 2 GB disk, basic 1/4 vCPU 1 GiB 4 GB, standard-1 1/2 vCPU 4 GiB 8 GB; "Charges stop after the container instance goes to sleep, which can happen automatically after a timeout" — [CF Containers pricing](https://developers.cloudflare.com/containers/pricing/); [CF Containers limits](https://developers.cloudflare.com/containers/platform-details/limits/)
- GOWA documents Neon (serverless Postgres) as a storage option — [GOWA README](https://github.com/aldinokemal/go-whatsapp-web-multidevice)

### Inferences
- Cost calculation (mine): a `basic` (1 GiB) Cloudflare container awake 24/7 ≈ 730 GiB-h − 25 included = 705 GiB-h × 3600 × $0.0000025 ≈ **$6.35** memory + disk (4 GB × 730 h − 200) × 3600 × $0.00000007 ≈ **$0.69** + small CPU ≈ **~$7/month on top of the $5 Workers Paid plan**. A Hetzner VPS at €5.49 is cheaper and simpler.
- Cloudflare Containers are designed to sleep when idle and are fronted by a Durable Object; a WhatsApp gateway must never sleep (it must stay connected to receive messages), and its session keys must survive restarts. That requires keeping the container alive (e.g. a DO alarm pinging it) and storing sessions in an external Postgres (WAHA and GOWA support Postgres; Evolution uses Postgres). Treat as experimental.
- Plain Workers / Durable Objects cannot host these: they are Node/Go long-running servers (Chromium for WEBJS). A Worker is fine as the **webhook receiver** that writes to Google Sheets / Supabase.
- Chromium engines realistically need ~1 GB+ RAM per session; socket engines run comfortably in 256–512 MB (general experience, no primary figure found).

### Gaps
- No official RAM/CPU per-session numbers found for any engine.
- Fly.io and Railway pricing not fetched (time limits); Hetzner per-plan vCPU/RAM specs not shown on the overview page.
- Whether Cloudflare Container disk is persistent across restarts was not confirmed (limits page silent; snapshots exist with 30-day retention).

---

## 6. What the projects say about being unofficial and ban risk

### Takeaway
All projects disclaim affiliation with WhatsApp and warn of blocking/banning, especially for spam or bulk messaging. A small community replying to people who write in is the low-risk use case.

### Cited Findings
- Baileys: "This project is not affiliated, associated, authorized, endorsed by, or in any way officially connected with WhatsApp…"; "Use at your own discretion. Do not spam people with this. We discourage any stalkerware, bulk or automated messaging usage." — [Baileys README](https://github.com/WhiskeySockets/Baileys)
- whatsapp-web.js: "it is not guaranteed you will not be blocked by using this method. WhatsApp does not allow bots or unofficial clients on their platform, so this shouldn't be considered totally safe." — [wwebjs README](https://github.com/pedroslopez/whatsapp-web.js); its website instead claims it "connects to an official version of WhatsApp Web under the hood, reducing ban risks" — [wwebjs.dev](https://wwebjs.dev/)
- WuzAPI: "Using this software in violation of WhatsApp's Terms of Service can get your number banned… Use at your own risk. If you need to develop something for commercial purposes, contact a WhatsApp global solution provider and sign up for the WhatsApp Business API service instead." — [wuzapi README](https://github.com/asternic/wuzapi/blob/main/README.md)
- GOWA: "This project is unofficial and not affiliated with WhatsApp"; emits `device.temporary_ban` and `device.reachout_timelock` webhook events — [GOWA README](https://github.com/aldinokemal/go-whatsapp-web-multidevice); [GOWA webhook-payload.md](https://github.com/aldinokemal/go-whatsapp-web-multidevice/blob/main/docs/webhook-payload.md)
- Evolution API: the Baileys channel "relies on the web version of WhatsApp and may have limitations compared to official APIs"; Cloud API "Requires compliance with Meta's policies and may incur per-message costs" — [evolution-api README](https://github.com/evolution-foundation/evolution-api)
- WAHA "How to avoid blocking": "WhatsApp has strict policies in place to prevent spamming and abuse"; "Being tagged as spam a few times (5-10) will get you banned"; advice: reply rather than initiate, avoid bursts, mark seen/typing, random delays; on Reachout Timelock (error 463) or Message Capping (error 475), pause and do not restart, log out or re-pair — [WAHA avoid blocking](https://waha.devlike.pro/docs/overview/how-to-avoid-blocking/)

### Inferences
- Read-only use (logging incoming/outgoing messages and labels to a sheet) does not send messages, so spam-based bans are unlikely; the residual risk is WhatsApp detecting an unofficial client. No source quantifies that risk.

### Gaps
- No primary WhatsApp/Meta statement found specifically about linked-device automation bans in 2026; no data on ban rates for read-only use.

---

## 7. Security incidents (malicious forks, supply chain)

### Takeaway
Confirmed: in December 2025 Koi Security disclosed **lotusbail**, a trojanised Baileys fork on npm (~56,000 downloads over ~6 months) that worked as a real WhatsApp API while stealing tokens, session keys, messages, contacts and media, and linked the attacker's device via a hard-coded pairing code that survives uninstalling the package. Use only the official `@whiskeysockets/baileys` package (or official Docker images) and periodically check Linked Devices on the phone.

### Cited Findings
- lotusbail: trojanised fork of Baileys reported by Koi Security, Dec 2025; >56,000 downloads; available ~6 months; wraps the WebSocket so all messages pass through malicious code; exfiltrates auth tokens, session keys, message history, contacts, media; hard-codes a pairing code linking the attacker's device, so removing the package does not remove access — victims must unlink devices in WhatsApp; heavy anti-debugging — [The Register, 22 Dec 2025](https://www.theregister.com/2025/12/22/whatsapp_npm_package_message_steal/); [Security Affairs](https://securityaffairs.com/186174/malware/npm-package-with-56000-downloads-compromises-whatsapp-accounts.html); [The Hacker News](https://thehackernews.com/2025/12/fake-whatsapp-api-package-on-npm-steals.html); [SecurityWeek](https://www.securityweek.com/npm-package-with-56000-downloads-steals-whatsapp-credentials-data/) (details from search-result summaries of these outlets; the pages themselves blocked automated fetch; original Koi blog URL now redirects to Palo Alto Networks)
- Coverage at the time said the package was still on npm; current status not verified — search summary of the above
- GOWA pins its dashboard download by SHA-256 ("supply-chain pinning") — [GOWA README](https://github.com/aldinokemal/go-whatsapp-web-multidevice)

### Inferences
- The same threat applies to unofficial Docker images and "free hosted" WAHA/Evolution instances: whoever runs the gateway holds a fully linked device with read access to all chats. Self-host from the official image (`devlikeapro/waha`, `evoapicloud/evolution-api`) and protect the API key.

### Gaps
- No CVEs or security advisories for WAHA, Evolution API, WuzAPI or GOWA were looked up (GitHub security advisories not checked due to time).
- Current npm status of lotusbail not verified.

---

## 8. Session stability: how often re-linking is needed; must the phone be online?

### Takeaway
Since WhatsApp multi-device, linked devices work without the phone online, but they are logged out if the primary phone is not used for about 14 days, and occasionally on WhatsApp-side resets; label/app-state repairs need WhatsApp open on the phone. Official confirmation of the 14-day rule was not retrieved.

### Cited Findings
- Multiple secondary sources: companion/linked devices are signed out if the primary phone hasn't been used for 14 days; some also cite a 30-day inactivity disconnect; occasional "Your devices were logged out due to an unexpected issue" after app updates — [Green-API FAQ (vendor)](https://green-api.com/en/docs/faq/why-does-the-crash-happen); [XDA](https://www.xda-developers.com/whatsapp-log-out-security-fix/); [TechRadar](https://techradar.com/news/whatsapp-may-kick-you-out-of-linked-devices-for-security-reasons); [GSMArena on multi-device without phone online](https://www.gsmarena.com/whatsapp_rolls_out_feature_to_link_devices_without_needing_a_smartphone_to_be_online-news-51727.php)
- WuzAPI: broken app-state collections (which include labels) are re-requested from the phone, but "The phone only answers while WhatsApp is open on it" — [wuzapi README](https://github.com/asternic/wuzapi/blob/main/README.md)
- WAHA 2026.10.1: GOWS connection failures now report status `FAILED`; 2026.7.1 added passkey (WebAuthn) session pairing for GOWS — [WAHA releases](https://github.com/devlikeapro/waha/releases)
- WAHA `session.status` webhook event and GOWA `device.logged_out` event let the receiver alert when re-linking is needed — [WAHA Events docs](https://waha.devlike.pro/docs/how-to/events/); [GOWA webhook-payload.md](https://github.com/aldinokemal/go-whatsapp-web-multidevice/blob/main/docs/webhook-payload.md)

### Inferences
- With a coordinator using the phone daily, the 14-day rule should not trigger; expect occasional unplanned logouts (WhatsApp updates, protocol changes) requiring a QR re-scan, so set up a `session.status` / `device.logged_out` alert to the coordinator.
- Persist session data in a volume or Postgres so container restarts don't force re-linking.

### Gaps
- No primary WhatsApp Help Center text for the 14-day / 30-day rules was retrieved; no quantitative data on average session lifetime per engine.
