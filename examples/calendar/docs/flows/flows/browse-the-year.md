---
id: browse-the-year
title: Browse the year
status: shipped
actors: [calendar owner]
entry: calendar.year
---

**Goal:** Go from the whole year down to a single day.

```mermaid
flowchart TD
  year["@calendar.year"] -->|"@calendar.year#march"| month["@calendar.month"]
  month -->|"@calendar.month#views"| week["@calendar.week"]
  week -->|"@calendar.week#views"| day["@calendar.day"]
  day -->|"@calendar.day#views"| year
```

## Steps

1. On @calendar.year, choose a month such as @calendar.year#march to open @calendar.month.
2. In @calendar.month#views, choose Week to open @calendar.week.
3. In @calendar.week#views, choose Day to open @calendar.day.
4. In @calendar.day#views, choose Year to go back to @calendar.year.
