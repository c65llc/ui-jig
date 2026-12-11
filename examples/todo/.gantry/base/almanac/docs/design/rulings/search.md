---
id: search
noun: Search
status: ruled
owner: system
cells:
  macos: "A search field in the toolbar; Cmd+F focuses it. Results replace the list as you type."
  ios: "Pull down to reveal a search bar above the list."
  android: "A search bar at the top of the screen that expands to a full-screen search view."
  windows: "An AutoSuggestBox in the title bar; Ctrl+E focuses it."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testSearch, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testSearch, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.search, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.Search, platform: windows}
---

Search looks through titles, notes and places, with the same @widget:search-bar layout on every platform.
