---
id: find-a-task
title: Find a task
status: shipped
actors: [list owner]
entry: lists.home
---

**Goal:** Find a task in any list by a word in it.

---

```starboard-flow
@lists.home
  #search   -> @tasks.search
  #settings -> @settings.list

@tasks.search
  #results -> @task.detail

@list.tasks
  #side/settings -> @settings.window
```

---

1. On @lists.home, choose @lists.home#search to open @tasks.search.
2. Type in @tasks.search#search; @tasks.search#results lists matching tasks from every list.
3. Choose one to open @task.detail.
4. From @lists.home, @lists.home#settings opens @settings.list.
5. On the desktop, @list.tasks#side/settings in the sidebar opens @settings.window instead.
