---
id: system-settings
noun: Following the system
status: ruled
owner: os
cells:
  macos: "Light or dark, Increase Contrast, the accent stays Almanac indigo, the first day of the week and 12 or 24 hour time come from System Settings."
  ios: "Appearance, Increase Contrast, Dynamic Type sizes and the region's calendar come from Settings."
  android: "Dark theme, high-contrast text and the locale's first day of the week come from the system."
  windows: "App mode light or dark, contrast themes and regional format come from Settings."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testSystemSettings, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testSystemSettings, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.systemSettings, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.SystemSettings, platform: windows}
---

The apps never ask what the system already knows: appearance (light or dark), contrast and region follow the platform, through Almanac's appearance and contrast modes.
