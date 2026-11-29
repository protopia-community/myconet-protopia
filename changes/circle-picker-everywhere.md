---
bump: minor
title: Every circle field shows the circles' seals
public: Choosing a circle (for a task, a meeting, an event or a place on the map) shows each circle with its seal, the same everywhere.
---
Sonia, reviewing the Operations board (28 Nov): "circles anywhere should show up with our custom icons". The task
windows got a circle list with seals in the board review; the other circle fields were still plain selects (with
emoji) or chip rows. Decision #133.

- **`CirclePicker`** is a shared v4 part now (`web/src/core/components/v4/CirclePicker.tsx`, `circle-picker.css`,
  on `/design`): a field with the chosen circle's seal, a list of every circle with its seal, keyboard arrows,
  Home/End, Enter, Escape. `size="sm"` is a compact pill for table rows and toolbars. The list sits on `<body>`, so
  tables and scrolling windows never cut it, and opens upward when there's more room. `isAllowed` keeps a circle
  visible but greyed (the map: only the circles you lead). Same values as the old selects ('' or the slug).
  `modules/m07-ops/CirclePicker.tsx` re-exports it.
- Used in: the List's Circle column (`DeliverablesTab`, which also shows seals instead of emoji when you can't
  edit), quick edit (`TaskQuickEdit`), **+ Task** (`NewTaskModal`, a circle still required), a task's settings
  (`ProjectDetailClient`, its circle chips; the lead/admin checks unchanged), meeting upload (`UploadForm`, "Let
  the assistant choose") and a meeting's review (`MeetingDetail`, both looks), the Calendar's circle list without
  v4 (`EventsClient`), a new event (`EventFormModal`, its chips) and a place on the map (`PlaceFormModal`, its
  chips; "None" for admins only).
- A suggestion's **Put it in** (`DecisionList`) mixes circles, subcircles and tasks, so it's the v4 `ComboBox`
  with each circle's seal and a search.
- Operations' board filter was already `CircleFilter` with seals; unchanged.

No migration.
