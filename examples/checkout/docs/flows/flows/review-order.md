---
id: review-order
title: Review an order
status: shipped
actors: [shopper]
entry: checkout.cart
---

**Goal:** Reach order review from the cart.

```mermaid
flowchart TD
  cart["@checkout.cart"] -->|"@checkout.cart#continue"| review["@checkout.review"]
```

## Steps

1. On @checkout.cart, choose @checkout.cart#continue to open @checkout.review.
