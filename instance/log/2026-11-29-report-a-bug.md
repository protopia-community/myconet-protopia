# 2026-11-29 — Report a bug, with a picture of the screen (core PR open)

**Who:** Sonia, with Claude. **State:** not merged, not live, migration not applied.

- **Report a bug** in the menu under your name: Something's wrong / Feature request, a picture of the visible page taken
  when it's clicked, saved to `bug_reports` + private bucket `bug-reports`; admins see them in Admin › Reports and the
  bell; each report is also a note in the second brain (`community coordination operations/reports`), without the
  picture or the name.
- **Core PR:** [regen-Tribe/myconet#197](https://github.com/regen-Tribe/myconet/pull/197) (minor, `changes/report-a-bug.md`).
  Community PR [#290](https://github.com/protopia-community/myconet-protopia/pull/290) stays a draft: Protopia gets it
  with the next core release.
- **When it arrives:** apply `20270117000000_bug_reports.sql` (dry run first, `npm run migrations:check`), then send one
  test report and mark it done (checks the note in the second brain).
- New dependency `modern-screenshot` 4.7.0. No new secret. New config key `knowledge.reportsFolder` (set in #290).
- Open: waiting on a maintainer to ship core #197 (Oscar or Sonia).
