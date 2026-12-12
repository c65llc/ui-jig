---
id: tune-the-assists
title: Tune the assists
status: shipped
actors: [player]
entry: home.start
---

**Goal:** make the game look right and help as much, or as little, as the
player wants.

```mermaid
flowchart TD
  home["@home.start"] -->|"@home.start#settings"| settings["@settings.main"]
  settings -->|"@settings.main#back"| home
```

## Steps

1. Tap @home.start#settings.
2. Choose light, dark or the system's appearance in
   @settings.main#appearance, and the board size in @settings.main#density.
3. Turn off @settings.main#show-conflicts to play without red digits, or
   @settings.main#highlight-peers for a plainer board.
4. Keep @settings.main#auto-clear-notes on to have placed digits tidy the
   notes around them.
