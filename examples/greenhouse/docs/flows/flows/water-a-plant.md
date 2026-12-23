---
id: water-a-plant
title: Water a plant
status: shipped
actors: [plant owner]
entry: plants.list
---

**Goal:** Find a plant that needs water and mark it watered.

---

```starboard-flow
@plants.list
  #due-plant -> @plants.detail

@plants.detail
  #back -> @plants.list
```

---

1. On @plants.list, choose @plants.list#due-plant to open @plants.detail.
2. Choose @plants.detail#water. The badge clears and the next date appears.
3. Choose @plants.detail#back to return to @plants.list.
