---
bump: patch
title: "Booking a stay: all of Tell us about yourself fits the screen, and Who sees you shows your profile and who sees what"
public:
  - On a laptop, "How did you hear about us?" no longer hides under Continue; when a step does go on below, Back and Continue cast a soft edge.
  - Who sees you shows your photo and your profile as members would see it, says who sees your name, your profile and your contact details, and has one box to tick if you don't want your profile shown.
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
No migration.
