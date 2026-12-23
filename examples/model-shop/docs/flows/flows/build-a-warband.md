---
id: build-a-warband
title: Build a warband bundle
status: shipped
actors: [painter]
entry: store.home
---

**Goal:** pick five models from different sculptors for one bundle price.

---

```starboard-flow
@store.home
  #warband/deal-start -> @bundle.builder

@bundle.builder
  #add-bundle -> @cart.bag
```

---

1. Tap @store.home#warband/deal-start.
2. Pick models in @bundle.builder#picks. @bundle.builder#progress counts them
   and shows the saving.
3. At five, tap @bundle.builder#add-bundle. The bag shows the saving in
   @cart.bag#saving.
