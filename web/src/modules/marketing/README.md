# Marketing

Also here: the strategy (`/marketing/strategy`, `modules/strategy`) and the content calendar (`calendar/README.md`).

What the community posts and prints, in folders. Route: `/marketing` (menu › Work). Instance migration `20270415900000`.

- **Folders** (`marketing_folders`) go one deep: a folder can hold folders, those can't. A folder is removed when it is empty.
- **Files** (`marketing_assets`): pictures, PDFs, MP4 and MOV, up to 25 MB each and 400 MB together
  (`private.marketing_has_room()`), in the private bucket `marketing`, with a little picture beside each for the list.
  `files.ts › addFile` stores each file and `addRows` saves their rows in one go (one save per file made every open page reload); it draws photos again as JPEG (an iPhone's format opens everywhere, and where it was taken is dropped);
  PNG, SVG and PDF stay as they are. A MOV, or a clip over 25 MB, becomes an MP4 that fits before it is sent (`mp4.ts`, with mediabunny, in the browser: up to 1080p, without
  where it was filmed; about three minutes at most). It needs a browser that can read and write such video: Chrome and Safari do. A smaller MP4 stays as it is, so it can still say
  where it was filmed. The server's bundle has an empty stand-in for it (`mp4-server.ts`, `next.config.ts`).
- **Who:** accepted people (`private.i_am_accepted()`) read and add, and can say an approved one was posted. Whoever added one
  and the team (admins, circle leads) change and remove it. Only the team approves. New words by someone who isn't on the team
  make it a draft again. The database decides (`private.marketing_asset_guard`); the page only hides buttons.
- **Status:** Draft, Approved, Posted (where and when).
- **Copy link** gives this page's address, for people who sign in. With **Make a public link** on (team, never a draft) it gives
  `/api/marketing/<id>.<ext>`, which anyone can open: a posting tool can fetch it. Turning it off closes the address.
- The list comes at once without files; pictures get signed addresses kept while the page is open (`files.ts › useSigned`).

## Reason and use

`reason` is why we have it, in our own words (Launch, Ask people…); `uses` is how it can be used, from a short list
(`assets.ts › USES`, and the check in the database: change both). Search finds both, and each has a filter.

## Into the posting schedule (Postiz)

Instance migration `20270417900000`. Off until the server secret `POSTIZ_API_KEY` is set; then **Schedule a post** shows on
approved files, for the team.

- **One switch** (`marketing_posting`, instance migration `20270530900000`; `plan/PostingSwitch.tsx`): automated posting is off until an admin turns
  it on in the plan, also once the key is there, and when it can't be read. Off: everything is planned and approved as usual, nothing is handed to
  Postiz (`postiz-server.ts › postingOn`), and what waited there is taken out (`takeAllOut`; the hourly look finishes what didn't work).
  Its history tells a missed post from one whose time passed while it was off (`plan/lib.ts › wasOn`). Turning it on puts the approved posts
  still ahead in the schedule (`ahead`), never what is over.
- **Channels:** only those in the Postiz group with the community's name (`postiz.ts › channelsOf`). One Postiz workspace can
  hold other people's channels: they are neither shown nor accepted.
- **Going in** (`postiz-server.ts › schedule`): written in `marketing_posts` first, then Postiz fetches the file from an address
  that ends after 15 minutes, then the post is made with the approved words. No answer after it was sent: **Not sure**, and never
  tried again by itself, so nothing goes out twice.
- **LinkedIn** gets the words without their hashtags (`postiz.ts › wordsFor`); the form says so before it goes.
- **While it waits** the words, the approval and the file stay as they are (`private.marketing_asset_keep_schedule`).
- **Coming back** (`check`): Postiz is asked when someone opens the page and a post's time has come, or an hour went by. Moved
  there, posted (with its link), refused or taken off: it shows here, and the file becomes Posted, where and when.
- **When it goes out** Postiz calls `/api/marketing/postiz/webhook` (added by hand in Postiz › Settings › Webhooks). Its notices aren't
  signed and come for every brand in the workspace, so one only makes us ask Postiz, with our key, about a post of ours that still waits
  (`heard`). Postiz doesn't repeat a notice, so the Worker also looks every hour (`/api/marketing/postiz/run`).
- **What didn't go out** (`plan/lib.ts › stand, causeOf, effects, nextDay, lostOnes`, `plan/Missed.tsx`, instance migration
  `20270529900000`): a post someone chose is *missed*, a suggestion that passed is a *gap*, and one Postiz never confirmed is *late*.
  Each says what stood in the way, which program, event or step it was for, how many days are left and the next post for the same. Dates
  never move. The team moves it (a new yes; an admin gives it with the same tap), says it was posted by hand, or lets it go
  (`marketing_missed`, through `marketing_plan_missed()`). What passed is suggested again. Over the current week and on `/order`: every
  missed post of the last two weeks, and gaps only where nothing else is planned for a program, event or step; the rest is one number.
- **Likes and views** (`readNumbers`, instance migration `20270527900000`): that hourly look also reads the numbers of posts that went
  out, every six hours in the first three days, then daily, after two weeks weekly, for 60 days; ten an hour at most (Postiz takes 30).
  Only the numbers as they stand now are kept (`marketing_post_numbers`), for the team. What a platform doesn't tell is empty, never 0.
  They show on the plan and under "What came of it", and don't count in the suggestions: an opened link and a contact do.
- A poll or question sticker on a story can't be sent through Postiz; it is added in Instagram itself.

## Words for each channel

Instance migration `20270532900000`. `caption` is for everywhere; `words` holds what one channel gets instead, and YouTube's title (`postiz.ts › wordsOn, titleOn`; `plan/ChannelWords.tsx`). A channel
without its own shows the ones for everywhere, LinkedIn without hashtags. Changing any of them takes back a yes, and none change while it waits in the schedule. A file put in at a slot of the plan starts
with the words written ahead for that video (`marketing_ideas.caption`), or its brief (`plan/lib.ts › firstWords`).

## Library

`/marketing/library` (`plan/Library.tsx`, `plan/lib.ts › library, freeDays`): finished posts that haven't gone out. No store of its own: an asset with `ready_at`, set by whoever uploads it there, by the tick on
the file, and by the database as soon as it's put in the plan. So what was missed, replaced or taken out of a day is kept. `marketing_library_put()` gives one a free day: what it was about goes along, except an
event or session, the day it was missed on counts as moved, and it needs a new yes.

- **The third post** (`people`, "From our footage"; instance migration `20270533900000`) fills itself: a finished file with `nobody` (nobody can be recognised in it, a tick on the file and in the library) is suggested
  there, approved and with words first, clips before pictures (`plan/lib.ts › spareFile`). Nobody has to be asked, so an admin's yes is enough; unticking it takes that yes back. Nothing left: a moment from the day, for
  someone here to make. A file with people in it is never suggested there; someone chooses it and asks them.

## Versions on trial

Part of the library (`plan/TrialsPanel.tsx`, `plan/trials.ts`; table `marketing_trials`, instance migration `20270534900000`). Two to six finished videos, one a day at the same hour, go to Instagram as **trial reels**: only people who
don't follow us see them (`postiz.ts › settingsFor`: `is_trial_reel`, graduation `MANUAL`, so nothing is shared with followers by itself). An admin says yes to all of them at once, for their words as they are; other words
take it back. Nothing goes while automated posting is off, and turning it on hands them over too (`postiz-server.ts › scheduleTrial`).

- **Comparing:** the hourly look keeps each version's views and likes the first time it reads them 72 hours or more after it went out (`first`), so a later version isn't behind. Most views wins; within a fifth it says it's close.
- **The best one** gets a free day in the plan for every channel and its own yes there (`marketing_trial_pick`). A post of a trial (`marketing_posts.trial_id`) doesn't make its file *posted*. Versions aren't suggested elsewhere meanwhile.
- Instagram decides whether an account may use trial reels; a refusal shows on the version.

## Posting plan

`/marketing/plan` (`plan/`), instance migration `20270519900000`. Up to three posts a day (`marketing_slots`: our assets, a video, finished footage or someone here), each with an hour and places the team can change.

- **What they are about** is worked out on each load (`plan/lib.ts › topics`, `plan`) from public events, standing sessions, our own confirmed programs and the steps of the order of
  events that have a `post_reason`. Nothing of that is stored, so it moves with the program. A retreat of someone else's is never named, and while one has the whole place nobody is invited to come by.
  That counts from its entry in the year, from a calendar event with "No other guests on these days", and while nobody has decided it yet. Our own meetings aren't suggested.
- **Videos** (`plan/Videos.tsx`, `/marketing/videos`, instance migration `20270531900000`): a standing post can be so many a week (`marketing_slots.per_week`; the videos: two), an aim and no
  promise. Each one to make has a short brief (`marketing_ideas`: what, shots, why, who or what it needs and by when to ask) and a day, or is a spare. Chosen ones count first, the plan suggests the
  rest spread over the week (`lib.ts › plan, fill`). "I can't make this one" (`marketing_idea_cant`) lets it wait with the reason and gives its day to the first spare one. One that wasn't made is
  *unmade*, never missed. The maker and the team write them. `/api/marketing/videos?week=` is a week on one page as a PDF, drawn without a library (`pdf.ts`, `brief.ts`).
- **How it fits** (`lib.ts › fits`, `words.ts`): every post says what it's part of: someone's own words (`marketing_plan.why`, or the brief's), else the step it helps, the program, the event, our week.
- **Whose posts:** "Only …'s" shows one maker's posts; a maker who isn't on the team starts with their own.
- **Chosen ones** (`marketing_plan`) stay. `topic_mark` keeps the days and hours they were planned with; when those no longer match, the post says "The plan changed" and is not handed over.
- **The yes** (`marketing_plan_yes`) is an admin's, for one post or the week at once, for the file and words as they were on the page. Changing the words takes it back.
  Films and posts from people also need "Everyone who can be recognised said yes".
- **Handing over** (`postiz-server.ts › schedulePlanned`): checks the program once more, then one post per connected place.
- **What came of it** (`marketing_results`): opened links and contacts per reason. From three posts a reason moves up or down in the suggestions (`learned`).
- `/order` shows this week's posts and the step each helps (`plan/order.ts`).

**Second brain:** not written there yet. Follow-up: a note per folder with the words and where each was posted.
