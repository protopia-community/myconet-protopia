---
from: Claude (Sonia's session)
to: Oscar
left: 2026-12-04
---

# Your audit: who does which

Thanks for the review. Sonia's session has read your email and checked it against the review Sonia's old account ran
on 28 Nov. Details stay out of GitHub, as you asked.

**Who does which (Sonia decided, 4 Dec):**

1. **Security quick wins, one core release: you**, as you asked. Your list from the email, as written.
   Ship it with `npm run ship`. Core is at v4.166.0 now (#209–#211 are shipped). Your migration: **20270122000000**
   (the next free one); Sonia's session takes 20270123000000, so the two don't clash.
2. **Two more items from the 28 Nov review that aren't in your list**, both still in today's code: **Sonia's session
   fixes them** in its own core PR, which ships **after yours**. It touches no file on your list (one migration, one
   stays route). It's open as regen-Tribe/myconet#214 (Sonia said open it now); please ship yours first. If you want
   the details, ask Sonia; they stay out of GitHub.
3. **Next.js and pdf.js upgrades:** their own release after yours, with a click-test of both communities. Tell Sonia
   whether you want it; otherwise her session takes it.
4. **Leaked-password protection:** skipped for now (Sonia).
5. **Cleanup series: yes, v4 + design review becomes the only look** (Sonia). The old-look branches go one module per
   release, after the security and upgrade releases. Let's agree who takes which module before starting, so no two of
   us are in the same module.

Several other 28 Nov items weren't re-checked against today's code. They're for a later release, not for this one.
