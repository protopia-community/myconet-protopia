# Forward Protopia's payment emails to the team inbox

**For:** Alban (protopiacr@gmail.com), or an assistant agent connected to that Gmail.
**Goal:** every email that says a guest paid Protopia also lands in **protopiaregenhood@gmail.com**. An agent
there reads them and ticks the payment off on the right stay in the portal, so nobody has to check by hand.

Only emails about money **coming in** for Protopia. Nothing else from your inbox is sent, and you keep your copy.

---

## Step 1 — Add the team inbox as a forwarding address (once, by hand)

Gmail asks the receiving inbox to confirm, so this step needs a person (an agent can't do it).

1. In Gmail on a computer, open **Settings** (gear icon) → **See all settings** → **Forwarding and POP/IMAP**.
2. Click **Add a forwarding address**, type `protopiaregenhood@gmail.com`, then **Next** → **Proceed** → **OK**.
3. **Tell us** (Sonia). We open the confirmation email Gmail sends to protopiaregenhood and click the link.
4. Back in that settings tab, refresh. Leave **Disable forwarding** selected. That's right: we don't want all
   your mail, only the emails picked out by the filters below.

## Step 2 — Wise (the main one)

1. In the Gmail search bar, paste:

   ```
   from:(wise.com) subject:(received OR "sent you")
   ```

2. Click the **Show search options** icon at the right of the search bar, then **Create filter**.
3. Tick **Forward it to** and choose `protopiaregenhood@gmail.com`.
4. Click **Create filter**.

From now on each Wise "You received…" or "… sent you …" email is forwarded the moment it arrives.

## Step 3 — If you use other payment methods

Do the same as Step 2 (search → Create filter → **Forward it to** protopiaregenhood@gmail.com), one filter for
each way guests pay you:

- **PayPal:**
  ```
  from:(service@paypal.com) subject:("sent you" OR "received" OR "got money")
  ```
- **Revolut:** it may not email you when money comes in. If you get one, make a filter from its sender and subject;
  if not, tell us and we'll find another way.
- **Anything else** (a bank, Stripe, Wix payments, cash apps…): open one of its "you received a payment" emails, note
  the sender address and a few words that are always in the subject, and make a filter with them. Or just send us the
  sender and the subject and we'll write the search for you.

Your PayPal or Revolut may also carry personal payments. That's fine: the agent only keeps a payment when it matches a
stay booked at Protopia (the guest's name, the amount, the reference), and ignores everything else.

## Step 4 — Tell us which ways you set up

A one-line message is enough, e.g. "Done: Wise and PayPal." Then we switch the reader on for them.

---

## For an assistant agent connected to this Gmail

> Task: set up Gmail filters in this account that forward incoming payment notifications for Protopia to
> `protopiaregenhood@gmail.com`.
>
> - First check that `protopiaregenhood@gmail.com` is a **verified** forwarding address (Settings → Forwarding).
>   If it isn't, stop and ask the owner to do Step 1 above: adding and verifying a forwarding address needs the
>   owner and a confirmation from the receiving inbox.
> - Create one filter per payment provider. Criteria and action:
>   - Wise (always): `from:(wise.com) subject:(received OR "sent you")` → forward to `protopiaregenhood@gmail.com`.
>   - PayPal (only if the owner uses it for Protopia): `from:(service@paypal.com) subject:("sent you" OR "received" OR "got money")` → same.
>   - Any other provider the owner names: criteria from the sender address and fixed subject words of its
>     "payment received" emails → same.
> - Only notifications of money **received**. Don't forward emails about money the owner sent, purchases, invoices,
>   statements, marketing or security codes.
> - Don't delete, archive, label or mark anything as read, and don't change any other setting. Don't turn on
>   forwarding of all mail.
> - Before creating a filter, run its search and check that the last few results are real "money received" emails.
> - When done, report to the owner: which filters were created (criteria and action), and any provider that sends no
>   "money received" email.

---

*Why only from now on:* a Gmail filter forwards new emails only. Payments that already came in are matched by the team
by hand. Questions: Sonia.
