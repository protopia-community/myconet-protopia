# WhatsApp/Meta terms on third-party and automated software, and ban risk (as of 22 November 2026)

Method note: primary pages were read through a fetch tool that summarises pages and caps each quote at about 125 characters, so some quotes below are fragments of longer sentences. Before anything is published, re-check the exact wording on the live pages linked. Searches and fetches were run on 22 Nov 2026.

## 1. What do WhatsApp's own terms say about automated access, unofficial clients, reverse engineering, scraping and bulk messaging?

### Takeaway
Both versions of the WhatsApp Terms forbid the same things: accessing or using the service "through automated or other means" without authorisation, reverse engineering or extracting code, gaining unauthorised access, collecting users' data without authorisation, and building software or APIs that "function substantially the same as our Services". The EEA version took effect on 17 Aug 2026; the rest-of-world version has been in force since 4 Jan 2021. The Messaging Guidelines (updated 23 Sep 2026) also name "unofficial clients" and "scrape data". This is the textual reason WhatsApp Web-protocol tools (Baileys, whatsapp-web.js, WAHA, Whapi.cloud, Green API) are called "unofficial". They are reverse-engineered clients that log into an ordinary account through an interface WhatsApp never offered to third parties, and the vendors offer that client to others. Using them only to read does not remove those breaches.

### Cited Findings
- **EEA Terms of Service, effective August 17, 2026**, section "Acceptable Use Of Our Services", subsection "Harm To WhatsApp Or Our Users": "You must not (or assist others to) directly, indirectly, through automated or other means access ..." (sentence continues). The list includes:
  - "(a) reverse engineer, alter, modify, create derivative works from, decompile, or extract code from our Services"
  - "(c) gain or attempt to gain unauthorized access to our Services or systems"
  - "(e) create accounts for our Services through unauthorized or automated means"
  - "(f) collect information of or about our users in any impermissible or unauthorized manner"
  - a ban on making the Services available "over a network where they could be used by multiple devices at the same time", "except as authorized through tools we have expressly provided via our Services"
  - a ban on creating "software or APIs that function substantially the same as our Services"
  - use "in impermissible or unauthorized manners, or in ways that burden, impair, or harm us"

  Source: [WhatsApp Terms of Service (EEA)](https://www.whatsapp.com/legal/terms-of-service-eea)
- EEA Terms, enforcement: "we may take action with respect to your account, including disabling or suspending your account". Under "Termination": "we may also modify, suspend, or terminate your access to or use of our Services anytime for suspicious or unlawful conduct". "Good cause" to terminate exists "if one party violates laws, third-party rights, or otherwise breaches these Terms". — [WhatsApp Terms of Service (EEA)](https://www.whatsapp.com/legal/terms-of-service-eea)
- The fetch tool reported that the EEA Terms do not use the words "scraping", "unofficial client" or "bulk messaging". The clauses above are the nearest equivalents. — [WhatsApp Terms of Service (EEA)](https://www.whatsapp.com/legal/terms-of-service-eea)
- **Rest-of-world Terms of Service, "Effective Date: January 4, 2021"**, section "Acceptable Use Of Our Services": "You must not (or assist others to) directly, indirectly, through automated or other means, access, use, copy, ..." The list includes:
  - "(a) reverse engineer, alter, modify, create derivative works from, decompile, or extract code from our Services;"
  - "(c) gain or attempt to gain unauthorized access to our Services or systems;"
  - "(e) create accounts for our Services through unauthorized or automated means;"
  - "(f) collect information of or about our users in any impermissible or unauthorized manner;"
  - "(i) create software or APIs that function substantially the same as our Services and offer them for use by third parties in an unauthorized manner;"

  The "Legal and Acceptable Use" part also bars communications "such as bulk messaging, auto-messaging, auto-dialing". Source: [WhatsApp Terms of Service](https://www.whatsapp.com/legal/terms-of-service)
- Rest-of-world Terms, enforcement: "If you violate our Terms or policies, we may take action with respect to your account, including disabling or suspending your account", and "you agree not to create another account without our permission". Also: "We may modify, suspend, or terminate your access to or use of our Services anytime for any reason, such as if you violate the letter or spirit of our Terms or create harm, risk, or possible legal exposure". — [WhatsApp Terms of Service](https://www.whatsapp.com/legal/terms-of-service)
- **Messaging Guidelines, last updated September 23, 2026**, heading "Do not engage in adversarial behavior". Users must not "compromise user accounts, scrape data, or use unofficial clients". The guidelines also list "use unofficial clients, bulk messaging, auto-messaging, auto-dialing, or automation to harm WhatsApp or our users". Responses include "Temporarily or permanently suspending an account on our service", warnings, and restrictions on activity in chats or groups. — [WhatsApp Messaging Guidelines](https://www.whatsapp.com/legal/messaging-guidelines?lang=en)
- The page whatsapp.com/legal/business-terms is only an index. It links to "WhatsApp Terms for WhatsApp Business App" and "WhatsApp Terms for WhatsApp Business Platform" and gives no effective date. The URL /legal/business-app-terms that was tried returned 404. — [WhatsApp Business Terms hub](https://www.whatsapp.com/legal/business-terms)
- The libraries say the same about themselves:
  - whatsapp-web.js README: "This project is not affiliated, associated, authorized, endorsed by, or in any way officially connected with WhatsApp"; "WhatsApp does not allow bots or unofficial clients on their platform, so this shouldn't be considered totally safe."; "it is not guaranteed you will not be blocked by using this method." — [whatsapp-web.js on GitHub](https://github.com/pedroslopez/whatsapp-web.js)
  - Baileys README: "not affiliated, associated, authorized, endorsed by, or in any way officially connected with WhatsApp"; "The maintainers of Baileys do not in any way condone the use of this application in practices that violate the Terms of Service of WhatsApp."; "Do not spam people with this. We discourage any stalkerware, bulk or automated messaging usage." — [WhiskeySockets/Baileys on GitHub](https://github.com/WhiskeySockets/Baileys)

### Inferences
- A read-only Web-protocol bridge still breaks at least three clauses:
  - It accesses the service by automated means without authorisation (the opening words and clause c).
  - It relies on a reverse-engineered protocol (clause a).
  - The hosted vendors (Whapi, Green API) arguably offer "software or APIs that function substantially the same as our Services ... to third parties in an unauthorized manner" (clause i).
- "Read-only" lowers detection signals. It does not change whether the use is allowed.
- The EEA wording "except as authorized through tools we have expressly provided" sets the test: allowed only if WhatsApp itself provided the tool. Linked Devices exist for WhatsApp's own clients, not for third-party code.

### Gaps
- The current text and effective date of the "WhatsApp Terms for WhatsApp Business App" were not retrieved; the URL was not found. They most likely include the main Terms, but this is unverified.
- Because quotes were capped, some sentences are partial. Read the full clauses on the live pages before citing them in public.

## 2. Help Center: unofficial apps, temporary bans, automated messaging

### Takeaway
The Help Center says that using unofficial apps, or linking your account to one, breaks the Terms. It can lead to a temporary or permanent ban and to losing the ability to link devices. The only carve-out is WhatsApp's own new "Agents" feature. WhatsApp has publicly threatened legal action over automated or bulk messaging since 2019.

### Cited Findings
- Help Center article "About unofficial WhatsApp apps" (English version read; the Spanish title is "Información acerca de aplicaciones WhatsApp no oficiales"):
  - Unofficial apps are versions of WhatsApp made by third parties without WhatsApp's approval. Using them, or linking your account to them, violates the Terms of Service.
  - Named examples: GB WhatsApp, FM WhatsApp, TeleMessage, TM WhatsApp. TeleMessage is a message-archiving tool, not just a modded app.
  - Accounts may be "temporarily or permanently banned". Restrictions can include losing the ability to link devices.
  - "Connecting a third-party agent through WhatsApp's supported agent feature is different". That exception does not cover connecting your account in a third-party or unofficial app.

  Source: [WhatsApp Help Center: unofficial apps](https://faq.whatsapp.com/1217634902127718/?locale=en_US)
- The same article links to a related one, "Uso no autorizado de mensajería automática o masiva en WhatsApp" ("Unauthorized use of automated or bulk messaging on WhatsApp"). Its page (faq.whatsapp.com/5957850900902049) could not be loaded. — [WhatsApp Help Center](https://faq.whatsapp.com/1217634902127718)
- WhatsApp said that from December 7, 2019 it would take legal action against those "engaged in or assisting others in abuse that violates our terms of service, such as automated or bulk messaging". — [SecurityWeek](https://www.securityweek.com/whatsapp-will-take-legal-action-against-automated-or-bulk-messaging); [The Next Web](https://thenextweb.com/news/whatsapp-will-sue-businesses-for-abusing-bulk-messaging)
- WhatsApp's 2019 "Stopping Abuse" whitepaper says it removes over two million accounts per month for bulk or automated behaviour. This is an old figure. — [WhatsApp Stopping Abuse whitepaper (hosted by InternetLab)](https://www.internetlab.org.br/wp-content/uploads/2019/10/WA_StoppingAbuse_Whitepaper_020618-Final-1.pdf)

### Inferences
- Listing TeleMessage, a compliance and archiving tool that mirrors chats, shows that read and archive tools count as "unofficial apps", not only spam tools. That is the closest official analogue to a read-only CRM bridge.
- Losing linked devices is a realistic milder outcome. It would also break WhatsApp Web and Desktop for the community's staff on that number.

### Gaps
- The full text and date of the "Unauthorized use of automated or bulk messaging" Help Center article were not retrieved because the page timed out.

## 3. Meta's official ways to integrate business messaging

### Takeaway
The supported route is the WhatsApp Business Platform (Cloud API) through Meta or a Solution Partner. Since 2025 its "Coexistence" onboarding has let a number that already runs on the WhatsApp Business app also connect to the Cloud API. The app keeps working, and about 6 months of 1:1 history and the contacts are synced. Labels and group chats are not synced. In 2026 two more official routes appeared, the "Third-party Agents" feature and DMA interoperability, but neither gives read access to a business's existing inbox.

### Cited Findings
- **Coexistence**, from Meta's developer docs "Onboarding WhatsApp Business app users":
  - Synced:
    - "All chat messages in the most recent 6 months can be synchronized." Elsewhere the same page says "all messages sent or received within 180 days of the time when the business was onboarded onto Cloud API".
    - "All contacts with a WhatsApp number can be synchronized."
    - The sync must happen within 24 hours of onboarding, or the business must offboard and start again.
  - Not supported:
    - "Group chats will not be synchronized."
    - Labels are listed under messaging tools, which the table marks "Not supported".
    - "Existing Broadcast lists will become read-only".
    - "View once messages will be disabled for all individual (1:1) chats". Disappearing messages and live location are also turned off.
    - Calls, catalog and orders, greeting and away messages, quick replies, and Channels are not supported.
  - Requirements:
    - "The business customer must use WhatsApp Business app version 2.24.17 or higher."
    - "You must already be a Solution Partner or Tech Provider", and "You must use Embedded Signup with session logging."
    - In practice a small community goes through a partner.
  - "Embedded Signup v2 and v3 will be deprecated on October 15, 2026" (v4 is required).

  Source: [Meta for Developers: Onboarding WhatsApp Business app users](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users)
- Partner docs confirm two-way mirroring after onboarding: messages sent in the Business app show up in the partner tool and the other way round. Throughput is 20 messages per second per coexistence number. If the app is removed, the number disconnects. — [360dialog docs](https://docs.360dialog.com/partner/waba-management/whatsapp-coexistence); [Telnyx docs](https://developers.telnyx.com/docs/messaging/whatsapp/coexistence); [Wati](https://support.wati.io/en/articles/11822402-introducing-whatsapp-coexistence)
- **Third-party Agents feature (beta, 2026)**:
  - Third-Party Agents Terms, "Last Updated: August 25, 2026": 3P Agents are "built, owned, and operated by independent third-parties"; "You may connect up to five (5) 3P Agents at any time"; the Agent Provider "receives, processes, and stores your messages in an unencrypted form".
  - The terms prohibit attempts to "reverse-engineer, probe, disassemble, or otherwise attempt to discover, access" the platform.

  Source: [WhatsApp Third-Party Agents Terms](https://www.whatsapp.com/legal/third-party-agents-terms)
- Beta reports on the Agents feature: it lives in an Agents section in settings, and WhatsApp generates an API key. Agents cannot be added to groups. It appeared in Android beta 2.26.35.3 and iOS TestFlight 26.37.10.70 for a small number of users, and no general release had been announced. — [WABetaInfo](https://wabetainfo.com/whatsapp-is-rolling-out-chats-with-third-party-agents/); [9to5Mac, 7 Sep 2026](https://9to5mac.com/2026/09/07/whatsapp-will-soon-let-users-chat-with-up-to-five-third-party-ai-agents/)
- AI chatbots on the Business Platform:
  - Meta's 15 Oct 2025 update to the WhatsApp Business Solution Terms banned third-party general-purpose AI assistants from 15 Jan 2026.
  - On 4 Mar 2026 Meta replaced the ban with fees.
  - On 9 Jun 2026 the European Commission ordered interim measures: Meta must restore free access on the pre-15-Oct-2025 terms while the antitrust probe runs. Meta called this "regulatory overreach" and said it would appeal.
  - This affects general-purpose AI assistants offered to the public, not a business reading its own customer chats.

  Sources: [European Commission press release IP/26/1276](https://europa.eu/newsroom/ecpc-failover/pdf/ip-26-1276_en.pdf); [Anadolu Agency](https://www.aa.com.tr/en/europe/eu-moves-to-force-meta-to-restore-rival-ai-assistants-access-to-whatsapp/3961767); [Law Society Gazette](https://www.lawsociety.ie/gazette/top-stories/2026/june/metas-ai-rivals-must-have-whatsapp-access/); [Decrypt](https://decrypt.co/370580/eu-orders-meta-open-whatsapp-rival-ai-chatbots?amp=1&rand=52368)

### Inferences
- For "read messages on our main Business app number", Coexistence through a Meta partner is the only sanctioned route found. It covers 1:1 chats and contacts, not labels or groups. Labels would have to be rebuilt in the CRM.
- The Agents feature is a 1:1 chat between a user and an agent. Nothing found suggests it can read a business's other conversations, so it does not fit this use.

### Gaps
- Meta's own overview page for the Cloud API did not render in the fetch tool, so there is no verbatim "official way to integrate" quote from developers.facebook.com.
- Whether Coexistence is available in every country, including the EU and Turkey, was not confirmed from Meta's page.

## 4. Has Meta taken legal or technical action against WhatsApp Web-protocol API providers?

### Takeaway
No lawsuit against Baileys, whatsapp-web.js, WAHA, Whapi or Green API was found. Meta's known legal actions target malicious unofficial apps and bulk spammers. Enforcement against protocol tools happens through account bans and detection, not litigation against users.

### Cited Findings
- 2022: Meta and WhatsApp sued two Chinese companies and one Taiwanese company that ran unofficial apps used in an account takeover scheme. This was a breach-of-contract claim, after earlier cease-and-desist letters and account disables. The defendants allegedly got over one million users to compromise their own accounts and used them for commercial spam. — [Law Street Media](https://manage.lawstreetmedia.com/news/tech/meta-whatsapp-sue-chinese-companies-behind-summer-2022-whatsapp-takeover-attacks/)
- A community-maintained list claims Chat-API.com shut down after a cease and desist from WhatsApp. This is unverified, as no primary source was found. — [GitHub: whatsapp-blacklisted-providers](https://github.com/yredsmih/whatsapp-blacklisted-providers)
- 2019: WhatsApp announced legal action against automated and bulk messaging abusers (see section 2). — [SecurityWeek](https://www.securityweek.com/whatsapp-will-take-legal-action-against-automated-or-bulk-messaging)
- Technical detection, according to a vendor with a stake in the answer: Meta combines protocol fingerprinting, behavioural anomalies, reconnection storms, public endpoint correlation and multi-device inconsistency. The vendor also mentions "Mass bans after WhatsApp Web releases", citing Baileys issue #1869 without dates. PipesBot sells a Cloud API bridge, so this is biased and unverified. — [PipesBot blog, 31 Aug 2026](https://www.pipes.bot/blog/baileys-vs-whatsapp-cloud-api-ban)
- Related supply-chain risk: several 2026 OSV malware advisories flag fake Baileys forks on npm that steal session credentials or give an attacker read/write access to the linked account. — [OSV MAL-2026-4470](https://osv.dev/vulnerability/MAL-2026-4470); [OSV MAL-2026-4392](https://osv.dev/vulnerability/MAL-2026-4392)

### Inferences
- For a small community the realistic consequence is account action (a ban, or a block on linking devices), not a lawsuit.
- A self-hosted library also brings supply-chain risk: a malicious fork would hold a live session to the community's main number.

### Gaps
- No dated, primary-source report of a 2025–2026 "detection wave" against Web-protocol tools was found. Baileys issue #1869 was not read.

## 5. Ban risk for read-only, low-volume use compared with bulk sending (mostly anecdotal or vendor-sourced)

### Takeaway
Every source agrees that the risk is not zero and cannot be predicted. Bans are driven mainly by spam reports and by messaging unknown contacts at volume, so read-only use is probably at the low end of the risk range. The tools still break the Terms, and some sources report bans or linked-device restrictions without any spam. No source gives a measured ban rate for read-only use.

### Cited Findings
- WAHA's own guide "How to avoid blocking" (undated) says:
  - "Being tagged as spam a few times (5-10) will get you banned."
  - "For every message you send to someone who doesn't have your number in their contact list, they are asked if it's spam."
  - A bot "should only reply to messages that it receives".
  - Messaging too many new contacts can trigger a restriction (error 463) or a quota cap (error 475).

  WAHA's guidance is all about sending behaviour, which suggests that receiving and reading are not the main trigger. — [WAHA docs: How to avoid blocking](https://waha.devlike.pro/docs/overview/how-to-avoid-blocking/)
- The opposite view, from a vendor that sells the alternative: bans happen "Not because people are spamming". "Even a polite bot that only responds to messages still violates policy". "Meta doesn't distinguish between 'test' and 'production' at the detection level". It also concedes that low-volume personal use "might be acceptable" in some cases. — [PipesBot blog, 31 Aug 2026](https://www.pipes.bot/blog/baileys-vs-whatsapp-cloud-api-ban)
- A developer ban-avoidance guide (anecdotal, and the site also sells services) says using whatsapp-web.js or Baileys against the consumer app carries "real, non-deterministic ban risk". It adds that one account can run clean for months while another is banned within a week doing the same thing. — [checkleaked developer guide](https://whatsapp.checkleaked.cc/blog/avoid-whatsapp-ban)
- A third-party "baileys-antiban" project claims WhatsApp's machine learning flags "too perfect" activity patterns, and adds simulated typing and read delays. This is the project's own claim and is unverified. — [baileys-antiban on GitHub](https://github.com/kobie3717/baileys-antiban)
- A forum thread titled "WhatsApp account restricted on linked devices" shows that users meet linked-device restrictions. Only the title was seen and the content was not read, so this is anecdotal. — [TechEnclave](https://techenclave.com/t/whatsapp-account-restricted-on-linked-devices-wt-is-this-now/433750)
- A dev.to comment about WAHA (anecdotal): using it doesn't mean an automatic ban; it "depends entirely on how you use it". — [dev.to comment](https://dev.to/mrdiin/comment/37b1h)

### Inferences
- Risk for the use case (read messages and labels, no sending, one Business app number) is lower than for bulk sending. The main remaining triggers:
  - The protocol fingerprint of an unofficial client.
  - Reconnect storms, for example after a WhatsApp Web update or a crashed container.
  - A stale library version.
  - Linking from cloud or datacenter IP addresses.
- Even a low chance of a permanent ban is serious here. The main number holds the community's guest conversations, and the Terms say you may not "create another account without our permission". Cost of failure is high even if probability is low.
- Mitigations if the community accepts the risk anyway (inference, not tested): self-host so data does not go to a vendor, pin a well-known library release, avoid frequent re-pairing, never send, and keep a backup. Better: try a secondary number first, or use Coexistence.

### Gaps
- No quantitative ban-rate data exists in public sources. No Reddit thread or GitHub issue was found that documents read-only use over a long period, banned or not. The direct Baileys issue result (#2239) had been deleted.

## 6. EU Digital Markets Act messaging interoperability: is it an official third-party route?

### Takeaway
Yes, but only for messaging apps, not for CRMs or bots. Since November 2025 WhatsApp users in the EU can opt in to chat with users of other end-to-end-encrypted messaging services (launch partners BirdyChat and Haiket). It is a person-to-person messaging bridge. It gives no access to an account's existing chats or labels, so it does not fit a read-only CRM sync.

### Cited Findings
- Meta newsroom, 14 Nov 2025:
  - The DMA requires WhatsApp to let EU users connect with "third-party messaging services that have chosen to make their apps interoperable".
  - "third-party messaging apps must use the same level of E2EE as WhatsApp".
  - BirdyChat and Haiket are the first partners.
  - The feature is optional, off by default, and can be switched on or off.
  - Users can share messages, images, voice notes, videos and files, with groups to follow later.
  - The post does not say whether business accounts are covered.

  Source: [Meta Newsroom: Messaging Interoperability](https://about.fb.com/news/2025/11/messaging-interoperability-whatsapp-enables-third-party-chats-for-users-in-europe/)
- Coverage notes that at launch it covers 1:1 chats only, and that the partner apps are small; Haiket was waitlist-only during testing. — [Engadget](https://www.engadget.com/apps/whatsapp-enables-interoperability-with-two-other-messengers-in-the-eu-140000835.html); [Mobile Ecosystem Forum](https://mobileecosystemforum.com/2025/11/17/whatsapps-first-eu-interoperability-partners-named-but-will-birdychat-and-haiket-move-the-needle/)

### Inferences
- To use DMA interoperability, a party would have to become an interoperable messaging service under Meta's reference offer, with E2EE. Guests would then have to opt in and talk to that service. It cannot read the community's existing WhatsApp Business inbox, so it is not usable for this purpose.

### Gaps
- No 2026 update on more interoperability partners or business-account support was found. The text of Meta's DMA reference offer was not read.

## 7. Privacy and GDPR: routing guests' messages through a third party

### Takeaway
Any route puts guests' personal data (names, numbers, message content) with a processor, so the community needs a legal basis, a data processing agreement (Art. 28 GDPR), and transfer safeguards. The official Cloud API makes Meta, and any Solution Partner, a processor under signed terms. Hosted unofficial vendors (Whapi, Green API) published little on DPAs or EU hosting. Self-hosting WAHA keeps the data on the community's own server, but the Terms problem above remains.

### Cited Findings
- A German consultancy guide on Cloud API compared with self-hosted WAHA says:
  - With the official Cloud API, Meta becomes a data processor for messages sent through the API, which needs a DPA and a transfer basis such as standard contractual clauses.
  - With self-hosted WAHA, message content and session data stay on your own or rented server. You need a DPA with the hosting provider, and WAHA is not a processor.
  - Checklist for any provider: an EU data-storage region, a DPA, a sub-processor list, and a documented hosting location.

  Source: [nordflux guide](https://nordflux.de/en/guides/whatsapp-business-official-cloud-api-vs-waha-self-hosting-gdpr)
- Whapi's privacy policy describes its role as facilitating the connection between your phone and the WhatsApp API. One language version lists Hetzner as host. No DPA or EU-region commitment was found. — [Whapi privacy policy](https://whapi.cloud/privacy); [Whapi privacy policy (pt)](https://whapi.cloud/pt/privacy)
- Official partners publish DPAs, for example Wati and Infobip. — [Wati DPA](https://www.wati.io/?p=49035); [Infobip DPA](https://www.infobip.com/data-processing-agreement)
- Third-party agents: messages are handled "in an unencrypted form" by the provider. The same applies to any bridge that leaves end-to-end encryption. — [WhatsApp Third-Party Agents Terms](https://www.whatsapp.com/legal/third-party-agents-terms)

### Inferences
- A hosted unofficial vendor without a DPA is the weakest GDPR position: guests' messages go to a party with no Art. 28 contract, possibly outside the EU.
- Under MyCoNet's own rules, only what's needed should be copied into the second brain (no private messages or personal data), and guests should be told in a privacy notice that messages are processed in a CRM.

### Gaps
- Green API's DPA and hosting region were not found. GDPR points here are general guidance, not legal advice for the community's jurisdiction (for example, Turkey's KVKK if the community is based there).
