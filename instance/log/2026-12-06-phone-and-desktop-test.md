# 2026-12-06: Phone and computer test of the portal (Claude, for Sonia)

Sonia: "make sure all work is shipped then test for mobile and desktop visual side and vp optimization for mobile screens".

**Shipped first:** core #232 (Roles & guides) was live as v4.168.8. Core v4.169.0 (#233, stay journey) and v4.170.0 (#234, apprentice)
went live during the test. Community #360 (apprentice) was merged and deployed by its own session.

**Test:** the live portal, signed in as the test explorer (TEST Guest One). Every page that role sees, at 320, 375, 768, 1024 and 1280 px.
I measured sideways overflow (page and inner scroller), clipped rows, tap-target size and field font size, then took screenshots.
- No page scrolls sideways at any width.
- Found and fixed in core PR regen-Tribe/myconet#237 (CSS only):
  - On a phone, Members' Discover tab showed white text on no fill. My offers, My requests and My profile had the same fault at every width.
  - On 320–360 px phones, the calendar's Filter button was cut off at the screen edge.
  - The Change password fields were 15 px, so an iPhone zoomed the page on a tap.
  - The app frame now uses 100dvh (the visible screen) instead of 100vh.
- Left as is:
  - The Operations board at tablet width (≈1024 px) has cramped 150 px columns. Operations is Oscar's area (decision #29).
  - The design system's 11 px small text is unchanged.
- Not covered:
  - Admin pages, because the test account isn't an admin.
  - A real iPhone. I used phone-sized emulation, not Safari on a device.

**Waiting on Sonia:** her go to ship core #237 and core #236 (the stay's private page fits the screen; its ship refused a relayed go).
