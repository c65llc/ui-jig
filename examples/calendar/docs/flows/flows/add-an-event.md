---
id: add-an-event
title: Add an event
status: shipped
actors: [calendar owner]
entry: calendar.month
---

**Goal:** Put a new event on the calendar and check its details.

```mermaid
flowchart TD
  month["@calendar.month"] -->|"@calendar.month#add"| edit["@event.edit"]
  edit -->|"@event.edit#save"| detail["@event.detail"]
  edit -->|"@event.edit#cancel"| month
  detail -->|"@event.detail#back"| month
```

## Steps

1. On @calendar.month, choose @calendar.month#add to open @event.edit as a sheet.
2. Type a title in @event.edit#title and pick the times in @event.edit#starts and @event.edit#ends.
3. Choose a colour-coded calendar in @event.edit#calendar.
4. Choose @event.edit#save to open @event.detail for the new event.
5. Choose @event.detail#back to return to @calendar.month, where the event shows on its day.
