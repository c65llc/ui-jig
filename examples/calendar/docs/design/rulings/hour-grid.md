---
id: hour-grid
noun: The hour grid
status: ruled
owner: split
cells:
  macos: "Week and Day open scrolled to 8 AM; the now line in @token:now-line crosses today's column only."
  ios: "Opens at the current hour less one; pinch changes the hour height between the density steps."
  android: "Opens at the current hour less one; the now line has a dot at today's edge."
  windows: "Opens at 8 AM; Ctrl+scroll changes the hour height."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testHourGrid, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testHourGrid, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.hourGrid, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.HourGrid, platform: windows}
  - {kind: gate-check, ref: "calendar#hour-height", platform: macos}
---

Week and Day share one hour grid. The hour height is @token:hour-h, so the density setting changes it everywhere at once.
