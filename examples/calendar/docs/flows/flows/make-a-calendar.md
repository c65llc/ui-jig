---
id: make-a-calendar
title: Make a calendar
status: shipped
actors: [calendar owner]
entry: calendars.manage
---

**Goal:** Add a calendar with its own colour, on a phone.

```mermaid
flowchart TD
  manage["@calendars.manage"] -->|"@calendars.manage#add"| new["@calendars.new"]
  new -->|"@calendars.new#create"| month["@calendar.month"]
```

## Steps

1. On @calendars.manage, choose @calendars.manage#add to open @calendars.new.
2. Name it in @calendars.new#name and pick a colour in @calendars.new#colour.
3. Choose @calendars.new#create to return to @calendar.month, where the calendar's events take its colour.
