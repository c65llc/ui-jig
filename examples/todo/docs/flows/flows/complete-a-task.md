---
id: complete-a-task
title: Complete a task
status: shipped
actors: [list owner]
entry: list.tasks
---

**Goal:** Tick off a task and still be able to bring it back.

```mermaid
flowchart TD
  list["@list.tasks"] -->|"@list.tasks#open"| detail["@task.detail"]
  detail -->|"@task.detail#back"| list
```

## Steps

1. On @list.tasks, choose a task's checkbox in @list.tasks#open. Its title is struck through, and it moves to @list.tasks#completed.
2. Open @list.tasks#completed and choose the checkbox again to bring the task back.
3. Or choose the task to open @task.detail, where @task.detail#check does the same, and @task.detail#back returns.
