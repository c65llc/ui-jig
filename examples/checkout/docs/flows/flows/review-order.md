---
id: review-order
title: Review an order
status: shipped
actors: [shopper]
entry: checkout.cart
---

**Goal:** Reach order review from the cart.

---

```starboard-flow
@checkout.cart
  #continue -> @checkout.review
```

---

1. On @checkout.cart, choose @checkout.cart#continue to open @checkout.review.
