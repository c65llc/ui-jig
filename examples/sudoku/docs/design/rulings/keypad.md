---
id: keypad
noun: Number keypad
status: ruled
owner: split
cells:
  ios: Nine keys in one row under the board, each at least key-target tall and sharing the row's width, with the count still to place under the digit; a finished digit's key greys to key-done-ink.
  android: Nine keys in one row under the board, each at least key-target tall and sharing the row's width, with the count still to place under the digit; a finished digit's key greys to key-done-ink.
  web: Nine keys in one row on a narrow screen, each at least key-target tall and sharing the row's width, and a 3×3 block beside the board on a wide one, each at least key-target square, with the count still to place; the keyboard's 1 to 9 work too.
assertions:
  - {kind: gate-check, ref: "ninefold#key-target", platform: web}
  - {kind: gate-check, ref: "ninefold#key-target", platform: ios}
  - {kind: gate-check, ref: "ninefold#key-target", platform: android}
amendments:
  - date: "2026-12-11"
    pass: "001"
    by: design
    summary: On a phone the nine keys are key-target tall and share the row's width (about 38 points on a 390-point screen), because nine 44-point squares and their gaps need 428 points. The 3×3 block on a wide web page stays key-target square.
    change: answer
    replaces: none
---

@component:key reads @token:key-target, which Airframe's `touch-floor`
invariant holds at 44 or more at every density. The count is the cheapest
help there is: it says which digits are nearly done without colouring the
board. @screen:play.board#keypad is the @widget:keypad widget on phones and
@widget:keypad-block on a wide web page.
