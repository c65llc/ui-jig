---
title: Gantry
description: Record UI rulings, defects, and evidence. Run project checks to catch regressions.
category: Decisions and checks
order: 3
website: https://gantry.uijig.com
repository: https://github.com/c65llc/gantry
---

## What Gantry owns

A ruling records the current answer for a design pattern and the assertions that hold it. A defect records where the UI diverged, the ruling it relates to, and the work owed before closing. Teams can preserve screenshots in the evidence store and link them to passes, defects and amendments.

## How it connects

Gantry lint resolves `@screen:` against Starboard and `@token:` and `@component:` against Airframe when their configurations are available. Gantry sweep runs the checks the project declares in `gantry.yaml` and reads their reports, including what they scanned and whether the check caught known-bad input.

## Visual fidelity

Gantry holds each screen to its Starboard comp. `gantry fidelity` runs as a gate: it scores each screen's capture in a pass against its comp, for how differently it looks and how differently it is laid out, and fails a screen over its threshold. An amendment can accept drift up to a score, with its reason.

The `shipped-unseen` rule fails a change that moves a ruling to `ruled`, or a screen to `shipped`, without a new frame of it on each platform. `gantry evidence add-figma` stores rendered Figma frames as evidence, pinned to the file version they came from, so a defect can cite the design beside the capture. `gantry pr-evidence` prints a table for the pull request with each touched screen's comp beside its latest capture, and `gantry fidelity --file-defects` turns a scheduled pass into one defect for each screen that drifted.

## In the app

The web and desktop apps open a project folder and edit the same records the CLI lints. The Ledger shows each ruling against each platform, Defects lists what diverged and what is owed before closing, and Compare puts two frames side by side. Amending a ruling previews the change as a diff before it is written.

**Undo** takes back the last changes made in the app, including an agent's, while the project is open. Once git has a decision, the app offers to amend it instead, so the record keeps both. The desktop app also keeps a [History](https://gantry.uijig.com/guides/desktop/#undo-and-history) of every change to the project's files for 30 days, whoever made it, and can restore any of them.

The agent panel can start a ruling, file a defect or amend one with Gantry's own tools, through an API key or, in the desktop app, the Claude Code, Codex or Gemini CLI already on your computer. Every change is shown before it is saved. The desktop app shows the count of open blocking defects on its Dock icon or in its window title. See [The Gantry app](https://gantry.uijig.com/guides/app/).

## Try it

See the whole workflow in screenshots in [From design system to enforced UI](/walkthroughs/end-to-end/#7-record-the-decisions-in-gantry): record rulings that cite tokens, components and screens, attach evidence, and enforce them with a gate.

In the [defect walkthrough](/walkthroughs/review/), break the cart’s Continue link, run the gate, and close the defect against a named check. The [rename walkthrough](/walkthroughs/rename/) shows what Gantry reports when a cross-tool reference goes stale.
