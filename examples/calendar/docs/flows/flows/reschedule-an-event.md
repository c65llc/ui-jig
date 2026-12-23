---
id: reschedule-an-event
title: Reschedule an event
status: shipped
actors: [calendar owner]
entry: calendar.week
---

**Goal:** Move a meeting to a later time from the week view.

---

```starboard-flow
@calendar.week
  #design-review -> @event.detail

@event.detail
  #edit -> @event.edit

@event.edit
  #save -> @event.detail
```

---

1. On @calendar.week, choose the event @calendar.week#design-review to open @event.detail.
2. Choose @event.detail#edit to open @event.edit with the event filled in.
3. Change @event.edit#starts and @event.edit#ends.
4. Choose @event.edit#save to return to @event.detail with the new time.
