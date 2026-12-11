---
id: more-events
noun: A day with more events than fit
status: ruled
owner: split
cells:
  macos: "The month cell shows as many @component:color-tag chips as fit, then \"+3 more\"; clicking it opens the day in a popover."
  ios: "Dots under the date on phones, one per calendar; the agenda below lists them all."
  android: "Dots under the date on phones; on tablets chips and a \"+3\" overflow chip."
  windows: "Chips as fit, then \"+3 more\", which opens a Flyout with the day."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testMoreEvents, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testMoreEvents, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.moreEvents, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.MoreEvents, platform: windows}
  - {kind: gate-check, ref: "calendar#tag-colours", platform: macos}
---

A busy day never grows its cell or hides events silently: what does not fit is counted, and one more tap shows it all.
