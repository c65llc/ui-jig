---
id: today
noun: Today
status: ruled
owner: system
cells:
  macos: "Today's number is a filled @component:date-badge. The toolbar's Today button and Cmd+T go back to it."
  ios: "A filled date badge; the bottom toolbar's Today button goes back to it."
  android: "A filled date badge; the top app bar's Today icon goes back to it."
  windows: "A filled date badge; the CommandBar's Today command and Ctrl+T go back to it."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testToday, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testToday, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.today, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.Today, platform: windows}
---

Wherever a date is drawn, today is the one filled with @token:accent, and every view has a way back to it.
