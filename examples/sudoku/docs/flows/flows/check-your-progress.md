---
id: check-your-progress
title: Check your progress
status: shipped
actors: [player]
entry: home.start
platforms: [ios, web]
---

**Goal:** see how fast and how often each difficulty is solved.

```mermaid
flowchart TD
  home["@home.start"] -->|"@home.start#stats"| stats["@home.stats"]
```

## Steps

1. Tap @home.start#stats.
2. Each difficulty in @home.stats#levels shows games played, the share
   solved, the best time and the current streak.

## Platform adaptations

- **android:** @home.stats is proposed; until it ships, the best time for
  each difficulty shows only when a puzzle is solved.
