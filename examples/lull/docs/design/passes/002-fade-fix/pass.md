---
id: "002"
title: Motion, after the fade fix
date: "2026-12-19"
status: open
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

The same traces after moving `.app.is-entering` below the token rules in
`web/css/base.css`. Every animation is within its token, so D-001 is closed
with the motion gate's duration check.
