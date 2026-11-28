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

## Try it

In the [checkout walkthrough](/walkthroughs/checkout/#wire-up-the-token-in-airframe), inspect one dimension token, locate its CSS consumer, and check that the emitted CSS matches the source. The [rename walkthrough](/walkthroughs/rename/) shows the boundary between Airframe’s managed files and the Gantry ruling.
