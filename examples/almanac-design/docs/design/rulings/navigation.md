---
id: navigation
noun: Navigation
status: ruled
owner: split
cells:
  macos: "A sidebar source list on the left: the calendars, or the task lists, each a @component:sidebar-row. Hide it with the toolbar's sidebar button or Ctrl+Cmd+S."
  ios: "On iPhone, a tab bar at the bottom. On iPad, a sidebar that collapses to the tab bar in compact width."
  android: "On a phone, a navigation bar at the bottom. On a tablet, a navigation rail on the left."
  windows: "A NavigationView pane on the left, compact (icons only) below 1008 epx wide."
assertions:
  - {kind: ui-test, ref: AlmanacMacUITests.testNavigation, platform: macos}
  - {kind: ui-test, ref: AlmanacUITests.testNavigation, platform: ios}
  - {kind: ui-test, ref: AlmanacUiTest.navigation, platform: android}
  - {kind: ui-test, ref: AlmanacUiTests.Navigation, platform: windows}
---

Every Almanac app has one place to switch between calendars or lists, and it is where each platform's own apps put it.
