---
id: swipe-to-delete
noun: Swipe to delete
status: ruled
owner: system
cells:
  web: Swiping a history row left slides it aside on reveal, with a small overshoot, and shows Delete; the row's Options button does the same.
assertions:
  - {kind: gate-check, ref: "motion#duration", platform: web}
  - {kind: ui-test, ref: "row reveals delete", platform: web}
motion: [reveal]
---

A swipe left on @screen:history.list#entry, or a tap on
@screen:history.list#entry-more, reveals @screen:history.list#delete on
@token:reveal, a bouncy spring. Deleting the last session leaves
@screen:history.list~empty.
