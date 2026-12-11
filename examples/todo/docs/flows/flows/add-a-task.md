---
id: add-a-task
title: Add a task
status: shipped
actors: [list owner]
entry: lists.home
---

**Goal:** Open a list on a phone and add a task to it.

```mermaid
flowchart TD
  home["@lists.home"] -->|"@lists.home#lists"| list["@list.tasks"]
  list -->|"@list.tasks#open"| detail["@task.detail"]
```

## Steps

1. On @lists.home, choose a list in @lists.home#lists to open @list.tasks.
2. Type the task in @list.tasks#add and press Return; it joins the top of @list.tasks#open.
3. Choose the new task in @list.tasks#open to open @task.detail and give it a due date in @task.detail#due.
