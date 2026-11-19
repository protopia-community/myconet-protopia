# Orientation review: the first few visits

How well does the redesign help someone who has just been invited, or is back for the second or third time,
understand where they are and what to do next? This review answers that and proposes changes to make before
each v4 release ships.

Reviewed 19 Nov 2026, against:
- the clickable prototype `design/redesign-prototype/app.html` (sample data, every "View as" role, desktop and phone);
- its rules in `index.html`, and the v4 section of `DESIGN-SYSTEM.md`;
- today's app (`AppSideNav`, `AppTopBar`, `/home`, `/join`, the sign-up redirect in `app/auth/callback`);
- `LEXICON.md` (branch `claude/sad-blackwell-8bb273`) and `instance/onboarding/onboarding-flow.md`.

Words on screen follow `LEXICON.md`. Two names in the prototype menu, **About Protopia** and **Amenities & tools**,
aren't in the lexicon yet (it still says Blueprint, Accommodation and Resources). Add them to the lexicon before
the menu release.

**To click through the proposals:** open `app.html`. In the prototype bar, set **Orientation** to
"+ orientation proposals", then try **First visit** and **Returning visit**. Each new piece has a dashed outline
labelled with its number here (O1, O2…). Sample data only.

---

## The short version

The redesign is calmer and much clearer than today's app: plain names, no module numbers, one green next step.
But it was designed in a **full state**: Maya, the sample joining member, already has four tasks, a circle and a
team on her first day. Nobody new has any of that. So the screens a newcomer actually sees (empty lists, locked
pages, the first open of the assistant) haven't been designed yet. And the joining story says two different
things about when you become a joining member.

### Top 5 changes

1. **Fix the joining story (O1).** The explorer's next step says "A circle lead answers within a week", but
   sending the application makes you a joining member at once. Today's app makes you wait for an admin. And at
   Protopia, most people are already approved (application form, call) before they get an invite. Pick one rule,
   then say it the same way everywhere.
2. **A welcome that says what this place is (O2).** The first screen says "Hey Maya, welcome home" and nothing
   else. Add a one-time welcome card: what the portal is for, who invited you, and that looking around breaks nothing.
3. **Show the journey inside the next step (O3, O4).** Today's menu has an "Explorer → Joining → Member" box; the
   redesign drops it. Put a three-step marker in the green next-step card, and add a short "Getting started"
   checklist (5 items, ticked by what people really do) for explorers and joining members.
4. **Locked pages say what they are, why they're closed and how to open them (O5).** And don't lock
   Amenities & tools for explorers: at Protopia, they're people deciding whether to come and live here.
5. **Design the empty day-one screens (O6).** Every empty list says what will appear there and how to get the
   first one, with a link. Add a "first visit" state to the prototype so these get designed and reviewed.

---

## How a newcomer moves through it today (in the prototype)

**First visit after the invite.** Today, signing up sends people to `/profile/edit`, then `/home`, a long explainer
page. In the redesign they land on **My dashboard**: "Hey Maya, welcome home", a green "Start joining" card, a big
project card, an event, then (on a phone, two screens down) "Start here", "Open proposals" and "Your circles". The
same "Start joining" shows three times on one desktop screen (menu, card, Start here). Nothing says what Protopia
or the portal is. The bell has a red dot, for things an explorer can't act on.

**Looking around.** The menu groups (You, Community, Working together, Admin) have no explanation. Amenities &
tools, Agreements and Meetings are greyed out with a lock and no reason. Opening one shows "This opens when you
join. Agreements is for joining members and members", without saying what Agreements is. "Read the Blueprint"
opens a page titled "Blueprint", although the menu calls it About Protopia.

**Joining.** Three clear steps. Sending makes you a joining member at once, with a toast. The dashboard then shows
four tasks and a circle you don't have yet in real life.

**Second and third visits.** The dashboard looks the same each time. Nothing says what changed since last time;
the bell is the only place.

**Becoming a member.** A toast: "Jonas accepted. You're a member now." Nothing says what that unlocked.

**Phone.** The tab bar names only the page you're on; the other four are icons alone. About Protopia, the page a
newcomer most needs, is behind the menu button.

---

## What good practice says (and what it means here)

- **Skip the tour; make the screen explain itself, and help in context.** In NN/g's test of 70 people on four apps,
  those who read the swipe-through tutorial did no better than those who skipped it (91% vs 94% task success) and
  found the tasks harder. NN/g recommends contextual help ("pull revelations") over upfront tours.
  [NN/g, mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/) ·
  [NN/g, mobile app onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/)
  → *No tour or coach marks in MyCoNet. Put the explanations in the page itself: welcome card, page subtitles,
  empty states, locked pages.*
- **Coach marks get dismissed unread.** People close instruction overlays fast, so they must be short and
  scannable; a series of them gets skipped. Tour completion falls sharply with length (about 7 in 10 finish a
  3–4 step tour, far fewer at 7 steps).
  [NN/g, instructional overlays](https://www.nngroup.com/articles/mobile-instructional-overlay/) ·
  [Chameleon, 15 million tour interactions](https://www.chameleon.io/blog/product-tour-benchmarks-highlights) ·
  [Userpilot on tooltip overload](https://userpilot.com/blog/?p=5953)
  → *At most one hint at a time, only where the person is, and never again once seen.*
- **Progressive disclosure: show what people need now, the rest later.** It improves learnability, efficiency and
  error rates. [NN/g, progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) ·
  [Appcues, progressive onboarding](https://appcues.com/blog/user-onboarding-best-practices)
  → *An explorer doesn't need open proposals or a task board on day one; a member does.*
- **Checklists: short, tied to real actions, with visible progress.** Appcues: short and focused on high-value
  actions, ticked by the action itself (not by visiting a page). Circle runs a "Welcome checklist" in a Start here
  space and reports that members who finish one come back more and stay longer (vendor data). Discord's Server
  Guide gives each new member a welcome sign from the admins, 3–5 "new member to-dos" and resource pages.
  [Appcues, checklist best practices](https://docs.appcues.com/checklist-best-practices) ·
  [Circle, community onboarding](https://circle.so/blog/community-onboarding) ·
  [Discord, Server Guide](https://support.discord.com/hc/en-us/articles/13497665141655)
  → *A 5-item "Getting started" list for explorers and joining members, with the next step always the first
  unticked item.*
- **Empty states teach.** NN/g: an empty state should show the system's status, help people learn what goes there,
  and give a direct path to the key task; a blank screen makes people wonder if it's broken.
  [NN/g, empty states in complex applications](https://www.nngroup.com/articles/empty-state-interface-design/)
- **A welcome moment that leads to value, not to features.** Intercom: onboarding's job is to get people to the
  moment the product's value is clear, not to show where features are; welcome with something real to do.
  Discord and Circle both put a short, personal welcome from the community's own people first.
  [Intercom, first impressions](https://www.intercom.com/blog/product-tours-first-use-onboarding/) ·
  [Circle](https://circle.so/blog/community-onboarding)
  → *Welcome in the community's voice, name the person who invited you, and point to one real thing.*
- **Locked: show it, and say why and how to open it.** Hiding a feature hurts discoverability; disabling it
  without a reason frustrates. When someone opens a locked feature, explain why, how to unlock it, and keep it
  findable. [Smashing, hidden vs disabled](https://smashingmagazine.com/2024/05/hidden-vs-disabled-ux/)
- **Returning visits: one place to catch up.** Slack turned its notification feed into "one place to catch up":
  everything that happened while you were away, sorted into what needs you, what can wait and what can be cleared.
  [Slack, Activity triage](https://slack.com/intl/en-gb/blog/news/slack-activity-triage-for-notifications)
  → *A short "Since you were last here" block on My dashboard, not just a bell dot.*
- **Phone: label every icon; don't hide the main places.** NN/g: navigation icons need visible labels at all
  times; hidden navigation (behind a menu button) is found far less often.
  [NN/g, icon usability](https://www.nngroup.com/articles/icon-usability/) ·
  [NN/g, hamburger menus](https://www.nngroup.com/articles/hamburger-menus/)

Reference products, briefly: **Linear** and **Notion** skip tours and use a short getting-started checklist or
template; Notion asks one question about what you'll use it for and rearranges itself
([Appcues teardowns](https://www.appcues.com/blog/the-10-best-user-onboarding-experiences)). **Slack**: one
catch-up place. **Discord**: welcome sign + to-dos + resource pages. **Circle**: welcome checklist in a Start here
space, plus a personal welcome.

---

## The problems, ranked, and what to change

Each proposal says where it goes, who sees it, the exact words, whether it needs new data, and which v4 release
it belongs to. "Release 1" is v4.39.0 (tokens, being pushed now); "Step 1–7" are the numbered releases in
`DESIGN-SYSTEM.md` › v4 (1 components, 2 shell and menu, 3 My dashboard, 4 About, 5 Amenities & tools, 6 Admin,
7 remaining modules).

### O1 · The joining story contradicts itself — blocker

**Screens:** My dashboard (explorer next step), Join step 3, About › Joining & leaving, today's `/join`.

| Where | Says |
|---|---|
| Explorer next step | "Tell us who you are. A circle lead answers within a week." |
| Join step 3 | "A circle lead answers within a week." |
| After "Send application" | toast "Application sent. You're a joining member." (role changes at once) |
| About › Joining & leaving, and the lexicon | "You become a joining member when you apply" |
| Today's app (`m05-join`) | You stay an explorer until an admin accepts; then joining |
| Protopia's plan (`onboarding-flow.md`) | People apply on the website and have a call **before** they're invited to the portal |

So a newcomer is told to wait, then isn't made to wait; the code does the opposite; and at Protopia, many people
arriving by invite have already been accepted, yet the portal asks "Why Protopia?" again.

**Decision for you (Sonia):** pick one of these and I'll word everything to match.
- **A. Joining member when you apply** (the approved lexicon). Remove "A circle lead answers within a week".
  Needs a core change in `/join`: sending sets `joining` (today it waits for an admin).
- **B. Joining member when a circle lead accepts** (today's code). Then add the "waiting" state below and change
  the lexicon and About text.
- **Plus, for both:** a core config switch for communities that accept people before inviting them
  (`join.acceptedBeforeInvite: true` in `instance/config.jsonc`, on for Protopia). An invite then creates a
  **joining member** straight away, and `/join` becomes "Finish joining": only the Blueprint step and what you'd
  like to give, pre-filled from the application when that link exists.

**Words (option A):**
- Explorer next step: **Start joining** / "Three short steps: who you are, what you'd like to give, and our Blueprint."
- Join step 3, under the checkbox: "You're a joining member as soon as you send this."
- Toast after sending: "Application sent. You're a joining member." (then O11's welcome card)

**Words (option B), extra state "applied, waiting":**
- Next step: **Your application is with the circle leads** / "{Inviter} and the circle leads read every
  application. You'll hear back here and by email." No button; secondary link "Open About Protopia →".
- Join page for that person: "Application sent · {date}". Show what they wrote, read-only.

**Words (accepted before invite):**
- Next step: **Finish joining** / "You're already accepted. Read the Blueprint and tell us what you'd like to give."

Who sees it: explorers (and, with the switch, newly invited joining members). Data: none for A; for B the
`applications.status` that exists. The pre-fill from Protopia's website form is community work (Stage 4 of
`onboarding-flow.md`). Release: wording now, in the prototype and lexicon; the flow change in **Step 7** (Join is a
remaining module), or earlier as its own core release, since it's a behaviour change, not a look.

### O2 · No welcome; nothing says what this place is — high

**Screen:** My dashboard, first visit. Today's `/home` at least says "This is the portal for {community}"; the
redesign drops `/home` and the dashboard says only "Hey Maya, welcome home", to someone who hasn't joined.

**Change:** a one-time **welcome card** above the next step, for explorers (and for anyone the first time they open
the portal). White card, drawing on the left (the illustration rules already reserve drawings for "welcome screens").

> **Welcome to Protopia**
> This is Protopia's member portal. It's where we plan our work, make decisions together and get to know each other.
> Lena Fischer invited you. Look around: you can read almost everything, and nothing you do breaks anything.
> [Open About Protopia →] [Got it]

- Greeting by role: explorer "Hey Maya, welcome to Protopia"; joining member and up "Hey Maya, welcome home".
- The two buttons are secondary (white and quiet), so the green next step stays the only green on the screen.
- The first paragraph comes from the community (a short config text, falling back to the Blueprint's purpose).
- "Lena Fischer invited you" only when the invite is known.

Who: first visit, every role; explorers until dismissed. Data: **needs data** to remember "Got it" across devices
(see D2; the prototype uses the browser's memory) and to know who invited whom (D1: I couldn't find where the
invite is stored in today's code). Release: **Step 1** (a `WelcomeCard` component) and **Step 3** (My dashboard).

### O3 · The next step doesn't show the journey, and repeats itself — high

**Screens:** menu, My dashboard. Today's menu has a journey box (Explorer → Joining → Member, with what to do next);
the redesign removes it. Meanwhile the explorer's desktop dashboard shows "Start joining" three times.

**Change:**
- Inside the green next-step card, for explorers and joining members, a three-part marker:
  **Explorer · Joining member · Member**, with the current one filled and a line "Step 1 of 3".
- Under the marker, the reason, in one line: explorer "Joining lets you offer help on projects and ask to join a
  circle."; joining member "Members vote in Governance and earn badges."
- On **My dashboard**, hide the next-step button in the menu (the card is already on the page). Keep it on every
  other page, as now.
- Explorer dashboard: drop the "Start joining" row from Start here (O4's checklist replaces Start here).

Who: explorers and joining members. Data: none (role and agreements exist). Release: **Step 1** (`NextStep`
component gets a `journey` option), **Step 2** (menu), **Step 3** (dashboard).

### O4 · No "getting started" list; the next step jumps around — high

**Screen:** My dashboard, right column ("Start here" today, explorers only).

**Change:** a **Getting started** card for explorers and joining members. Five items, each ticked by doing the real
thing, with progress ("2 of 5"). The card goes away when all five are done or when someone becomes a member.

| Item | Small line | Ticked when | Data |
|---|---|---|---|
| Read About Protopia | How we live, the land, what it costs | they open About Protopia | needs D2 |
| Add a photo and a few lines about you | So people know who they're meeting | profile has a photo and a bio | exists |
| Start joining | Three short steps | application sent | exists |
| Say you're coming to an event | {next event}, {date} | first RSVP | exists (`event_rsvps`) |
| Your first agreement | Offer to help on a project | first agreement accepted | exists |

Today's sign-up sends people straight to `/profile/edit` before they've seen anything. With this list, sign-up can
land on My dashboard and the profile becomes item 2. That also makes today's profile completion bar in the top bar
unnecessary.

Who: explorers, joining members. Release: **Step 3**. Change the sign-up redirect in the same release.

### O5 · Locked items don't explain themselves, and the wrong things are locked — high

**Screens:** menu (lock icon, no reason), locked page ("This opens when you join…"), Amenities & tools.

**Change, menu:**
- A locked item keeps its lock and gets a hover and screen-reader text: "Opens when you're a joining member".
- Unlock **Amenities & tools** for explorers to read (the map, the places, what's shared). Only booking and borrowing
  wait: a line at the top, "Booking opens when you're a joining member.", and the Book / Borrow buttons say so when
  pressed. At Protopia, explorers are people deciding whether to live here; this is what they most want to see.
  Today's app also lets visitors read most pages and only gates taking part.

**Change, locked page** (one template, three parts): what it is, why it's closed, how to open it.

> **Agreements**
> **What it is:** An agreement is an offer to help on a project: what you'll give, and what you'd like back. When
> a project's lead accepts your first one, you're a member.
> **Why it's closed:** Agreements are between people who've joined. As an explorer, look around first.
> **How to open it:** Start joining. It's three short steps.
> [Start joining →]

> **Meetings**
> **What it is:** Each meeting leaves notes: a summary, the decisions and the action items. The assistant files
> them in the second brain.
> **Why it's closed:** Meeting notes name people and plans, so they're for joining members and members.
> **How to open it:** Start joining. It's three short steps.
> [Start joining →]

For a joining member on a members-only action (voting), the prototype already does this well: "Members vote.
You'll vote once your first agreement is accepted." Keep it.

Who: explorers (and joining members for member-only actions). Data: none. Release: **Step 1** (`LockedState` as
a variant of `EmptyState`), **Step 2** (menu text), **Step 5** (Amenities for explorers), **Step 7** (each module).

### O6 · The day-one screens are empty, and weren't designed — high

**Screens:** My dashboard (Your tasks, Your circles), Agreements (yours), Amenities & tools › My bookings, Members
search, Calendar, your own profile (offers and requests). The prototype's sample data fills them, so their empty
form ("No tasks with this status.") is all a newcomer will get.

**Change:** every empty list says what goes there and how to get the first one, with a link. Drawing only for the
big ones (rule 7).

| Where | Title | Line | Link |
|---|---|---|---|
| Your tasks | No tasks yet | Tasks come from projects you help on. Offer to help on one, and its lead adds you. | See projects → (Operations) |
| Your circles | You're not in a circle yet | A circle looks after one part of life here, like food or water. Ask to join one that fits you. | See all circles → |
| Agreements › Yours | No agreements yet | An agreement is how you offer to help on a project. Your first accepted one makes you a member. | See projects → |
| My bookings | No bookings yet | Book a room or a space, or borrow a tool. | Open Amenities & tools → |
| Your offers (own profile) | Add what you can give | People look here when they need a hand, like "Carpentry" or "Weekend childcare". | + Add offer |
| Your requests (own profile) | Add what you're looking for | Say what would help you, like "A lift to the market". | + Add request |
| Members search, no results | Nobody matches "{text}" | Try a skill, like "carpentry", or a circle. | See all members → |
| Calendar, nothing coming | Nothing on the calendar yet | Circle meetings and events show up here when they're planned. | (none) |

Also add a **"first visit" data state** to the prototype (done in the variant) so these get designed and reviewed
with real emptiness.

Who: everyone, mostly newcomers. Data: none. Release: **Step 1** (`EmptyState` with title, line and link slots),
then each module's own release.

### O7 · The menu groups and pages don't say what they're for — medium

**Screens:** menu, page headers.

**Change:**
- Under each group label in the menu, for explorers and joining members only, one quiet line (11px, `--ink-4`).
  The earlier menu proposal had these; the prototype dropped them.
  - Community: "Who we are and what's here"
  - Working together: "How we plan, agree and decide"
  - Admin (circle leads and admins already know it): no line.
- Every page header's subtitle says in one sentence what the page is for, for everyone. Most already do (Members,
  Circles, Meetings). Missing:
  - Operations: "Every project and task, by where it's at. Open a project to see who's on it and offer to help."
    (keep the counts after it)
  - Governance: "Proposals the community is deciding on. Each one gets four checks."
  - Calendar: keep, it's good.
  - Agreements: "Offers to help on projects: what people give and get back."

Who: group lines for explorers and joining members; subtitles for everyone. Data: none. Release: **Step 2**
(menu), **Step 7** (page headers, as each module is restyled).

### O8 · About Protopia is hard to reach first, and its name changes on the way — medium

**Screens:** Start here ("Read the Blueprint" opens a page titled "Blueprint" while the menu says "About Protopia");
the phone tab bar (no About); sample text that still says "Our place".

**Change:**
- One name: the menu item, page title and every link say **About Protopia**. Inside the page, "the Blueprint" is
  the document it's built from ("Edit Blueprint" for leads). Fix the sample's "shared through Our place" to
  "Amenities & tools".
- Phone tab bar for explorers and joining members: **Dashboard · About · Members · Calendar · Menu** (About instead
  of Operations). Members and up keep Operations.
- On a phone, put the Getting started card (O4) directly under the next step, above the big project card.

Who: explorers, joining members. Data: none. Release: **Step 2** (tabs), **Step 4** (About).

### O9 · Phone: four of the five tabs have no label — medium

**Screen:** phone tab bar. Only the active tab shows its name; the design note says "the bottom bar names it", but
only for where you are, not where you could go.

**Change:** a short label under every tab icon (11px): Dashboard, Operations (or About), Calendar, Members, Menu.
The active tab is bold and black instead of a black pill. Who: everyone on a phone. Data: none. Release: **Step 2**.

### O10 · The assistant doesn't introduce itself — medium

**Screen:** the assistant panel. On first open, it shows someone else's conversation ("What did Food & land decide
last week?") and is subtitled "Reads the second brain", a phrase a newcomer can't know.

**Change:**
- Subtitle: "Answers from Protopia's notes".
- First open, an introduction instead of a sample chat:
  > Hi Maya, I'm the assistant. I answer questions from Protopia's notes: the Blueprint, meeting notes and
  > decisions. I link the note each answer comes from. I only see what you're allowed to see, and if I don't know,
  > I ask a lead for you.
- Then 3–4 suggested questions as chips. Explorer and joining member: "What's a normal day like?", "How does joining
  work?", "What does it cost to live here?", "Who should I talk to first?". Member and up: "What did my circles
  decide this week?", "What's waiting for me?".
- **Do** tab, explorer: "Do opens when you join. Then I can do things for you, like say you're coming to an event or
  add a task, with your permissions. I always ask first, and you can undo it."
- First few visits, the round assistant button shows a label: "Ask the assistant".

Who: first open, every role. Data: none (the intro shows while the chat is empty); the suggested questions are
community words (config). Release: **Step 2** (the panel is part of the shell).

### O11 · Moving up has no moment — medium

**Screen:** My dashboard after becoming a joining member or a member. Today: a toast only.

**Change:** next time My dashboard opens after the role changes, a card at the top (drawing, "Got it" to close):

> **You're a joining member**
> Thanks for joining, Maya. You can now offer to help on projects and ask to join a circle. One accepted agreement
> makes you a member.

> **You're a member now**
> Jonas accepted your agreement on Seed library. You can now vote in Governance and earn badges. Welcome home.

Who: anyone whose role just changed (also project lead and circle lead: "You're a circle lead for Food & land.
You can now answer applications and move this circle's projects."). Data: **needs D2** (the last role they saw),
to show it once even if the change happened while they were away. Release: **Step 3**.

### O12 · A person to ask — medium

**Screen:** My dashboard (explorer, joining member). Today's `/join` offers a "buddy"; the redesign has no named
person. Communities feel personal through people, and Protopia's plan relies on a hospitality team.

**Change:** a small card in the right column: **Your person to ask** · Lena Fischer · "Invited you · Care circle lead" ·
[Send a message →] (to their profile). Falls back to the circle lead of the first circle the person joins, then to a
contact named in config ("hospitality"). Who: explorers and joining members. Data: **needs D1** (who invited whom).
Release: **Step 3**.

### O13 · Second and third visits: nothing says what changed — medium

**Screen:** My dashboard, returning visit. Only the bell dot says something happened.

**Change:** under the greeting, a short **Since you were last here** block (only if something happened; at most 3
lines; "See all" opens the bell list):

> **Since you were last here** · Tue 17 Nov
> Jonas accepted Aiko's agreement on Seed library · Meeting notes from Food & land are in · Tool shed rules: 3 days
> left to vote

Order: what needs you first (a vote, an answer), then news. Who: everyone, from the second visit. Data: **needs D3**
(when they were last here); the items come from dates that exist (proposals, meeting notes, agreements, events,
new members). Release: **Step 3**.

### O14 · Explorers see things they can't act on — low

**Screens:** bell (red dot on day one), My dashboard "Open proposals" for an explorer, "Your circles" when they
have none.

**Change:** for explorers, the bell only shows things for them (welcome, application, events); no red dot on day
one. On the explorer dashboard, swap "Open proposals" for "Coming up" (the next three events) and hide "Your circles"
until they're in one (O6 covers the empty case for joining members). Data: none. Release: **Step 3**.

---

## Which need new data

Most of this is words and layout on data that already exists. Four things need storage:

| | What | Smallest version | Used by |
|---|---|---|---|
| **D1** | Who invited whom | `user_profiles.invited_by uuid` set at sign-up from the invite link (CLAUDE.md says invites are tracked; I couldn't find where in code — check first) | O2, O12, Join step 1 "Who invited you?" |
| **D2** | What each person has seen | `user_profiles.seen jsonb` (own row only, RLS like the rest of the profile): `{ welcome, about, assistant_intro, role_seen }` | O2, O4 (About tick), O11 |
| **D3** | When they were last here | `user_profiles.last_seen_at timestamptz`, updated at most once an hour on page load | O13 |
| **D4** | Join mode for communities that accept people first | config switch `join.acceptedBeforeInvite` (no database) | O1 |

D2 and D3 could be one migration. Until then, the browser's own storage is an acceptable stopgap for D2 (a hint may
show again on a new device), not for D3.

**Second brain check.** None of this creates community knowledge: what someone has seen and when they were last
here is personal UI state, never written to the second brain or `agent_actions`. The welcome text and the
"what it costs / a day here" answers the assistant gives come from the Blueprint, which already lands in the second
brain (`blueprint/README.md`). Assistant questions it can't answer already go to leads ("Answer once").

## Core or only Protopia

Everything above is **core** (every community has newcomers), with these **community** parts in
`instance/config.jsonc`: the welcome paragraph, the fallback "person to ask", the suggested assistant questions, and
`join.acceptedBeforeInvite` (on for Protopia). Pre-filling the profile from Protopia's website application is
Protopia-only work (Stage 4 of `instance/onboarding/onboarding-flow.md`).

## Mapped onto the release plan

| Release | Orientation work | New data |
|---|---|---|
| Release 1 · v4.39.0 tokens (now) | Nothing blocks it. Before it ships, fix the words in the prototype and lexicon (O1 wording, O8 names, "yellow box" → "green card" in Join) | — |
| Step 1 · components | `NextStep` with a journey option (O3); `EmptyState` with title, line, link (O6); `LockedState` with what / why / how (O5); `WelcomeCard` with Got it (O2, O11) | — |
| Step 2 · shell and menu | Group lines (O7); lock reasons, Amenities readable by explorers (O5); next step hidden on dashboard (O3); tab labels and About tab (O8, O9); assistant intro, subtitle, button label (O10); quieter bell for explorers (O14) | — |
| Step 3 · My dashboard | Welcome card (O2); journey (O3); Getting started (O4); empty tasks and circles (O6); moving-up card (O11); person to ask (O12); since you were last here (O13); explorer layout (O14); sign-up lands here | D1, D2, D3 (one migration) |
| Step 4 · About {community} | One name everywhere; "Start joining" on the page for explorers stays (O8) | — |
| Step 5 · Amenities & tools | Readable by explorers, booking waits (O5); My bookings empty state (O6) | — |
| Step 6 · Admin | Applications show who invited them (D1); accepting triggers the joining welcome (O11) | D1 |
| Step 7 · remaining modules | Join flow per your O1 decision; locked pages per module (O5); page subtitles (O7); empty states (O6) | D4 (config) |

If D1–D3 aren't ready for Step 3, ship O2, O4 and O11 with the browser's memory and the parts that don't need the
inviter, and leave O13 for a follow-up.

## Your calls

1. **O1:** joining member when you apply (A) or when a circle lead accepts (B)? And turn on "accepted before invite"
   for Protopia?
2. **O5:** open Amenities & tools to explorers for reading?
3. **O8:** About instead of Operations in the explorer's phone tab bar?
4. **Data:** one migration for D1–D3 in Step 3, or start with the browser's memory?
5. **Lexicon:** add "About {community}" and "Amenities & tools", and "Getting started", "Since you were last here",
   "person to ask".

## Sources

- NN/g: [Mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/) ·
  [Mobile app onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/) ·
  [Onboarding tutorials examples](https://www.nngroup.com/articles/onboarding-tutorials/) ·
  [Instructional overlays and coach marks](https://www.nngroup.com/articles/mobile-instructional-overlay/) ·
  [Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) ·
  [Empty states in complex applications](https://www.nngroup.com/articles/empty-state-interface-design/) ·
  [Empty states, video](https://www.nngroup.com/videos/empty-states-in-application-design-guidelines/) ·
  [Icon usability](https://www.nngroup.com/articles/icon-usability/) ·
  [Hamburger menus](https://www.nngroup.com/articles/hamburger-menus/)
- Appcues: [User onboarding best practices](https://appcues.com/blog/user-onboarding-best-practices) ·
  [Checklist best practices](https://docs.appcues.com/checklist-best-practices) ·
  [The 10 best user onboarding experiences](https://www.appcues.com/blog/the-10-best-user-onboarding-experiences)
- Userpilot: [Tooltip overload](https://userpilot.com/blog/?p=5953) ·
  [Everybody hates product tours](https://userpilot.com/blog/?p=4372)
- Chameleon: [Product tour benchmarks](https://www.chameleon.io/blog/product-tour-benchmarks-highlights)
- Intercom: [First-use onboarding](https://www.intercom.com/blog/product-tours-first-use-onboarding/)
- Smashing Magazine: [Hidden vs disabled in UX](https://smashingmagazine.com/2024/05/hidden-vs-disabled-ux/)
- Slack: [Activity triage](https://slack.com/intl/en-gb/blog/news/slack-activity-triage-for-notifications)
- Discord: [Server Guide](https://support.discord.com/hc/en-us/articles/13497665141655) ·
  [Welcome Screen → Community Onboarding](https://support.discord.com/hc/en-us/articles/360043913591)
- Circle: [Community onboarding](https://circle.so/blog/community-onboarding)

Vendor sources (Appcues, Userpilot, Chameleon, Circle) report their own data; the NN/g findings are the strongest
evidence here, and they point the same way: explain in place, keep it short, no tours.
