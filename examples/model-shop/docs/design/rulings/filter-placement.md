---
id: filter-placement
noun: Filter placement
status: ruled
owner: split
cells:
  web: "On a phone the filters open in a sheet from a Filters button that counts them; from 900px they sit in a rail beside the results and the button goes away."
assertions:
  - {kind: gate-check, ref: "hoardstone#filter-placement", platform: web}
---

A phone has no room beside the results, so @screen:catalog.browse#filter
opens @screen:catalog.filters, and its @screen:catalog.filters#apply button
counts the models before the shopper commits. On a desktop the same groups
stay open in @component:filter-rail, @token:filter-rail-width wide, at
@screen:catalog.browse#filter-rail, and the results change as they choose.
