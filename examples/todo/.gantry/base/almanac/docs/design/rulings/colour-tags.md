---
id: colour-tags
noun: Colour tags
status: ruled
owner: system
cells:
  macos: "A @component:color-tag dot before every calendar and list name, and as the bar of a timed event."
  ios: "The same dot, 12 pt at touch density."
  android: "The same dot; the tag also tints the event's container (tag-*-bg) in the month grid."
  windows: "The same dot; in high-contrast themes the dot draws in SystemColorHighlightColor with the name beside it."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testColourTags, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testColourTags, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.colourTags, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.ColourTags, platform: windows}
---

Each calendar and list takes one of six colours, @token:tag-coral to @token:tag-violet. Colour is never the only cue: the name is always beside the dot.
