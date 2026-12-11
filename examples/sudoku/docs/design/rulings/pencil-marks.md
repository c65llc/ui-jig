---
id: pencil-marks
noun: Pencil marks
status: ruled
owner: split
cells:
  ios: With Notes on, a digit toggles a small mark in a 3×3 layout in the cell, in cell-note-ink at cell-note-size. Placing a digit clears it from its peers' notes.
  android: With Notes on, a digit toggles a small mark in a 3×3 layout in the cell, in cell-note-ink at cell-note-size. Placing a digit clears it from its peers' notes.
  web: With Notes on (or N), a digit toggles a small mark in a 3×3 layout in the cell, in cell-note-ink at cell-note-size. Placing a digit clears it from its peers' notes unless that setting is off.
assertions:
  - {kind: unit-test, ref: placing a digit clears it from peer notes, platform: web}
  - {kind: unit-test, ref: BoardTests.testPlacingClearsPeerNotes, platform: ios}
  - {kind: unit-test, ref: GameTest.placingClearsPeerNotes, platform: android}
---

Each mark keeps the position of its digit (1 top left, 9 bottom right), so a
player reads candidates by place before reading the digit. The tool is
@screen:play.board#tools/notes; it stays filled with @token:tool-on-bg while
it is on.
