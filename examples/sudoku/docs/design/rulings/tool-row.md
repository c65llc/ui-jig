---
id: tool-row
noun: Tool row
status: ruled
owner: split
cells:
  ios: Undo, Erase, Notes and Hint as icon-over-label tools, each at least tool-target; Notes fills with tool-on-bg while on.
  android: Undo, Erase, Notes and Hint as icon-over-label tools, each at least tool-target; Notes fills with tool-on-bg while on.
  web: Undo, Erase, Notes and Hint as icon-over-label tools, each at least tool-target, with keyboard shortcuts; Notes fills with tool-on-bg while on.
assertions:
  - {kind: unit-test, ref: undo restores the cell and its notes, platform: web}
  - {kind: unit-test, ref: BoardTests.testUndoRestoresNotes, platform: ios}
  - {kind: unit-test, ref: GameTest.undoRestoresNotes, platform: android}
---

@component:tool, placed as @widget:tool-row. A hint fills one cell and says
why in @screen:play.board#message, on @token:cell-hint-bg.
