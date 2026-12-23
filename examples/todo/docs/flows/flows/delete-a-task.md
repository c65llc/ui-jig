---
id: delete-a-task
title: Delete a task
status: shipped
actors: [list owner]
entry: task.detail
---

**Goal:** Delete a task that has steps and notes, after being asked.

---

```starboard-flow
@task.detail
  #delete -> @task.delete

@task.delete
  #delete -> @list.tasks
```

---

1. On @task.detail, choose @task.detail#delete to open @task.delete.
2. Choose @task.delete#delete, in the danger colour, to delete it and return to @list.tasks. Or choose @task.delete#cancel to keep it.
