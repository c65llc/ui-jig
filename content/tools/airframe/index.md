---
title: Airframe
description: Define and lint typed design tokens. Generate values for web, Apple, Android, and Windows from the same source.
category: Design tokens
order: 1
website: https://airframe.uijig.com
repository: https://github.com/c65llc/airframe
---

## What Airframe owns

Airframe keeps the design system in typed DTCG JSON and a component inventory. Its configuration declares modes, output targets and consumer files. A build can produce CSS, neutral JSON, Swift and asset catalogs, Kotlin for Compose, or XAML resources, depending on the platforms you configure.

## How it connects

A component inventory entry links to the Gantry ruling that explains why the component exists and which pattern it follows. With `gantry.yaml` present, Airframe checks that the ruling exists and has status `ruled`. Gantry checks citations back to that component and its tokens in Gantry records.

## Visual fidelity

List the project's HTML design comps under `comps:` in `airframe.yaml`, and lint warns about each chip, button, toolbar or other part a board repeats that no component models yet. `airframe extract` lists each repeated pattern with its properties and the token each one reads, or says it is hardcoded, including styles from the stylesheets the board links. Model those parts before the screens that need them.

## Try it

See the whole workflow in screenshots in [From design system to enforced UI](/walkthroughs/end-to-end/#1-start-the-design-system): start a design system with `airframe init`, set contrast and touch-size guardrails, and build a component toolkit.

In the [checkout walkthrough](/walkthroughs/checkout/#wire-up-the-token-in-airframe), inspect one dimension token, locate its CSS consumer, and check that the emitted CSS matches the source. The [rename walkthrough](/walkthroughs/rename/) shows the boundary between Airframe’s managed files and the Gantry ruling.
