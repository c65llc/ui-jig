---
id: plan-my-day
title: Plan My Day
status: shipped
actors: [list owner]
entry: lists.home
---

**Goal:** Pick today's tasks from any list into My Day.

---

```starboard-flow
@lists.home
  #lists  -> @list.tasks
  #my-day -> @list.tasks

@list.tasks
  #open -> @task.detail

@task.detail
  #back -> @list.tasks
```

---

1. On @lists.home, open a list such as Groceries from @lists.home#lists.
2. Choose a task in @list.tasks#open to open @task.detail, and choose @task.detail#my-day.
3. Back on @lists.home, choose @lists.home#my-day: @list.tasks shows the tasks picked for today from every list.
