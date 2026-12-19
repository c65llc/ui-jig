---
id: "001"
title: Motion, first pass
date: "2026-12-19"
status: landed
platforms: [web]
appearances: [light]
rulings:
  - sheet-motion
  - breath-pacing
  - onboarding-steps
  - page-transitions
  - swipe-to-delete
  - saved-toast
  - reduced-motion
defects: [D-001]
---

Every transition in the web app traced by `checks/trace-motion.mjs`, with
GIF clips of the sheet, a breath and a swiped row. The motion gate held 35
animations to their tokens and found one off: going back to Today, the page's
cross-fade lasted 27 ms instead of fade's 160 ms (D-001).
