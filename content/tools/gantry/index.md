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

## Try it

In the [defect walkthrough](/walkthroughs/review/), break the cart’s Continue link, run the gate, and close the defect against a named check. The [rename walkthrough](/walkthroughs/rename/) shows what Gantry reports when a cross-tool reference goes stale.
