---
id: price-display
noun: Price display
status: ruled
owner: system
cells:
  web: The price in the display face; on sale, the new price in the sale colour followed by the old one struck through.
assertions:
  - {kind: gate-check, ref: "hoardstone#sale-price", platform: web}
---

A price is a @component:price-tag in @token:price-tag-font. A sale price is
@token:price-tag-sale, with the old price struck through beside it so the
saving is plain, as on @screen:catalog.browse#results.
