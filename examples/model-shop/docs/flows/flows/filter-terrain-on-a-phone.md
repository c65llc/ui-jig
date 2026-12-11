---
id: filter-terrain-on-a-phone
title: Filter terrain on a phone
status: shipped
actors: [game-master]
entry: catalog.browse
---

**Goal:** from a phone at the table, find pre-supported 32 mm terrain under
$20.

```mermaid
flowchart TD
  browse["@catalog.browse"] -->|"@catalog.browse#filter"| filters["@catalog.filters"]
  filters -->|"@catalog.filters#apply"| browse
```

## Steps

1. Tap @catalog.browse#filter. The filters open in a sheet.
2. Open @catalog.filters#scale and choose 32 mm; open @catalog.filters#price
   and drag it to $20.
3. Watch the count on @catalog.filters#apply change, then tap it.
4. The choices show as chips in @catalog.browse#active; tap one to remove it.

## Platform adaptations

- **web-wide:** there is no sheet. The same groups stay open beside the
  results in @catalog.browse#filter-rail, and the results update as you
  choose.
