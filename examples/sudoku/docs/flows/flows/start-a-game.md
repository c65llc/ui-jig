---
id: start-a-game
title: Start a game
status: shipped
actors: [player]
entry: home.start
---

**Goal:** choose how hard a puzzle to play and get a fresh board.

## Platform adaptations

- **web:** a first-time player can read @help.how-to from
  @home.start#how-to first.

---

```starboard-flow
@home.start
  #start  -> @play.board
  #daily  -> @play.board
  #how-to -> @help.how-to
```

---

1. Choose a difficulty in @home.start#difficulty: Easy, Medium, Hard or
   Expert.
2. Tap @home.start#start to deal a new puzzle on @play.board, or tap
   @home.start#daily for the day's puzzle, which is the same for everyone.
