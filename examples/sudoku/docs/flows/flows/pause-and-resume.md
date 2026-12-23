---
id: pause-and-resume
title: Pause and resume
status: shipped
actors: [player]
entry: play.board
---

**Goal:** step away without the clock running, and come back to the same
board later, even after closing the app.

---

```starboard-flow
@play.board
  #pause -> @play.pause

@play.pause
  #resume   -> @play.board
  #new-game -> @home.start

@home.start
  #continue -> @play.board
```

---

1. Tap @play.board#pause. The clock stops and the board blurs behind
   @play.pause, so a pause is not a free look.
2. Tap @play.pause#resume to carry on, or @play.pause#restart to clear
   every digit you placed.
3. Tap @play.pause#new-game to leave. The game is kept, and
   @home.start#continue brings it back with its time.
