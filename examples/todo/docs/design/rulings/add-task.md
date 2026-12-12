---
id: add-task
noun: Where a task is added
status: ruled
owner: split
cells:
  macos: "A field at the top of the list, focused by Cmd+N; Return adds and keeps the field focused for the next."
  ios: "A bar above the keyboard at the bottom of the list; Return adds and keeps the keyboard up."
  android: "A bar at the bottom of the list; the IME's Done adds and keeps the keyboard up."
  windows: "A field at the top of the list, focused by Ctrl+N; Enter adds."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testAddTask, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testAddTask, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.addTask, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.AddTask, platform: windows}
---

Adding a task is one field and one key, never a form: the details come after, on the task.
