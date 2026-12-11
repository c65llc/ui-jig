---
id: recover-from-a-mistake
title: Recover from a mistake
status: shipped
actors: [player]
entry: play.board
---

**Goal:** see a digit that breaks the rules, and take it back or get help.

```mermaid
flowchart TD
  board["@play.board"] -->|"@play.board#tools/undo"| board
  board -->|"@play.board#tools/hint"| board
```

## Steps

1. Place a digit that repeats in its row, column or box on
   @play.board#board. Both copies turn red, and @play.board#mistakes counts
   it.
2. Tap @play.board#tools/undo to take the move back, or
   @play.board#tools/erase to clear the cell.
3. Stuck? Tap @play.board#tools/hint. The hint fills the selected cell, or
   the emptiest cell if that one is right, shades it amber and says why in
   @play.board#message.
