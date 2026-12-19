---
id: breathe-for-three-minutes
title: Breathe for three minutes
status: shipped
actors: [regular]
entry: today.home
---

**Goal:** a three-minute box-breathing session, paced by the orb, saved to
history.

```mermaid
flowchart TD
  today["@today.home~fresh"] -->|"@today.home#sessions"| setup["@session.setup"]
  setup -->|"@session.setup#start"| inhale["@session.breathe~inhale"]
  inhale -->|"@session.breathe#cue-inhale"| hold["@session.breathe~hold"]
  hold -->|"@session.breathe#cue-hold"| exhale["@session.breathe~exhale"]
  exhale -->|"@session.breathe#cue-exhale"| inhale
  exhale -->|"@session.breathe#finish"| saving["@session.done~saving"]
  saving -->|"@session.done#saving"| saved["@session.done~saved"]
  saved -->|"@session.done#done"| practised["@today.home~practised"]
```

## Steps

1. Tap a card in @today.home#sessions. @session.setup rises on
   @token:sheet-enter.
2. Pick a pattern in @session.setup#pattern and a length in
   @session.setup#length, then tap @session.setup#start.
3. Follow the orb. @session.breathe~inhale swells it on @token:breath-in, holds
   for four seconds in @session.breathe~hold, and shrinks it on
   @token:breath-out in @session.breathe~exhale.
4. When the clock runs out, or on @session.breathe#finish,
   @session.done~saving waits a moment, then the saved toast pops up on
   @token:toast-in.
5. Tap @session.done#done. Today shows the streak.

## Motion

- Under reduced motion the orb keeps its size and its glow cross-fades over
  each breath instead, so the pacing stays.
- Tapping a cue, the orb, or pressing space pauses the session on @token:fade.
