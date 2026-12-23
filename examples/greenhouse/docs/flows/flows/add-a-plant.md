---
id: add-a-plant
title: Add a plant
status: shipped
actors: [plant owner]
entry: plants.list
---

**Goal:** Add a new plant and see its watering schedule.

---

```starboard-flow
@plants.list
  #add -> @plants.add

@plants.add
  #save   -> @plants.detail
  #cancel -> @plants.list
```

---

1. On @plants.list, choose @plants.list#add to open @plants.add.
2. Fill in @plants.add#details: a name, the species and how often to water.
3. Choose @plants.add#save to open @plants.detail with the new plant.
