# Meta WhatsApp Business Platform (Cloud API) with Business App coexistence, as of November 2026

Scope: connecting one existing WhatsApp Business **app** number to software (Google Sheet first, later Next.js + Supabase on Cloudflare Workers) while the coordinator keeps using the app on his phone. Research done 2026-11-22. Meta's onboarding page carries no "last updated" stamp; a search snippet showed it as updated Apr 20, 2026, and the only date inside it is the Oct 15, 2026 Embedded Signup v2/v3 deprecation. Vendor pages are flagged as such.

## 1. What data coexistence delivers by webhook (messages, echoes, history, contacts, labels, quick replies)

### Takeaway
Coexistence delivers incoming 1:1 messages (`messages`), messages the owner sends from the app or a supported companion (`smb_message_echoes`), a one-time 180-day history backfill (`history`), and contact add/edit/remove events (`smb_app_state_sync`, contacts only). **WhatsApp Business labels and quick replies are not exposed in any webhook or API field.** Meta's table lists them as "No change" in the app and "Not supported" on Cloud API, so label changes cannot reach a Sheet through this route.

### Cited Findings
- Meta's Step 1 tells partners to subscribe to these webhook fields: "account_update," "history," "smb_app_state_sync," and "smb_message_echoes". Incoming customer messages arrive on the normal `messages` field. Reference sections also exist for `account_offboarded` and `account_reconnected`. — [Meta: Onboard WhatsApp Business app users (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- **smb_message_echoes:** fires when the business sends a message from the WhatsApp Business app or a supported companion device. Meta says the partner must show these messages in the contact's thread. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users); [Meta smb_message_echoes reference](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/smb_message_echoes)
- **History sync:** covers "all messages sent or received within 180 days of the time when the business was onboarded onto Cloud API". Group chats are excluded. It arrives in three phases: day 0–1, day 1–90 and day 90–180. A `progress` value of 100 means complete. Media asset IDs are included only for media sent within 14 days of onboarding, in separate webhooks. It is triggered by `POST /<BUSINESS_PHONE_NUMBER_ID>/smb_app_data` with `"sync_type": "history"`, and you "can only perform this step once". If the owner declines sharing, error `2593109` is returned. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- **24-hour deadline:** "you have 24 hours to synchronize their messaging history, otherwise they must be offboarded." Meta also says to keep the WhatsApp Business app open during sync. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- **smb_app_state_sync payload:** each `state_sync[]` item has `"type": "contact"`, the only type documented. It carries `contact.full_name`, `contact.first_name`, `contact.phone_number` ("Omitted if the user has adopted a username"), `contact.user_id` (business-scoped user ID, BSUID: "Use `user_id` to identify the contact"), optional `parent_user_id` and `username`, `action` = `add`/`remove` (add covers edits), and `metadata.timestamp`. **The reference page does not mention labels or quick replies.** — [Meta smb_app_state_sync reference (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/smb_app_state_sync.md)
- **Labels and quick replies:** Meta's feature table has the row "Messaging tools (for example, marketing messages, greeting message, away message, quick replies, labels)", marked "No change." in the app and "Not supported." on Cloud API. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- **Contacts:** "No change" in the app. Supported on the API side: all contacts with a WhatsApp number can be synced. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users)
- **Message edit/revoke** is now supported for 1:1 chats. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users)
- **Gaps in delivery:** messages sent from unsupported companions (WhatsApp for Windows, WearOS) do not trigger webhooks, so they can't be mirrored. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users)
- Telnyx (a provider) calls coexistence webhooks "best-effort conversation visibility, not a complete message archive" and recommends deduplicating echoes by ID. — [Telnyx coexistence webhooks](https://developers.telnyx.com/docs/messaging/whatsapp/coexistence/webhooks) (vendor doc)
- Kapso (a provider) lists "occasional disconnects", contact-name sync issues and "some first inbound messages may not reach Kapso immediately". — [Kapso coexistence troubleshooting](https://docs.kapso.ai/docs/how-to/whatsapp/coexistence-troubleshooting.md) (vendor doc)

### Inferences
- For a Google Sheet log, one row per webhook event works: `messages` (incoming), `smb_message_echoes` (owner's app sends) and the API's own sends (statuses). Together they give a near-complete 1:1 conversation log, except group chats and Windows/WearOS sends.
- Labels are a dead end. Tagging has to live in the software (Sheet column, Supabase field), or the coordinator tags in our app instead of the WhatsApp label UI. Kapso's error `3441061` ("Linked to automatic events or labels. Turn them off and retry") suggests labels can even get in the way of onboarding. That is vendor-reported and its meaning is unclear.
- The once-only history sync and the 24-hour deadline mean the receiving endpoint must be live and storing data **before** onboarding starts. A Sheet via Apps Script `doPost`, or a Worker, must be ready to take a burst of history webhooks.
- Contacts are keyed by BSUID `user_id`, and the phone number can be missing for username users. A Supabase schema should key on `user_id`, not phone.

### Gaps
- No official statement on whether Meta plans to expose labels later. Nothing found.
- No official statement on quick replies beyond "not supported".
- I did not confirm whether `history` webhooks include echo-style outgoing messages in the same format as live events. Meta's wording ("sent or received") implies both directions.

## 2. App features that change or stop after onboarding, and keep-alive

### Takeaway
After onboarding, these are switched off for 1:1 chats: disappearing messages, view once and live location. Broadcast lists become read-only and no new ones can be created. Groups keep working in the app but are never synced. Calls keep working in the app but aren't available on the API. All linked devices are unlinked; up to four can be relinked, except Windows and WearOS. The phone app must be opened at least every ~13–14 days, or the connection drops (`PRIMARY_INACTIVITY`).

### Cited Findings
- Disappearing messages: turned off for all 1:1 chats. View once: disabled. Live location: disabled. All three are not supported on Cloud API. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users)
- Broadcast lists: "Existing Broadcast lists will become read-only." Creating new ones is disabled. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- Groups: "Group chats will not be synchronized." Not supported on API. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- Voice/video calls: "No change." in the app, "Not supported." on API. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- Catalog, orders, status, business profile and channels: no change in the app, not supported on API. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users)
- Linked devices: "All companion clients are supported, except for WhatsApp for Windows and WhatsApp for WearOS." Up to four companions. All are unlinked at onboarding and can be relinked. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- Inactivity: `disconnection_info.reason` values are `PRIMARY_INACTIVITY` ("primary device inactive for approximately 14 days") and `COMPANION_INACTIVITY` (~30 days). — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users)
- 360dialog states it more strictly: "The app must be opened at least once every 13 days to keep the account active." It also warns: "Do not uninstall the WhatsApp Business App, as doing so disconnects the account." — [360dialog Coexistence](https://docs.360dialog.com/docs/resources/phone-numbers/coexistence) (vendor doc)
- 360dialog: the Official Business Account (blue badge) is not supported on coexistence numbers, and the display name is not reviewed automatically. Another vendor says Classic Business Verification is unavailable for coexistence accounts. — [360dialog Coexistence](https://docs.360dialog.com/docs/resources/phone-numbers/coexistence) (vendor doc); [Infobip coexistence](https://www.infobip.com/docs/whatsapp/manage-integration/coexistence) (vendor, via search snippet)
- Throughput is fixed at 20 messages per second (mps) for coexistence numbers. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users)
- Offboarding: the Deregister API cannot remove a coexistence number. The owner disconnects in the app under Settings → Business Platform → Disconnect Account, which triggers an `account_update` webhook with `PARTNER_REMOVED`. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)

### Inferences
- If the community relies on broadcast lists for announcements, that is the biggest practical loss. Replacements would be paid marketing templates via the API, a WhatsApp Channel, or a group (groups are unchanged but not synced).
- The keep-alive is easy for an active coordinator. A holiday of more than about 13 days without opening the app breaks the sync. Plan for an alert on `account_update` / disconnection webhooks.

### Gaps
- Meta's page gives no explicit keep-alive procedure, only the inactivity reason codes. The "13 days" figure comes from 360dialog.
- Not confirmed whether a disconnect for `PRIMARY_INACTIVITY` can be reconnected without a new history sync (`account_reconnected` exists as a webhook, but the page didn't detail the flow).

## 3. Who can onboard; Embedded Signup version in November 2026

### Takeaway
Meta's coexistence flow is written only for **Solution Partners or Tech Providers** using Embedded Signup with session logging. A business can become its own Tech Provider and onboard "without a partner", but I found no Meta statement allowing a plain developer app to onboard its own app number to coexistence without Tech Provider status. Since Oct 15, 2026, Embedded Signup v2/v3 are deprecated; v4 is the minimum. In v5, Business App onboarding is on by default.

### Cited Findings
- "You must already be a Solution Partner or Tech Provider." Other requirements: knowledge of Cloud API, a webhook that can process payloads, and Embedded Signup with session logging. The business must run WhatsApp Business app **2.24.17+**. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md)
- "Embedded Signup v2 and v3 will be deprecated on October 15, 2026," including public preview versions; migrate to v4. In v5, Business App onboarding is on by default (no `featureType` needed); to opt out, set `enabled: false` in `features`. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users)
- Meta's Tech Provider page says you can "independently provide all WhatsApp messaging services to clients who you have onboarded", or partner with a Solution Partner. There is an "Onboard without a partner" option. — [Meta: Become a Tech Provider (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers.md)
- Eligibility: a number already on the Cloud API/WhatsApp Business API cannot be converted to coexistence, and the reverse isn't possible either (error `2655122`, number already on API). — [Kapso troubleshooting](https://docs.kapso.ai/docs/how-to/whatsapp/coexistence-troubleshooting.md) (vendor); search summary of [Wati blog](https://www.wati.io/en/blog/whatsapp-coexistence-solution/) (vendor)
- "Businesses with newly created WhatsApp Business app accounts are not immediately eligible for API access." — [360dialog Coexistence](https://docs.360dialog.com/docs/resources/phone-numbers/coexistence) (vendor). Kapso: "There is no guaranteed wait period or account reset that makes a number eligible" (error `3441045`). — [Kapso troubleshooting](https://docs.kapso.ai/docs/how-to/whatsapp/coexistence-troubleshooting.md) (vendor)
- Meta's onboarding page says nothing about country restrictions. Some vendor guides say coexistence "may not be available for numbers from that region", without listing countries. — [Meta onboarding doc (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users.md); [Wati troubleshooting](https://support.wati.io/en/articles/11875544-troubleshooting-whatsapp-coexistence-signup-process-common-issues-and-how-to-resolve-them) (vendor, via search snippet)

### Inferences
- The realistic options for a one-number community are (a) use a provider that is already a Solution Partner or Tech Provider and forwards webhooks, or (b) become a Tech Provider yourselves (section 4) and run Embedded Signup v4/v5 on your own number.
- Region: the coordinator's country should be checked in the actual signup flow. EU/UK exclusions appeared in earlier rollouts (my background knowledge, **not confirmed in 2026 sources**). The current Meta page lists none.

### Gaps
- No Meta source found that explicitly allows or forbids a business with a plain developer app (not Tech Provider) onboarding its own app number to coexistence.
- No current official list of countries where coexistence is unavailable.

## 4. Becoming a Meta Tech Provider yourselves

### Takeaway
There are three stages, all free from Meta: (1) business verification, (2) App Review for advanced access to `whatsapp_business_messaging` and `whatsapp_business_management`, with two screen-recording videos, privacy policy, icon and category, and (3) Access Verification, which partner guides say takes about 5 business days. Total time is typically weeks, mostly waiting on verification and review. For one internal number it is feasible but heavy compared with a ~€0–50/month provider.

### Cited Findings
- Steps: in the App Dashboard, go to Use cases → Customize → WhatsApp → "Tech Provider onboarding"; verify the business; complete App Review; optionally pick a Solution Partner or "Onboard without a partner". — [Meta: Become a Tech Provider (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers.md)
- "Your business must be verified before you can start the app review process." — [Meta: Become a Tech Provider (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers.md)
- App Review needs advanced access to `whatsapp_business_messaging` ("required to send messages on behalf of your clients") and `whatsapp_business_management`; without it, calls on accounts you don't own return error `200`. Two videos are required: one sending a message from your app that arrives in WhatsApp, and one creating a message template. cURL or WhatsApp Manager screen recordings are accepted. — [Meta: Become a Tech Provider (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers.md)
- Access Verification is done under App Settings → Basic after App Review, and "Meta typically takes 5 business days". — search summary of [Meta Tech Provider docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers) and [360dialog guide](https://docs.360dialog.com/partner/get-started/tech-providers/becoming-a-meta-tech-provider-a-step-by-step-guide) (the current Meta page I fetched did **not** mention Access Verification, so the step may have changed)
- Meta lists no Tech Provider fee. Clients must add a credit card to the WhatsApp Business Platform account to pay for messages. — [Meta: Become a Tech Provider (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers.md)
- Some partner guides add accepting Meta's Tech Provider terms and a separate upgrade path to "Tech Partner". — search summary citing [Meta upgrade-to-tech-partner](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/upgrade-to-tech-partner/), [Twilio TP integration guide](https://www.twilio.com/docs/whatsapp/isv/tech-provider-program/integration-guide)

### Inferences
- The gotchas for a small community: business verification needs a legal entity with matching documents and website/domain; App Review needs a public privacy policy URL and a working demo; and Embedded Signup v4/v5 with session logging has to be built (a Facebook Login for Business config plus a JS SDK page) before even one number can be onboarded.
- Once approved, MyCoNet core could reuse this for every community. That is a strategic upside if several communities want WhatsApp.

### Gaps
- No official total timeline found. "Weeks" is inference, not sourced.
- Not confirmed whether App Review can be passed for a purely internal, single-customer use.

## 5. Low-cost providers that support coexistence and forward webhooks

### Takeaway
**Confirmed coexistence and echo forwarding (from vendor docs):** 360dialog (€49/number/month, Meta fees passed through at cost, echoes, history and contacts sent to the number's webhook), YCloud (free plan exists; documents a `whatsapp.smb.message.echoes` webhook; no markup on Meta rates; free-plan coexistence/API access **unconfirmed**), and Telnyx (per-message platform fee of $0.004, no monthly fee; forwards echoes, but **not** history/contact sync events). Gupshup, Infobip, SleekFlow, Wati, 8x8 and Kapso document coexistence. Twilio's support is unconfirmed (a competitor claims it doesn't). respond.io and Kommo could not be verified.

### Cited Findings
- **360dialog:** supports coexistence. Echoes are delivered "to the number's webhook URL". "Meta sends contacts and history straight to the number's webhook" (once, within 24h). Requires a 360dialog account and subscription. — [360dialog Coexistence](https://docs.360dialog.com/docs/resources/phone-numbers/coexistence); [360dialog coexistence webhooks](https://docs.360dialog.com/docs/waba-basics/phone-numbers/coexistence/coexistence-webhooks). Price: Regular plan €49 per number per month; Meta fees passed through with no markup. Higher tiers (€99 "Marketplace", €500) are reported by aggregators; the Marketplace price reportedly rose from €50 to €99 in June 2026 (unverified). — [360dialog pricing](https://360dialog.com/pricing); [360dialog pricing docs](https://docs.360dialog.com/partner/get-started/pricing-and-plans); [pricingsaas diff 2026Q2](https://pricingsaas.com/companies/360dialog/diffs/2026Q2) (third party)
- **YCloud:** plans are Free $0 (1 team member, 2 channels, 500K AI credits), Growth $39/mo, Pro $89/mo and Enterprise $399/mo. "YCloud currently charges the WhatsApp message rates published by Meta, with no additional markup." The pricing page lists "WhatsApp Business APP Coexistence" as a product but **does not say which plan includes it, or API/webhooks**. — [YCloud pricing](https://www.ycloud.com/pricing). YCloud documents a webhook event `whatsapp.smb.message.echoes` (apiVersion v2) for messages sent from the Business app. — [YCloud docs: Business App sent message sync webhook examples](https://docs.ycloud.com/reference/whatsapp-business-app-sent-message-sync-webhook-examples)
- **Telnyx:** supports coexistence (app 2.24.17+). Echoes arrive as a `message.echo` webhook on the messaging profile, not the WABA webhook. They are described as non-billable and don't open the service window. "history and smb_app_state_sync are synchronization protocol events. Telnyx consumes them internally and does not deliver them as customer webhook events." Pricing: a $0.004 per-message platform fee plus Meta fees; no monthly fee, minimum or contract. — [Telnyx coexistence](https://developers.telnyx.com/docs/messaging/whatsapp/coexistence); [Telnyx coexistence webhooks](https://developers.telnyx.com/docs/messaging/whatsapp/coexistence/webhooks); [Telnyx WhatsApp pricing](https://telnyx.com/pricing/whatsapp.md) (via search summary)
- **Gupshup:** documents "Coexistence Events" webhooks and an "Initiate Contacts/History Synchronization" API (one-time, within 24h). — [Gupshup coexistence events](https://docs.gupshup.io/docs/coexistence-events-webhooks); [Gupshup partner API](https://partner-docs.gupshup.io/reference/initiatecoexsync). Pricing not researched.
- **Infobip:** documents coexistence ("only numbers currently used on the WhatsApp Business app can be onboarded"). — [Infobip coexistence](https://www.infobip.com/docs/whatsapp/manage-integration/coexistence). Pricing not found; it is generally enterprise-oriented.
- **SleekFlow:** has a coexistence help article and a troubleshooting article. — [SleekFlow coexistence](https://help.sleekflow.io/en_US/whatsapp/whatsapp-coexistence). Pricing and webhook passthrough not verified.
- **Wati:** has a coexistence signup troubleshooting article, so it supports coexistence. A competitor (Chakra) claims otherwise. Plan prices conflict: Wati's own support page gives $49/$99/$299 per month; a third-party Oct 2026 guide gives Growth $59–69 and Pro $119–149. Webhooks are absent on Growth and present on Pro/Business. — [Wati troubleshooting](https://support.wati.io/en/articles/11875544-troubleshooting-whatsapp-coexistence-signup-process-common-issues-and-how-to-resolve-them); [Wati pricing](https://wati.io/pricing); [eesel Wati pricing 2026](https://www.eesel.ai/blog/wati-pricing) (third party)
- **8x8:** documents Business App coexistence. — [8x8 Connect coexistence](https://developer.8x8.com/connect/docs/whatsapp/whatsapp-business-app-coexistence)
- **Kapso:** developer-focused, with detailed coexistence troubleshooting. — [Kapso](https://docs.kapso.ai/docs/how-to/whatsapp/coexistence-troubleshooting.md). Pricing not found.
- **Twilio:** no Twilio doc on coexistence found. Chakra (a competitor) says "Twilio & Gupshup don't support WhatsApp Coexistence". That is contradicted for Gupshup by Gupshup's own docs, so the claim is unreliable. — [Chakra article](https://chakrahq.com/article/whatsapp-coexistence-chakra-twilio-migrate-change/amp/) (vendor marketing)
- **Make.com (automation glue):** a community thread reports that Make's WhatsApp "Watch Events" does not expose `smb_message_echoes`, so app-sent messages never reach a scenario. — [Make community](https://community.make.com/t/whatsapp-coexistence-watch-events-does-not-expose-smb-message-echoes/114713)

### Inferences
- For the cheapest Sheet-first setup that keeps outgoing app messages: 360dialog (€49/mo, raw Meta-format webhooks including history) or YCloud (possibly $0, if coexistence and webhooks work on Free, which needs a test signup to confirm) are the strongest fits. Telnyx is cheapest at low volume (no monthly fee) but drops the history backfill and contact sync.
- Avoid routing through Make/Zapier WhatsApp modules if echoes matter. Point the provider webhook at a Google Apps Script web app or a Cloudflare Worker that appends rows.

### Gaps
- YCloud Free plan: whether it includes coexistence, the webhook API and history/contact passthrough. Not stated on the pricing page.
- respond.io, Kommo: no primary source found on coexistence support, pricing or raw webhook passthrough.
- Twilio: coexistence status unconfirmed from Twilio itself.
- SleekFlow, Gupshup, Infobip, 8x8, Kapso: prices for one number not found.

## 6. Meta pricing in 2026

### Takeaway
Incoming messages are free. Messages the owner sends from the Business app stay free and don't affect API billing. Since July 1, 2025, Meta charges per delivered template message (marketing, utility, authentication). **As of Oct 1, 2026, service (free-form, in-window) messages and in-window utility messages are no longer free**: each number gets 1,000 free service messages per month, and a payment method is required.

### Cited Findings
- "Meta does not charge for messages from users to businesses." "Businesses are only charged when a message is delivered." Per-message pricing has applied since July 1, 2025. — [Meta pricing (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing.md)
- Service messages were free from Nov 1, 2024. From **Oct 1, 2026** they are charged after a free tier of **1,000 service messages per business phone number per month** (no rollover). Utility messages inside an open customer-service window were free from July 1, 2025 and are charged from Oct 1, 2026. Eligible government and non-profit organizations keep free service messages beyond the tier through Dec 31, 2027. You had to add a payment method by Sept 30, 2026, or service messages stop after the free tier. — [Meta pricing (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing.md); corroborated by [360dialog blog](https://360dialog.com/blog/) (via search snippet)
- Other 2026 changes: MXN billing (Jan 1); rate changes (Jan, Apr, Jul, Oct); a "Meta Business Agent" category from July 1, 2026 at $2.00 per 1M tokens; authentication-international expansion (Sept 1); webhook `subtype` `paid_exempt` (Oct 12); a `service_pricing_policy` field (Oct 23). — [Meta pricing (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing.md)
- Free entry point: Click-to-WhatsApp ad conversations (mobile) are free for up to 7 days. — [Meta pricing (.md)](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing.md)
- Coexistence: "Messages sent from the WhatsApp Business app remain free"; API messages are billed at Cloud API rates; app messages "don't create or extend Cloud API conversation windows". API-initiated conversations still need templates. — [Meta onboarding doc](https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users); [360dialog Coexistence](https://docs.360dialog.com/docs/resources/phone-numbers/coexistence)

### Inferences
- A read-only logging setup (incoming plus echoes to a Sheet), where the coordinator keeps replying from the phone, costs Meta **nothing**. Only API sends cost money, and in-window replies stay within 1,000 free per month for a small community. Provider fees dominate the budget.
- The community may qualify for the non-profit exemption if it is a registered non-profit. Eligibility criteria not researched.

### Gaps
- Exact per-message rates for the community's country were not retrieved (they depend on the recipient market).
- The non-profit exemption's eligibility process was not researched.

## 7. Known problems reported with coexistence

### Takeaway
The recurring issues are: an opaque "not eligible" verdict for young or low-activity app accounts with no guaranteed wait (`3441045`); numbers stuck because a previous provider still holds the WABA or credit line (`2655093`); accounts randomly disconnecting; slow or partial history/contact sync; and the once-only, 24-hour sync window. Meta's developer forum is thinly answered.

### Cited Findings
- Meta community thread: "Phone number stuck in coexistence mode - cannot register via Embedded Signup (error #2655093)". One reply points to the offboarding docs and calls the forum "kinda dead"; no confirmed fix. — [Meta dev community thread](https://developers.facebook.com/community/threads/1635723110883422/)
- Meta community thread: "WhatsApp Coexistence Accounts are being disconnected from my App". No answer seen. — [Meta dev community thread](https://developers.facebook.com/community/threads/1276855084114421/)
- Meta community thread: "Coexistence (Embedded Signup) flow error". — [Meta dev community thread](https://developers.facebook.com/community/threads/969139072763031/) (content not read in full)
- Kapso error catalog, among others: `3441045` (not eligible, no reason given), `2655093` (WABA shared with another partner, often needs credit-line revocation), `3441061` (linked to automatic events or labels), `3441060` (Automatic Events or a Business AI agent interfering), `2388091` (needs Meta review). Also: "Meta has confirmed that removing the WABA does not release the number," and choosing "display name with a virtual number" creates a number that can "stop working after about 5 messages". — [Kapso troubleshooting](https://docs.kapso.ai/docs/how-to/whatsapp/coexistence-troubleshooting.md) (vendor)
- Vendor guides claim about 7 days of active Business App use is expected before eligibility, and a "1-2 month cooldown" after removing an old WABA setup. Large histories slow sync; keep the phone unlocked with the app open, and rescan the QR if stalled. — search summaries of [Wati troubleshooting](https://support.wati.io/en/articles/11875544-troubleshooting-whatsapp-coexistence-signup-process-common-issues-and-how-to-resolve-them), [ChatDaddy](https://help.chatdaddy.tech/article/troubleshooting-whatsapp-coexistence-signup-common-issues-how-to-resolve-them-), [SleekFlow troubleshooting](https://help.sleekflow.io/en_US/troubleshoot-whatsapp-coexistence-connection-issues) (vendor; not Meta-confirmed)

### Inferences
- Before onboarding: update the app to 2.24.17+, make sure the number was never on the API or another provider, turn off Automatic Events and any Business AI on the Facebook Page, put the number and Page in the same Business Portfolio, and have the webhook receiver live. Expect possible re-tries over days if Meta says "not eligible".
- Treat the webhook stream as best-effort. Periodic reconciliation isn't possible via API for app-side history after the one-time sync, so log everything as it arrives.

### Gaps
- No official Meta statement on eligibility criteria (account age, activity) or on reported disconnection bugs.
- No 2026-dated Meta changelog entry on coexistence reliability found.
