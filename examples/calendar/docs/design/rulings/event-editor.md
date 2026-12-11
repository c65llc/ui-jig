---
id: event-editor
noun: Where an event is edited
status: ruled
owner: split
cells:
  macos: "A sheet on the main window; Cmd+N opens it empty, double-clicking an event opens it filled."
  ios: "A sheet with Cancel and Add in its navigation bar; swiping down asks before throwing away changes."
  android: "A full-screen dialog with a close icon and Save in the top app bar."
  windows: "A ContentDialog wide enough for two columns of fields; Ctrl+N opens it."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testEventEditor, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testEventEditor, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.eventEditor, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.EventEditor, platform: windows}
---

New and existing events use the same editor, presented the way each platform presents a short task.
