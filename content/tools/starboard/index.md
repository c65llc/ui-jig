---
title: Starboard
description: Document screens and flows, connect them to implementation files, and generate wireframes and app maps.
category: Screens and flows
order: 2
website: https://starboard.uijig.com
repository: https://github.com/c65llc/starboard
---

## What Starboard owns

The screen registry names screens, their regions, and the files that implement them on each platform. Markdown flow documents connect those same IDs in diagrams and steps. From that source Starboard generates maps, catalogs and grey-box wireframes for the configured form factors.

## How it connects

Gantry records can cite a full screen or a named region. For example, `@screen:checkout.cart#continue` points to the primary action on the cart. When `starboard.yaml` is present, Gantry resolves those references against the registry. A project gate can then check what the implemented link actually does.

## Try it

In the [checkout walkthrough](/walkthroughs/checkout/#describe-the-behavior-in-starboard), follow the cart action to order review and render the narrow layout. Then [rename a screen region](/walkthroughs/rename/#try-the-same-check-with-a-screen-region) to see which records need updating.
