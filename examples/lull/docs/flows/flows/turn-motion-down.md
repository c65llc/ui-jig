---
id: turn-motion-down
title: Turn motion down
status: shipped
actors: [regular]
entry: today.home
---

**Goal:** stop things sliding and bouncing without losing the breath pacing.

```mermaid
flowchart TD
  today["@today.home"] -->|"@today.home#tabs"| settings["@settings.main"]
  settings -->|"@settings.main#back"| today
```

## Steps

1. Tap Settings in @today.home#tabs.
2. Turn on @settings.main#reduce-motion. It follows the system's Reduce Motion
   setting until you change it here.
3. Back on @today.home, every transition now plays its `motion:reduced` value from the design
   system: sheets and pushes cross-fade in 100 ms, swipes reveal with no
   bounce, and the orb's glow paces the breath instead of its size.
