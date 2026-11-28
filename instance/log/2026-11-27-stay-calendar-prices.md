# 2026-11-27 — Stays: availability calendar, prices, approval (shipped as core v4.150.0 on 2026-11-28)
- **Who:** Sonia, via Claude. Branch `claude/room-booking-improvements-e49fa3`.
- **Core (sent upstream, waiting for review and a release):** an Airbnb-style calendar of free and taken nights in a
  place's pop-up, prices per place (`booking_items.stay_prices`), an estimated total for the picked dates, how many
  people (`bookings.guests`). Core migration `20261230000000_stay_prices.sql`. Change note `changes/stay-calendar-prices.md`.
- **Protopia (this repo, waits for that core release):**
  - `instance/config.jsonc` › `"stays"`: USD, 13% VAT on top, long-stay discounts 10/20/25% from 2/3/4 months, three notes.
  - `instance/migrations/20261230900000_protopia_stay_prices.sql`: prices for the 32 stays (dorm bed $50/$345/$1,200;
    private room $70/$490/$1,700, for two $90/$660/$2,300; cabin $100/$720/$2,500, for two $130/$920/$3,200) and
    **every stay now needs approval, by an admin only** (`requires_approval = true`, `admins_approve = true`; they
    confirmed instantly before). Applied 2026-11-28.
  - Source: Key Facts – Public, tab Rates, read 2026-11-27 (rows last confirmed 4–25 Oct). The sheet stays the home.
- **Open, waiting on Sonia:**
  - To check with Alban: the nightly price for two ($90 / $130) is from the website, not Key Facts; the Bamboo house is
    priced as a private cabin.
  - Bookmark (Sonia): recalculate how stays are charged per room and how volunteer contributions lower the price; the
    discounts are percentages today and may not stay that way. The rules are in config and one function for that reason.
- **Not done:** not tried signed in against Protopia's data (no test account in this session); tried on a local page with
  a made-up room and stays. Screenshots: `design/screenshots/stay-booking-2026-11-27/`.
- **2026-11-28, Sonia: "Admins only"** approve stays. Core gets a per-item switch, `booking_items.admins_approve`
  (migration `20261231000000_admins_approve.sql`, in the same core PR 181); Protopia's migration turns it on for every
  stay. The rule was tried on a throwaway local Postgres with fake accounts, not on Protopia's database.
  Branch merged with main (core v4.149.1); the decision entry is now #106.
