---
id: view-switcher
noun: View switcher
status: ruled
owner: system
cells:
  macos: "A segmented @component:view-switcher in the toolbar; Cmd+1 to Cmd+4 pick Day, Week, Month and Year."
  ios: "A segmented control under the navigation bar; the choice is kept per window."
  android: "A single-choice segmented button row under the top app bar."
  windows: "A SelectorBar under the CommandBar; Ctrl+1 to Ctrl+4 pick the views."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testViewSwitcher, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testViewSwitcher, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.viewSwitcher, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.ViewSwitcher, platform: windows}
---

Every app built on Almanac switches between its views of the same data with one segmented control, in the same order everywhere, and remembers the last view chosen.
