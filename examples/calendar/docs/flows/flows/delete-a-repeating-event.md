---
id: delete-a-repeating-event
title: Delete a repeating event
status: shipped
actors: [calendar owner]
entry: event.detail
---

**Goal:** Remove one meeting of a series, or every one after it.

---

```starboard-flow
@event.detail
  #delete -> @event.delete

@event.delete
  #this-only  -> @calendar.day
  #all-future -> @calendar.month
  #cancel     -> @event.detail
```

---

1. On @event.detail, choose @event.detail#delete to open @event.delete.
2. Choose @event.delete#this-only to remove only this event and return to @calendar.day.
3. Or choose @event.delete#all-future, shown in the danger colour, to remove the rest of the series and return to @calendar.month.
4. Or choose @event.delete#cancel to keep the event and return to @event.detail.
