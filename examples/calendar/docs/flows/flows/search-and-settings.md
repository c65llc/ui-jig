---
id: search-and-settings
title: Find an event and change settings
status: shipped
actors: [calendar owner]
entry: calendar.day
---

**Goal:** Find an event by name, then set the first day of the week.

```mermaid
flowchart TD
  day["@calendar.day"] -->|"@calendar.day#tabs"| search["@calendar.search"]
  search -->|"@calendar.search#results"| detail["@event.detail"]
  day -->|"@calendar.day#tabs"| settings["@settings.list"]
  month["@calendar.month"] -->|"@calendar.month#side/settings"| window["@settings.window"]
```

## Steps

1. On a phone, in @calendar.day#tabs choose Search to open @calendar.search.
2. Type in @calendar.search#search and choose an event in @calendar.search#results to open @event.detail.
3. In @calendar.day#tabs choose Settings to open @settings.list and choose Start week on in @settings.list#options.
4. On the desktop, choose @calendar.month#side/settings in the sidebar to open @settings.window and change @settings.window#week-starts.
