---
id: first-run
title: Meet Lull
status: shipped
actors: [newcomer]
entry: welcome.intro
---

**Goal:** learn what the three kinds of session are for, then get to today's
sessions.

```mermaid
flowchart TD
  breathe["@welcome.intro~breathe"] -->|"@welcome.intro#card-breathe"| focus["@welcome.intro~focus"]
  focus -->|"@welcome.intro#card-focus"| wind["@welcome.intro~wind-down"]
  wind -->|"@welcome.intro#start"| today["@today.home~fresh"]
```

## Steps

1. Read @welcome.intro#card-breathe and swipe it left, or tap
   @welcome.intro#next-to-focus. The next card slides in on @token:step.
2. Swipe @welcome.intro#card-focus left, or tap
   @welcome.intro#next-to-wind-down.
3. Tap @welcome.intro#start. Today opens with a cross-fade, the default for a
   root screen.

## Motion

Every step change plays @token:step. With reduced motion the cards swap with
no slide at all.
