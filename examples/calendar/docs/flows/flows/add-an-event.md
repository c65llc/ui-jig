---
id: add-an-event
title: Add an event
status: shipped
actors: [calendar owner]
entry: calendar.month
---

**Goal:** Put a new event on the calendar and check its details.

---

```starboard-flow
@calendar.month
  #add -> @event.edit

@event.edit
  #save   -> @event.detail
  #cancel -> @calendar.month

@event.detail
  #back -> @calendar.month
```

---

1. On @calendar.month, choose @calendar.month#add to open @event.edit as a sheet.
2. Type a title in @event.edit#title and pick the times in @event.edit#starts and @event.edit#ends.
3. Choose a colour-coded calendar in @event.edit#calendar.
4. Choose @event.edit#save to open @event.detail for the new event.
5. Choose @event.detail#back to return to @calendar.month, where the event shows on its day.
