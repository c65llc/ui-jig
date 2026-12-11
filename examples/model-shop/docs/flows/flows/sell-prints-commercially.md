---
id: sell-prints-commercially
title: Sell prints commercially
status: shipped
actors: [print-seller]
entry: model.detail
---

**Goal:** buy the right to sell printed copies at a convention stall.

```mermaid
flowchart TD
  model["@model.detail"] -->|"@model.detail#licence"| licence["@model.licence"]
  licence -->|"@model.licence#choose"| model
  model -->|"@model.detail#add"| bag["@cart.bag"]
```

## Steps

1. Choose Commercial in @model.detail#licence.
2. Read @model.licence#terms and tap @model.licence#choose.
3. @model.detail#price shows the commercial price; tap @model.detail#add.
