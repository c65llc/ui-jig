---
id: checkout-action
noun: Continue to order review
status: ruled
owner: system
cells:
  web: Continue to review on the cart opens order review and uses the checkout button's minimum-height token.
assertions:
  - {kind: gate-check, ref: "checkout#review-destination", platform: web}
---

The primary action @screen:checkout.cart#continue opens @screen:checkout.review.
It uses @component:checkout-button and @token:checkout-continue-min-height.
