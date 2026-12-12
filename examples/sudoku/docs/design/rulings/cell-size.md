---
id: cell-size
noun: Cell size
status: ruled
owner: os
cells:
  ios: The board fills the width between the margins, so a cell is about 39 points on a 390-point phone; the board-max token caps it on an iPad.
  android: The board fills the width between the margins, so a cell is about 39 dp on a 390 dp phone.
  web: The board fills the width up to board-max, so a cell is about 40 px on a phone and 62 px on a desktop.
assertions:
  - {kind: gate-check, ref: "ninefold#key-target", platform: web}
  - {kind: gate-check, ref: "ninefold#key-target", platform: ios}
  - {kind: gate-check, ref: "ninefold#key-target", platform: android}
amendments:
  - date: 2026-12-11
    pass: "001"
    by: design
    summary: Cells may be smaller than the 44-point touch floor, because a tap on a cell only selects it and the keypad, which commits, stays at key-target.
    change: answer
    replaces: none
---

Nine cells across a phone cannot each be 44 points without the board
spilling past the margins. The touch floor protects the tap that changes
something, and on Ninefold that is a key: selecting the wrong cell costs
nothing, and the selection is always visible before a digit lands.
