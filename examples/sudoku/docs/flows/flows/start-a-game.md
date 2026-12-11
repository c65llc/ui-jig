---
id: start-a-game
title: Start a game
status: shipped
actors: [player]
entry: home.start
---

**Goal:** choose how hard a puzzle to play and get a fresh board.

```mermaid
flowchart TD
  start["@home.start"] -->|"@home.start#start"| board["@play.board"]
  start -->|"@home.start#daily"| board
  start -->|"@home.start#how-to"| howto["@help.how-to"]
```

## Steps

1. Choose a difficulty in @home.start#difficulty: Easy, Medium, Hard or
   Expert.
2. Tap @home.start#start to deal a new puzzle on @play.board, or tap
   @home.start#daily for the day's puzzle, which is the same for everyone.

## Platform adaptations

- **web:** a first-time player can read @help.how-to from
  @home.start#how-to first.
