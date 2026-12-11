---
id: follow-a-sculptor
title: Follow a sculptor
status: shipped
actors: [painter]
entry: model.detail
---

**Goal:** hear when the sculptor of a favourite model releases a new set.

```mermaid
flowchart TD
  model["@model.detail"] -->|"@model.detail#creator"| creator["@creator.profile"]
  creator -->|"@creator.profile#follow"| signin["@auth.sign-in"]
  signin -->|"@auth.sign-in#send-link"| creator
  creator -->|"@creator.profile#all-models"| model
```

## Steps

1. Tap @model.detail#creator.
2. Tap @creator.profile#follow. Signed out, @auth.sign-in asks for your
   email first; @auth.sign-in#send-link signs you in and the follow sticks.
3. See what is coming in @creator.profile#upcoming.
