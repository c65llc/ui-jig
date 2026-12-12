---
id: conflict-is-red
noun: Conflicting digit
status: ruled
owner: system
cells:
  ios: Every copy of a digit that repeats in a row, column or box turns cell-conflict-ink on cell-conflict-bg, and the mistake count goes up.
  android: Every copy of a digit that repeats in a row, column or box turns cell-conflict-ink on cell-conflict-bg, and the mistake count goes up.
  web: Every copy of a digit that repeats in a row, column or box turns cell-conflict-ink on cell-conflict-bg, and the mistake count goes up. Show conflicts in settings turns the colouring off.
assertions:
  - {kind: unit-test, ref: conflicts mark every repeated copy, platform: web}
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: web}
  - {kind: unit-test, ref: BoardTests.testConflictsMarkEveryCopy, platform: ios}
  - {kind: unit-test, ref: GameTest.conflictsMarkEveryCopy, platform: android}
---

Red means wrong, and nothing else on the board is red: Airframe's
`red-means-wrong` invariant reserves the hue for @token:danger and the
conflict tokens. Both copies turn red, not only the newest, because either
may be the mistake. @screen:play.board#mistakes counts it.
