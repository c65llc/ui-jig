---
id: build-a-warband
title: Build a warband bundle
status: shipped
actors: [painter]
entry: store.home
---

**Goal:** pick five models from different sculptors for one bundle price.

```mermaid
flowchart TD
  home["@store.home"] -->|"@store.home#warband/deal-start"| bundle["@bundle.builder"]
  bundle -->|"@bundle.builder#add-bundle"| bag["@cart.bag"]
```

## Steps

1. Tap @store.home#warband/deal-start.
2. Pick models in @bundle.builder#picks. @bundle.builder#progress counts them
   and shows the saving.
3. At five, tap @bundle.builder#add-bundle. The bag shows the saving in
   @cart.bag#saving.
