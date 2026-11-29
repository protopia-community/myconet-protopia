---
bump: patch
title: "Booking a stay: About you fits the screen, Who sees you shows your profile and who sees what, and the private link asks for a password first"
public:
  - On a laptop, "How did you hear about us?" no longer hides under Continue; when a step does go on below, Back and Continue cast a soft edge.
  - Who sees you shows your photo and your profile as members would see it, says who sees your name, your profile and your contact details, and has one box to tick if you don't want your profile shown.
  - Every booker gets an account: the private link opens on "Choose a password", in every state, so people can always come back to their stay and their profile.
---
Sonia, 29 Nov: "3rd question 'how did you hear about us?' is hidden" · "already show my photo" · "default should be 'do not
show me' unclicked, and this whole slide can be much better and descriptive".
- **Tell us about yourself** (`book.css`): the two answer boxes are three lines tall on a desktop (were 8.6em), so the
  photo, the three questions and Continue fit 1440×800. The bottom error repeats what the boxes already say, so on this
  step it's for screen readers only. When a step goes on under the pinned Back and Continue, the bar casts a soft edge
  (a scroll-driven animation; browsers without it look as before).
- **Who sees you** (`book/BookFlow.tsx`): the photo chosen on the step before (or the profile photo) in place of the
  initial; a preview of the profile (Shared or Private); three rows (Your name · Your profile · Your email, WhatsApp
  and stay) each saying who sees it; **Do not show my profile to other members**, unticked by default (same
  `answers.show_profile`, still shared unless ticked); and a line that the private link is where they make the
  account with a password.
- **Choose a password** (decision #133; Sonia: "let's go with the proposal"): `book/AccountBox.tsx` gets a `first`
  card (key badge, why, the email, one password field, Save; then "Sign in next time"). `book/StayStatus.tsx` shows it
  first for a visitor without an account who has an email, in every state; the old collapsed box after booking is gone
  (Finish booking keeps its own). The done screen: "Open it and choose a password: that's your Protopia Portal
  account, where your stay and your profile live." Uses the existing `/api/stays/link/<token>/account` (sets the
  password on the placeholder made when the link was first opened; Who sees you and the photo go to the profile).
No migration.
