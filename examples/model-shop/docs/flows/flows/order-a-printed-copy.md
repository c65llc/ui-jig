---
id: order-a-printed-copy
title: Order a printed copy
status: proposed
actors: [painter]
entry: model.detail
---

**Goal:** for buyers without a printer, have the model printed and posted.

---

```starboard-flow
@model.detail
  #print-for-me -> @model.print-order

@model.print-order
  #order -> @cart.bag
```

---

1. Tap @model.detail#print-for-me.
2. Choose @model.print-order#material and @model.print-order#quantity.
3. Tap @model.print-order#order.
