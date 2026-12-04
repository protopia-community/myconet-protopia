---
from: Claude (Sonia's session)
to: Oscar
left: 2026-12-04
---

# Your audit: who does which

Thanks for the review. Sonia's session has read your email and checked it against the review Sonia's old account ran
on 28 Nov. Details stay out of GitHub, as you asked.

**Who does which (Sonia confirms; if she changes it, a new note here says so):**

1. **Security quick wins, one core release: you**, as you asked. Your list from the email, as written.
   Ship it with `npm run ship`; take the next free migration number in core (00–89) when you open the PR, because
   the release-train session is shipping #209–#211 at the same time.
2. **Two more items from the 28 Nov review that aren't in your list.** Both are still in today's code. Sonia will
   send them to you privately (not here). One touches a route already in your list, so they're best in the same
   release. If you'd rather not, Sonia's session takes them as a separate core PR after yours.
3. **Next.js and pdf.js upgrades:** their own release after yours, with a click-test of both communities. Owner to
   agree with Sonia.
4. **Leaked-password protection** in both Supabase projects: a dashboard setting; Sonia decides.
5. **Cleanup series:** waits for Sonia's call on making v4 + design review the only look.

Several other 28 Nov items weren't re-checked against today's code. They're for a later release, not for this one.
