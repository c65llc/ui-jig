---
id: buy-a-miniature
title: Buy a miniature
status: shipped
actors: [painter]
entry: store.home
---

**Goal:** find a hero miniature for Friday's game, check it prints well, and
have the files the same evening.

```mermaid
flowchart TD
  home["@store.home"] -->|"@store.home#minis"| browse["@catalog.browse"]
  browse -->|"@catalog.browse#results"| model["@model.detail"]
  model -->|"@model.detail#open-viewer"| viewer["@model.viewer"]
  viewer -->|"@model.viewer#close"| model
  model -->|"@model.detail#add"| bag["@cart.bag"]
  bag -->|"@cart.bag#checkout"| pay["@checkout.pay"]
  pay -->|"@checkout.pay#pay"| done["@checkout.done"]
```

## Steps

1. Tap Miniatures in @store.home#categories.
2. Pick a model from @catalog.browse#results.
3. Swipe the renders in @model.detail#gallery, then tap @model.detail#open-viewer.
4. Turn on @model.viewer#mode-supports to see where the supports go, check the
   size against @model.viewer#scale-ref, and tap @model.viewer#close.
5. Tap @model.detail#add. The bag opens over the page.
6. Tap @cart.bag#checkout, fill in @checkout.pay#card and tap @checkout.pay#pay.
7. @checkout.done#to-library leads straight to the files.

## Platform adaptations

- **web-narrow:** the price and @model.detail#bar-add stay pinned in
  @model.detail#buy-bar while the page scrolls.
- **web-wide:** the viewer and the buy box sit side by side in
  @model.detail#top, so there is no pinned bar.
