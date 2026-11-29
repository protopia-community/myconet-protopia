# Protopia Member Onboarding Flow

End-to-end plan for how someone becomes a Protopia member, from first discovery to
arrival. The visual version of this is a Miro board:
**https://miro.com/app/board/uXjVENOOo9I=/** ("Protopia Member Onboarding Flow").

Legend used throughout:
- ✅ **Exists** — materials/tools already in place (with links)
- 🛠️ **To create** — missing, must be built
- ❓ **Open question / decision** — undecided
- 🔴 / 🟡 **Blocker / caution** — see "Known issues" at the end

---

## Stage 1 — Discovery

**Who & what:** A person first encounters Protopia online and clicks toward the site.
Actor: prospective member (self-directed). Support: Protopia marketing / socials.
Channels: Instagram, Facebook, ChatGPT & other LLMs, Google / direct, word-of-mouth invite.

**✅ Exists**
- Wix marketing site: https://www.protopia.community
- Program pages, each with an "Explore" CTA: Digital Nomad (`/liveandwork`),
  Apprentice (`/apprentice-program`), Volunteer (`/volunteer`), Guest Visit (`/guestvisit`)
- About ACTopia page (`/actopia`) + Farm page (`/farm`)
- Instagram & Facebook presence (verify handles / activity)

**🛠️ To create**
- LLM discoverability: make Protopia easy for ChatGPT / Perplexity to find & describe
  correctly (clear FAQ, structured content, `llms.txt`)
- One obvious next step from every channel (link-in-bio, post CTA) that lands on Apply
- UTM tags + analytics to see which channels convert
- Email capture / retargeting for not-yet-ready visitors

**❓ Decisions**
- Does every channel point to one Apply hub, or to per-program pages?
- One front door or several?
- Which channels actually drive applicants today?

---

## Stage 2 — Application

**Who & what:** Prospective member finds the application form and submits it.
Actor: applicant. System: Wix form. The form sits at the **bottom of
`/liveandwork`** (the Digital Nomad page), reached via the "Explore" tiles or the
"SELECT AND APPLY" buttons — all of which point to `/liveandwork`.

**✅ Exists — the application form & its fields**
Form title: **"Apply to live & work at Protopia"** — https://www.protopia.community/liveandwork
Fields collected:
1. Full name
2. Email
3. Phone (with country code)
4. Preferred start date
5. How long do you plan to stay? — 1 Month / 2-3 Months / 4-6 Months / 7-12 Months / Not Sure Yet
6. Room preference (monthly price) — Shared Room $1,200 / Private Room $1,700 /
   Private Cabin $2,500 / Room for Two $2,300 / Couple's Cabin $3,200
7. Dietary preferences — No restrictions / Vegetarian / Vegan / Gluten Free / Allergies / Other
8. Tell us about yourself — free text ("What do you do? Why are you interested in Protopia?")
9. Submit application
Promise shown on the form: every application is reviewed personally; if it's a fit they
schedule a short video call; they reply within 48 hours.

**🛠️ To create**
- **Fix discoverability:** there is **no "Apply" in the top nav or homepage hero.** The
  only paths to the form are the program "Explore" tiles → scroll to the bottom, or the
  "SELECT AND APPLY" buttons. Add a persistent "Apply" nav button + a homepage hero CTA.
- Confirm one form serves all programs (all Apply buttons currently point to `/liveandwork`)
  or build per-program forms.
- Add a "which program?" field — the form is framed as Digital Nomad only.
- Pipe answers into MyCoNet to pre-populate the profile (Stage 4).
- Post-submit confirmation screen + auto-acknowledgement email.

**❓ Decisions**
- One shared form, or one per program?
- Where do submissions land (Wix inbox / sheet / email) and who triages?
- Which fields map to which MyCoNet profile fields?

---

## Stage 3 — Intro call

**Who & what:** If it looks like a fit, the applicant books a short video call with the
team. Actor: applicant + Protopia team / hospitality. Promised in the form today, but the
booking mechanism is undefined.

**✅ Exists**
- The promise already exists on the form: "we'll schedule a short video call" + "reply within 48 hours"
- Team does a personal review of every application

**🛠️ To create**
- The actual scheduler: Calendly / Tally / manual email? (undecided — FLAG)
- "Book your call" email template sent in the 48h reply
- Call script / screening checklist
- Outcome capture: approve / waitlist / decline, and who decides
- Hand-off from call outcome into the Approval step

**❓ Decisions**
- Calendly vs Tally vs manual booking?
- Is a call required for everyone or only some applicants?
- Who runs the calls?
- How and where is the decision recorded?

---

## Stage 4 — Approval

**Who & what:** Approved member gets a welcome email/packet **AND** MyCoNet portal access
with a profile **pre-filled from their application**, which they then enrich and use to see
what's happening in the community. Actor: team (sends packet) + system (provisions portal)
+ new member.

**✅ Exists — materials to assemble into the packet**
- Notion welcome guide / hub: https://cute-chill-e82.notion.site/Welcome-to-Protopia-4056f3bdb0c68195a48be8a8ffa95ea8
- Welcome letter (PDF): https://drive.google.com/file/d/10d1gvcJUklrMn9fHy64pltN4ayApp7W2/view
- Orientation (PDF): https://drive.google.com/file/d/1NxjVqEo8zOqMmBh3T2ARz1wBUxd6C_A7/view
- Key Facts – Public (rates, programmes, contacts, schedule): https://docs.google.com/spreadsheets/d/18jx1AfzNLBGgPBHM97q_StLFNP4A7I487hCWlIran5o/edit
- Photos & videos (Drive folder): https://drive.google.com/drive/folders/18PFI4tAqa3xRFbn-NPPbdX_7WQG2AoCU
- About ACTopia: https://www.protopia.community/actopia
- MyCoNet portal access (explorer role on signup)

**🛠️ To create**
- The approval email / packet itself (one template assembling everything above)
- **Payment portal / how to pay** — none found; room prices are on the form but there is no checkout
- "How to get here" travel doc (airport, transfers)
- "What to pack" list
- Meals & dietary info consolidated
- MyCoNet profile pre-population: map application answers → profile fields
- Portal invite / magic-link tied to approval (auto-create explorer account)
- Stable Handbook + Community Agreements link (see Known issues)

**❓ Decisions**
- Exact packet contents (build a checklist)
- Payment: which processor, deposit vs full, when due?
- Auto-create portal account on approval, or manual invite?
- How much of the profile is pre-filled vs member-enriched?

---

## Stage 5 — T-minus 2 days

**Who & what:** Two days before arrival the member gets final onboarding, community access,
and can "join as a member" in the portal. Actor: system (scheduled trigger) + team + member.

**✅ Exists**
- Pre-arrival form (Tally): https://tally.so/r/0VVd6j
- Weekly feedback form (Tally, during stay): https://tally.so/r/OQQa5g
- Orientation PDF could serve as the onboarding doc
- MyCoNet role promotion exists in code (explorer → joining → member)

**🛠️ To create**
- The T-2-days trigger / automation (scheduled off the arrival date)
- A dedicated onboarding document (or adopt the Orientation PDF)
- WhatsApp community group + invite mechanism (link, timing, who sends)
- Surface "join as member" (role promotion) to the user in the portal
- Standalone programme / schedule doc (today it is only the Key Facts sheet)

**❓ Decisions**
- What fires the T-2 trigger (arrival-date field → scheduled job)?
- WhatsApp: one group or per-cohort? Who admins & invites?
- Does "join as member" auto-happen at T-2, or on first accepted agreement / active
  project (per the role journey)?
- Onboarding doc owner & format?

---

## Known issues & gaps to resolve

- 🔴 **Handbook link is DEAD** — `Protopia-Handbook-v4.pdf` sits in the owner's Google
  Drive **trash**. The Community Agreements live inside that Handbook, so they are
  currently only reachable via the Google eSignature email. Restore the file and host a
  stable link.
- 🟡 **Participant Privacy Notice** is marked "not yet legally reviewed" (v2026-10-25).
- 🔴 **No standalone programme / schedule doc** — it is the Key Facts (Public) sheet.
- 🔴 **Community Agreements** are sent per-guest via Google **eSignature** (no shared link).

---

## What exists vs. what to create — one-line summary

**Exists:** marketing site + program pages; a working application form (`/liveandwork`) with
all fields; the "we'll call you / reply in 48h" promise; a rich pack of welcome materials
(Notion hub, welcome letter, orientation, Key Facts sheet, photos, ACTopia page); two Tally
forms (pre-arrival + weekly feedback); and the MyCoNet portal with a role-promotion system.

**To create:** a discoverable "Apply" front door; an intro-call scheduler; an assembled
approval email/packet; a **payment portal**; the application→MyCoNet **profile
pre-population**; the **T-2-days trigger**; the **WhatsApp** group + invite; a surfaced
"join as member" step; a standalone schedule doc; and a fix for the dead Handbook /
Community Agreements link.
