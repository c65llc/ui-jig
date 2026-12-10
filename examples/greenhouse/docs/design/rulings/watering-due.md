---
id: watering-due
noun: Watering due
status: ruled
owner: system
cells:
  web: A plant due today shows the due badge on its card and on its page; marking it watered clears the badge.
assertions:
  - {kind: gate-check, ref: "greenhouse#button-target", platform: web}
---

A plant that needs water today carries @component:due-badge, on
@token:due-badge-bg with @token:due-badge-ink text. On @screen:plants.detail
the badge is @screen:plants.detail#due and @screen:plants.detail#water clears it.
