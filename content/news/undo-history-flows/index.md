---
title: Undo, History and a new flow editor
description: Starboard, Gantry and Airframe can take back what you change in the app, the desktop apps keep a History, and Starboard flows are drawn by dragging screens together.
date: 2026-12-24
cover:
  image: /walkthroughs/suite/starboard-flow.webp
  tools: [starboard, gantry, airframe]
  alt: Starboard's flow editor with the Add a plant flow drawn as cards
---

Today's releases let you take back a change in all three apps. Starboard also has a new flow editor, and Airframe and Gantry read more from Figma.

## Undo in every app

**Undo** (Cmd+Z, or Ctrl+Z) takes back the last change the app wrote, and the menu names it, such as **Undo Amend Ruling**. It covers your edits, new and renamed records, and an agent's proposals once you have applied them. Each app keeps the last 100 changes while the project is open.

Undo never writes over someone else's work. If an editor, an agent or `git checkout` has changed the file since, the app says which file and leaves it alone. Gantry also won't take back a decision that git already has. It offers to amend the ruling instead, so the record keeps both.

<figure class="shot">
  <a href="/walkthroughs/gantry-app/undo.webp"><img src="/walkthroughs/gantry-app/undo.webp" width="1400" height="880" loading="lazy" alt="Gantry's project menu open after an amendment, offering Undo Amend Ruling."></a>
  <figcaption>Gantry names the change that Undo would take back.</figcaption>
</figure>

## History in the desktop apps

**View → Show History** lists every change to the project's files, newest first: yours, a local agent's, another program's, and what changed while the app was closed. Open a change to see its differences, and restore one file or all of them. The app shows what a restore would change, and any new errors, before it writes.

History stays on your computer, outside the project, for 30 days and up to 200 MB. It sits beside git and doesn't replace it. With Git access on, the app marks files that git doesn't have yet and can show a record's earlier commits. It never commits for you.

Read more in the desktop guides for [Starboard](https://starboard.uijig.com/guides/desktop/#undo-and-history), [Gantry](https://gantry.uijig.com/guides/desktop/#undo-and-history) and [Airframe](https://airframe.uijig.com/guides/desktop/#undo-and-history).

## Starboard v0.17.0

A flow is now drawn. Drag a screen in to add a card, then drag from one card to another to join them, and the cards arrange themselves. Under the drawing, write what the flow is for and fill in its steps, each tied to a screen and region. Everything on the canvas also works from the keyboard.

The file is still Markdown, in three parts: the description, the path and the numbered steps. The path has its own short format in place of a Mermaid diagram. Older flows still open, and `starboard migrate flows` converts them all.

[Download Starboard](https://starboard.uijig.com/#download) · [Release notes and installers](https://github.com/c65llc/starboard/releases/tag/v0.17.0) · [Flow tutorial](https://starboard.uijig.com/tutorials/flows/)

<figure class="shot">
  <a href="/walkthroughs/suite/starboard-flow.webp"><img src="/walkthroughs/suite/starboard-flow.webp" width="1600" height="1000" loading="lazy" alt="Starboard's flow editor with Add a plant open: three screen cards joined by lines on the canvas, the description and three steps under it, and the flow's fields in the Inspector."></a>
  <figcaption>Starboard Flows, with Greenhouse's Add a plant flow open.</figcaption>
</figure>

## Gantry v0.21.0

`gantry evidence add-figma` renders frames from a Figma file and stores them as evidence, each with the file version it came from. Cite them beside your own captures in a defect to compare the design with what shipped. Comparing two motion traces now shows one table of timings, with what changed and what each token asks for.

[Download Gantry](https://gantry.uijig.com/#download) · [Release notes and installers](https://github.com/c65llc/gantry/releases/tag/v0.21.0) · [Evidence guide](https://gantry.uijig.com/guides/evidence/)

## Airframe v0.29.0

`airframe figma connect` writes Code Connect templates for components that name their Figma node, ready to publish with Figma's own command. `airframe import resolver` reads a DTCG resolver document with its token sets, and checks every combination of modes against the source before it writes. Agents can compare your tokens with an exported Figma file through a read-only tool.

[Download Airframe](https://airframe.uijig.com/#download) · [Release notes and installers](https://github.com/c65llc/airframe/releases/tag/v0.29.0) · [Figma guide](https://airframe.uijig.com/guides/figma/)

If you already have a desktop app, choose **Check for Updates…** to get the new version. The [release history](/releases/) lists every version of all three tools.
