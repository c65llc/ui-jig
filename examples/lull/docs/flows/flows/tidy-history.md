---
id: tidy-history
title: Delete a session from history
status: shipped
actors: [regular]
entry: today.home
---

**Goal:** remove a session that was started by mistake.

```mermaid
flowchart TD
  today["@today.home"] -->|"@today.home#tabs"| history["@history.list~filled"]
  history -->|"@history.list#delete"| empty["@history.list~empty"]
```

## Steps

1. Tap History in @today.home#tabs. History slides in on @token:push-in.
2. Swipe a row of @history.list#entries left, or tap
   @history.list#entry-more. Delete is revealed with a small bounce on
   @token:reveal.
3. Tap @history.list#delete. Deleting the last session shows
   @history.list~empty.
