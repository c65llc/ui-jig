---
id: destructive-confirm
noun: Deleting
status: ruled
owner: split
cells:
  macos: "Deleting a calendar, a list or a repeating event asks in a sheet whose destructive button is red. A task's deletion is undone with Cmd+Z."
  ios: "An action sheet with a red Delete. Swiping a task to delete shows Undo in a banner."
  android: "A dialog for calendars, lists and repeating events; a snackbar with Undo for a task."
  windows: "A ContentDialog with the destructive button not the default; a task's deletion is undone from an in-app notification."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testDestructiveConfirm, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testDestructiveConfirm, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.destructiveConfirm, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.DestructiveConfirm, platform: windows}
---

Anything that removes more than one item asks first, with @token:danger on the button that deletes; one task or event is deleted at once and can be undone.
