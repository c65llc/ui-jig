---
id: complete-a-task
noun: Completing a task
status: ruled
owner: system
cells:
  macos: "A round @component:checkbox before the title; clicking it strikes the title through and moves the task to Completed after a moment."
  ios: "A round checkbox with a light haptic; swiping right also completes."
  android: "A round checkbox; the snackbar offers Undo for four seconds."
  windows: "A round CheckBox; Ctrl+Enter completes the focused task."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testCompleteATask, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testCompleteATask, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.completeATask, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.CompleteATask, platform: windows}
---

Completing is never a destructive act: the task stays visible, struck through in @token:ink-muted, until the list hides completed tasks, and it can always be undone.
