---
id: smart-lists
noun: Smart lists
status: ruled
owner: system
cells:
  macos: "My Day, Important and Planned head the sidebar above a divider, each with its count; My Day starts empty each morning."
  ios: "The same three as the first rows of the Lists screen, with a sun, star and calendar glyph."
  android: "The same three at the top of the Lists screen; a long press pins one to the launcher."
  windows: "The same three at the top of the NavigationView pane; My Day shows today's date under its name."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testSmartLists, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testSmartLists, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.smartLists, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.SmartLists, platform: windows}
  - {kind: gate-check, ref: "tasks#tag-colours", platform: macos}
---

Smart lists gather tasks from every list by a rule; a task stays in its own list and appears in the smart list too.
