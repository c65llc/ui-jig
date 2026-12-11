---
id: make-a-list
title: Make a list
status: shipped
actors: [list owner]
entry: list.tasks
---

**Goal:** Add a list with its own colour, on the desktop.

```mermaid
flowchart TD
  list["@list.tasks"] -->|"@list.tasks#side/new-list"| new["@list.new"]
  new -->|"@list.new#create"| list
```

## Steps

1. In the sidebar of @list.tasks, choose @list.tasks#side/new-list to open @list.new.
2. Name it in @list.new#name and pick a colour in @list.new#colour.
3. Choose @list.new#create: @list.tasks opens on the new, empty list, its title in the new colour.
