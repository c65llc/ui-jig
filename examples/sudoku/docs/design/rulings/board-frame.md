---
id: board-frame
noun: Board frame
status: ruled
owner: system
cells:
  ios: Box lines at board-frame-width in board-frame, cell lines at board-line-width in board-line, the board's corners at board-radius.
  android: Box lines at board-frame-width in board-frame, cell lines at board-line-width in board-line, the board's corners at board-radius.
  web: Box lines at board-frame-width in board-frame, cell lines at board-line-width in board-line, the board's corners at board-radius, up to board-max wide.
assertions:
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: web}
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: ios}
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: android}
---

@component:board. The heavy box lines are what make a sudoku readable, so
they never thin with density, and `board-lines` holds them at 3:1 against
the cells in both appearances.
