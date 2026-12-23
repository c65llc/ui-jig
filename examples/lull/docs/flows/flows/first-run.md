---
id: first-run
title: Meet Lull
status: shipped
actors: [newcomer]
entry: welcome.intro
---

**Goal:** learn what the three kinds of session are for, then get to today's
sessions.

## Motion

Every step change plays @token:step. With reduced motion the cards swap with
no slide at all.

---

```starboard-flow
@welcome.intro~breathe
  #card-breathe -> @welcome.intro~focus

@welcome.intro~focus
  #card-focus -> @welcome.intro~wind-down

@welcome.intro~wind-down
  #start -> @today.home~fresh
```

---

1. Read @welcome.intro#card-breathe and swipe it left, or tap
   @welcome.intro#next-to-focus. The next card slides in on @token:step.
2. Swipe @welcome.intro#card-focus left, or tap
   @welcome.intro#next-to-wind-down.
3. Tap @welcome.intro#start. Today opens with a cross-fade, the default for a
   root screen.
