---
id: task-detail
noun: Where a task's details open
status: ruled
owner: split
cells:
  macos: "An inspector at the right of the window; Esc closes it."
  ios: "A pushed screen on iPhone; an inspector column on iPad."
  android: "A pushed screen on phones; a supporting pane on tablets."
  windows: "A pane at the right of the list; Esc closes it."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testTaskDetail, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testTaskDetail, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.taskDetail, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.TaskDetail, platform: windows}
---

A task's details sit beside the list wherever there is room for both, so the list never loses its place.
