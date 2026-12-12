---
id: primary-action
noun: Primary action
status: ruled
owner: system
cells:
  macos: "One filled @component:button in the toolbar's trailing edge, and Cmd+N."
  ios: "A + button in the navigation bar's trailing edge."
  android: "A floating action button at the bottom end, extended (icon and label) when the list is at the top."
  windows: "The CommandBar's first primary command, with an accent fill, and Ctrl+N."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testPrimaryAction, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testPrimaryAction, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.primaryAction, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.PrimaryAction, platform: windows}
---

Each screen has at most one primary action, filled with @token:accent. It adds the thing the screen lists: an event, a task, a list.
