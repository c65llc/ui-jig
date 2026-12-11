---
id: timer
noun: Timer
status: ruled
owner: system
cells:
  ios: Minutes and seconds in tabular digits in the navigation bar, in timer-ink; paused, in timer-paused-ink.
  android: Minutes and seconds in tabular digits in the top app bar, in timer-ink; paused, in timer-paused-ink.
  web: Minutes and seconds in tabular digits in the app bar, in timer-ink; paused, in timer-paused-ink. Show the timer in settings hides it.
assertions:
  - {kind: gate-check, ref: "ninefold#paused-hides-board", platform: web}
  - {kind: gate-check, ref: "ninefold#paused-hides-board", platform: ios}
  - {kind: gate-check, ref: "ninefold#paused-hides-board", platform: android}
---

@component:timer on @screen:play.board#timer.
