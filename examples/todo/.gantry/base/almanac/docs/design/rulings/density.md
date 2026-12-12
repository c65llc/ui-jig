---
id: density
noun: Density
status: ruled
owner: split
cells:
  macos: "Compact rows (row-h 28 px) and 28 px controls; standard on request in Settings."
  ios: "Touch density: 44 pt targets everywhere."
  android: "Touch density: 48 dp targets (44 px is the floor the tokens check)."
  windows: "Standard density, touch when the device is in tablet posture."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testDensity, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testDensity, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.density, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.Density, platform: windows}
---

Desktop apps are compact, phones and tablets touch. The @token:row-h and every *-target token carry a value for each density, and touch targets never fall below 44 px.
