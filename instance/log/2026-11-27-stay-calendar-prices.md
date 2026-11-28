# 2026-11-27 — Stays: availability calendar, prices, approval (NOT deployed; core PR open as a draft)
- **Who:** Sonia, via Claude. Branch `claude/room-booking-improvements-e49fa3`.
- **Core (sent upstream, waiting for review and a release):** an Airbnb-style calendar of free and taken nights in a
  place's pop-up, prices per place (`booking_items.stay_prices`), an estimated total for the picked dates, how many
  people (`bookings.guests`). Core migration `20261230000000_stay_prices.sql`. Change note `changes/stay-calendar-prices.md`.
- **Protopia (this repo, waits for that core release):**
  - `instance/config.jsonc` › `"stays"`: USD, 13% VAT on top, long-stay discounts 10/20/25% from 2/3/4 months, three notes.
  - `instance/migrations/20261230900000_protopia_stay_prices.sql`: prices for the 32 stays (dorm bed $50/$345/$1,200;
    private room $70/$490/$1,700, for two $90/$660/$2,300; cabin $100/$720/$2,500, for two $130/$920/$3,200) and
    **every stay now needs approval** (`requires_approval = true`; they confirmed instantly before). **Not applied.**
  - Source: Key Facts – Public, tab Rates, read 2026-11-27 (rows last confirmed 4–25 Oct). The sheet stays the home.
- **Open, waiting on Sonia:**
  - Who approves: today an admin **or the circle lead who looks after the place**. Admins only would need a change to
    the database rule (`private.can_manage_item`).
  - To check with Alban: the nightly price for two ($90 / $130) is from the website, not Key Facts; the Bamboo house is
    priced as a private cabin.
  - Bookmark (Sonia): recalculate how stays are charged per room and how volunteer contributions lower the price; the
    discounts are percentages today and may not stay that way. The rules are in config and one function for that reason.
- **Not done:** not tried signed in against Protopia's data (no test account in this session); tried on a local page with
  a made-up room and stays. Screenshots: `design/screenshots/stay-booking-2026-11-27/`.
