---
id: solve-a-puzzle
title: Solve a puzzle
status: shipped
actors: [player]
entry: play.board
---

**Goal:** fill the board, using notes for the cells that are not yet certain.

```mermaid
flowchart TD
  board["@play.board"] -->|"@play.board#keypad"| board
  board -->|"last digit"| solved["@play.solved"]
  solved -->|"@play.solved#new-game"| board
  solved -->|"@play.solved#home"| home["@home.start"]
```

## Steps

1. Tap a cell on @play.board#board. Its row, column and box shade, and
   every other copy of its digit is filled.
2. Tap a digit on @play.board#keypad. A key's small count is how many of
   that digit are left; a finished digit greys out.
3. For a cell you are unsure of, turn on @play.board#tools/notes and tap
   the candidates; they are pencilled in small. Placing a digit later
   clears it from the notes around it.
4. When a row, column or box on @play.board#board is complete, it flashes
   green.
5. The last digit opens @play.solved with the time, mistakes, hints and the
   best time for the difficulty.
6. Tap @play.solved#new-game for another puzzle of the same difficulty, or
   @play.solved#home.

## Platform adaptations

- **web:** the keyboard works too: 1 to 9, arrows, N for notes, Backspace,
  H for a hint and ⌘Z or U to undo.
- **ios:** a digit landing plays a light haptic tap.
- **android:** a digit landing plays a light haptic tap.
