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

## In the app

The web and desktop apps edit the same token files the CLI checks: tokens by tier and mode, the contrast matrix, components, a diff between git refs and a specimen, with a colour picker that writes OKLCH. Colours can be relative, derived from another token with OKLCH arithmetic as CSS's `oklch(from …)` does, or entered as hex. A contrast invariant can check text over a stack of translucent layers.

Designers' tokens come in as well as go out. `airframe export figma` writes the variables folder Figma's own import reads, and `airframe import tokens-studio` reads a Tokens Studio export into Airframe's files, turning its themes into modes and checking that every token resolves the same. `airframe import figma` and `airframe import resolver` do the same for variables exported from Figma and for DTCG resolver documents, and `airframe figma connect` writes Code Connect templates for components that name their Figma node. See the [Figma guide](https://airframe.uijig.com/guides/figma/). Components keep their variants and typed defaults, which the app and the VS Code extension edit directly. A mode can override a value without restating the token, such as a dark colour for a token declared once in the base file.

**Undo** takes back the last changes made in the app, including an agent's, while the project is open. It writes nothing over a file that another program has changed since. The desktop app also keeps a [History](https://airframe.uijig.com/guides/desktop/#undo-and-history) of every change to the project's files for 30 days, whoever made it, and can restore any of them.

An app's project can extend a base design system pinned at a commit, from another repository or a folder in one, so several apps share one set of tokens, components and invariants. The agent panel adds and fixes tokens with Airframe's own tools, through an API key or, in the desktop app, a coding agent already on your computer. See [Colours](https://airframe.uijig.com/guides/colors/) and [Extending a base project](https://airframe.uijig.com/guides/extends/).

## Try it

See the whole workflow in screenshots in [From design system to enforced UI](/walkthroughs/end-to-end/#1-start-the-design-system): start a design system with `airframe init`, set contrast and touch-size guardrails, and build a component toolkit.

In the [checkout walkthrough](/walkthroughs/checkout/#wire-up-the-token-in-airframe), inspect one dimension token, locate its CSS consumer, and check that the emitted CSS matches the source. The [rename walkthrough](/walkthroughs/rename/) shows the boundary between Airframe’s managed files and the Gantry ruling.
