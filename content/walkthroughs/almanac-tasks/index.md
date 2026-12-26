---
title: Share one design base between two apps
description: Build a second app, a to-do list with many lists, on the same design base as the calendar. Reuse its tokens, components, widgets and rulings on four platforms, and add only what is the app's own.
order: 11
cover:
  image: /walkthroughs/almanac-tasks/starboard-list.webp
  second: /walkthroughs/almanac-tasks/ios-lists.webp
  tools: [airframe, starboard, gantry]
  alt: Starboard's list screen for the to-do app, beside its iPhone lists
---

Almanac Tasks is a to-do app in the spirit of the list apps people use every day: smart lists (My Day, Important, Planned) above the person's own lists, tasks with steps, a due date, a reminder and notes, and completing a task with Undo. Like [Almanac Calendar](/walkthroughs/almanac-calendar/), it ships on macOS, iOS, Android and Windows, and it is built on the same **Almanac** base. This walkthrough shows what the second app takes from the base and what it adds. The example is in [`examples/todo`](https://github.com/c65llc/ui-jig/tree/main/examples/todo).

## Try it first

<figure class="demo">
  <iframe class="demo-frame" src="/example/todo/#/macos/list/my-day?task=launch-post" title="The Almanac Tasks demo, on macOS" loading="lazy"></iframe>
  <figcaption>The tasks demo. Tick a task, star it, add steps, make a list, or switch to a phone. <a href="/example/todo/">Open it full size</a>.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/macos-my-day.webp"><img src="/walkthroughs/almanac-tasks/macos-my-day.webp" width="1240" height="780" alt="Almanac Tasks on macOS, My Day open with a task's steps in the inspector." loading="lazy"></a>
  <figcaption>My Day on macOS: the lists in a sidebar, the add-a-task field at the top, and a task's details in an inspector, per the app's task-detail ruling.</figcaption>
</figure>

<figure class="shot phone">
  <a href="/walkthroughs/almanac-tasks/ios-lists.webp"><img src="/walkthroughs/almanac-tasks/ios-lists.webp" width="394" height="852" alt="The iPhone app's Lists screen, smart lists above the person's own lists." loading="lazy"></a>
  <figcaption>On iPhone the lists are a screen of their own, the app's root. Tablets and desktops show them as a sidebar instead.</figcaption>
</figure>

## 1. Extend the same base

`examples/todo/airframe.yaml`, `starboard.yaml` and `gantry.yaml` each extend `examples/almanac-design`, pinned at the same commit as the calendar. Nothing is copied: the tokens, the six shared components, the five widgets and the ten base rulings arrive through the pin, vendored into `.airframe/base/`, `.starboard/base/` and `.gantry/base/`.

What the two apps share is what makes them a family:

- the slate greys, the indigo accent and the six tag colours, so a list and a calendar of the same colour match;
- the checkbox, button, colour tag and sidebar row components;
- the list row, colour picker, search bar, account header and date and time field widgets;
- the rulings on navigation, colour tags, destructive confirms, density and completing a task.

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/airframe-components.webp"><img src="/walkthroughs/almanac-tasks/airframe-components.webp" width="1600" height="1000" alt="Airframe's inherited Almanac checkbox showing its Gantry ruling and owned tokens." loading="lazy"></a>
  <figcaption>Airframe › Components on the tasks app. The inherited checkbox carries its ruling and token definitions from Almanac.</figcaption>
</figure>

When the base changes, both apps see it the same way: `airframe extends diff` shows which tokens moved, and `airframe extends update` moves an app's pin.

## 2. Add only the app's own

The tasks app adds three widgets in Starboard (a task row, the add-a-task bar and the lists sidebar), nine screens, and three rulings of its own in Gantry: the smart lists, where a task is added, and where a task's details open.

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/starboard-list.webp"><img src="/walkthroughs/almanac-tasks/starboard-list.webp" width="1600" height="1000" alt="Starboard's screen editor showing the list screen." loading="lazy"></a>
  <figcaption>Starboard › Screens › List. The task-row and add-task-bar widgets, drawn in the shared tokens.</figcaption>
</figure>

The Lists screen exists on phones alone. `formFactors: [phone]` says so, and Starboard keeps the tablet and desktop layouts from being reported for leaving out a link to it.

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/gantry-ledger.webp"><img src="/walkthroughs/almanac-tasks/gantry-ledger.webp" width="1600" height="1000" alt="Gantry's ledger for the tasks app, the base's rulings and the app's own." loading="lazy"></a>
  <figcaption>Gantry › Ledger on the tasks app: the ten base rulings and the app's three, each ruled on all four platforms.</figcaption>
</figure>

## 3. One ruling, followed twice

**Completing a task** is a base ruling, so it binds every Almanac app on every platform. Completing is never destructive: the task stays, struck through, until the list hides completed tasks, and it can always be undone. Android's cell says the snackbar offers Undo for four seconds:

<figure class="shot phone">
  <a href="/walkthroughs/almanac-tasks/android-complete.webp"><img src="/walkthroughs/almanac-tasks/android-complete.webp" width="394" height="852" alt="Completing a task on Android in dark mode, the snackbar offering Undo." loading="lazy"></a>
  <figcaption>Completing a task on Android, in dark mode. The snackbar offers Undo.</figcaption>
</figure>

**Destructive confirm** is a base ruling too. Deleting a bare task gives Undo; deleting one with steps or notes asks first, in the danger colour the base reserves.

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/windows-new-list.webp"><img src="/walkthroughs/almanac-tasks/windows-new-list.webp" width="1240" height="780" alt="The New list dialog on Windows, with the six Almanac colours." loading="lazy"></a>
  <figcaption>Making a list on Windows: the base's colour picker widget, with the six Almanac colours.</figcaption>
</figure>

<figure class="shot phone">
  <a href="/walkthroughs/almanac-tasks/ios-task.webp"><img src="/walkthroughs/almanac-tasks/ios-task.webp" width="394" height="852" alt="A task's details pushed on iPhone, its steps, My Day, due date and notes." loading="lazy"></a>
  <figcaption>A task's details pushed on iPhone: steps, Add to My Day, the reminder, the due date in the base's date field, and notes.</figcaption>
</figure>

## 4. One contrast theme, two apps

The base's high-contrast theme is a mode, not a copy, so both apps get it at once, and the base's invariants have already checked every pair in it.

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/calendar-and-tasks.webp"><img src="/walkthroughs/almanac-tasks/calendar-and-tasks.webp" width="1240" height="780" alt="Almanac Tasks on macOS in high contrast, every colour from the shared base's high-contrast theme." loading="lazy"></a>
  <figcaption>Almanac Tasks on macOS in high contrast. Secondary text becomes body text and hairlines become outlines, exactly as in the calendar.</figcaption>
</figure>

## Open it in the tools

<figure class="demo">
  <iframe class="demo-frame" src="https://gantry.uijig.com/app/?demo=todo#/ledger" title="Gantry with the tasks example open" loading="lazy"></iframe>
  <figcaption>Gantry with the tasks example open. Also open it in <a href="https://starboard.uijig.com/app/?demo=todo#/map">Starboard</a> or <a href="https://airframe.uijig.com/app/?demo=todo#/components">Airframe</a>. Edits stay in this tab.</figcaption>
</figure>

Unpack the archive and run the checks from `todo/`. The first CLI run needs Git and a network connection to fetch the shared design at its pinned commit.

Download [todo-example.tar.gz](/todo-example.tar.gz) and run `airframe lint --strict`, `starboard lint --strict`, `gantry lint --strict` and `gantry sweep`.

Every picture here is replayed from [`tour.yaml`](https://github.com/c65llc/ui-jig/blob/main/content/walkthroughs/almanac-tasks/tour.yaml) with `node scripts/tours/capture.mjs --tour almanac-tasks`.
