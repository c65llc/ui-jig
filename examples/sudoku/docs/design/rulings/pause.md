---
id: pause
noun: Pause
status: ruled
owner: system
cells:
  ios: Pause stops the clock and blurs the board behind a sheet; leaving the app pauses too.
  android: Pause stops the clock and blurs the board behind a bottom sheet; leaving the app pauses too.
  web: Pause (or Esc) stops the clock and blurs the board behind a sheet; the timer turns timer-paused-ink.
assertions:
  - {kind: gate-check, ref: "ninefold#paused-hides-board", platform: web}
  - {kind: gate-check, ref: "ninefold#paused-hides-board", platform: ios}
  - {kind: gate-check, ref: "ninefold#paused-hides-board", platform: android}
---

A pause that leaves the board readable is free thinking time, so the board
is hidden while @screen:play.pause is up and @component:timer shows the
stopped time in @token:timer-paused-ink.
