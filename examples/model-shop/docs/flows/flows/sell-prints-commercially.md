---
id: sell-prints-commercially
title: Sell prints commercially
status: shipped
actors: [print-seller]
entry: model.detail
---

**Goal:** buy the right to sell printed copies at a convention stall.

---

```starboard-flow
@model.detail
  #licence -> @model.licence
  #add     -> @cart.bag

@model.licence
  #choose -> @model.detail
```

---

1. Choose Commercial in @model.detail#licence.
2. Read @model.licence#terms and tap @model.licence#choose.
3. @model.detail#price shows the commercial price; tap @model.detail#add.
