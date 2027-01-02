---
bump: minor
title: A library of finished posts, and words for each channel
public:
  - Library keeps finished posts that haven't gone out. Add one without a date and give it a free day when you like; what misses its day waits there too.
  - Every channel can have its own words, and YouTube its own title. They're filled in when you add a video to the posting plan, and you can change them.
  - Videos from a phone, also MOV and big ones, are made to fit by themselves while you add them.
---
Roux (2 Jan 2027). `marketing/plan/` (`Library.tsx`, `LibraryPage.tsx`, `ChannelWords.tsx`, `PostDialog.tsx`, `lib.ts`), `marketing/` (`mp4.ts`, `files.ts`, `postiz.ts`, `postiz-server.ts`).
New dependency: `mediabunny` 1.66.8 (MPL-2.0), loaded in the browser only when a clip has to be made to fit. `npm install` before the build.
Migration: `instance/migrations/20270532900000_protopia_library.sql`, before the release and after 20270531900000.
