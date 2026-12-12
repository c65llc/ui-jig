---
id: difficulty-picker
noun: Difficulty picker
status: ruled
owner: system
cells:
  ios: Four chips in a row; the chosen one fills with chip-on-bg. It remembers the last difficulty played.
  android: Four filter chips in a row; the chosen one fills with chip-on-bg.
  web: Four chips in a radio group; the chosen one fills with chip-on-bg and is announced as checked.
assertions:
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: web}
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: ios}
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: android}
---

@component:chip, placed as @widget:difficulty-picker on
@screen:home.start#difficulty. The same chips are the segmented choices in
@screen:settings.main.
