---
id: quick-start
title: Start a session straight away
status: shipped
actors: [regular]
entry: today.home
---

**Goal:** skip the set-up sheet and start a session from its card.

```mermaid
flowchart TD
  today["@today.home"] -->|"@today.home#session-more"| menu["@session.menu"]
  menu -->|"@session.menu#start-now"| breathe["@session.breathe~inhale"]
  menu -->|"@session.menu#edit"| setup["@session.setup"]
```

## Steps

1. Long-press a card in @today.home#sessions, or tap
   @today.home#session-more. The menu fades in over the page.
2. Tap @session.menu#start-now, or @session.menu#edit to change the pattern
   first. @session.menu#close or Escape closes the menu.
