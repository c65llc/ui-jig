---
id: sheet-motion
noun: Sheet motion
status: ruled
owner: system
cells:
  web: The set-up sheet rises on sheet-enter and sinks on sheet-exit; swiping its grabber down closes it like Cancel does.
assertions:
  - {kind: gate-check, ref: "motion#duration", platform: web}
  - {kind: gate-check, ref: "motion#curve", platform: web}
  - {kind: ui-test, ref: "sheet rises and sinks", platform: web}
motion: [sheet-enter, sheet-exit]
---

Tapping a card in @screen:today.home#sessions raises @screen:session.setup on
@token:sheet-enter, a critically damped spring that arrives fast and settles
without overshoot. @screen:session.setup#cancel, a tap on the scrim, Escape or
a swipe down on @screen:session.setup#grabber sinks it on @token:sheet-exit,
which accelerates away. With reduced motion both cross-fade in 100 ms.
