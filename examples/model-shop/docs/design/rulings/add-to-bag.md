---
id: add-to-bag
noun: Add to bag
status: ruled
owner: system
cells:
  web: Adding a model opens the bag in a sheet over the page the shopper is on; it never navigates away.
assertions:
  - {kind: gate-check, ref: "hoardstone#add-opens-bag", platform: web}
---

@screen:model.detail#add opens @screen:cart.bag over the model, so the
shopper can check out or close the sheet and keep browsing. The bag counts
in @widget:site-header#bag on every page.
