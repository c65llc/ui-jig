---
title: Starboard
description: Document screens and flows, connect them to implementation files, and generate wireframes and app maps.
category: Screens and flows
order: 2
website: https://starboard.uijig.com
repository: https://github.com/c65llc/starboard
---

## What Starboard owns

The screen registry names screens, their regions, and the files that implement them on each platform. Markdown flow documents connect those same IDs in a path and steps. From that source Starboard generates maps, pictures of the flows, catalogs and grey-box wireframes for the configured form factors.

## How it connects

Gantry records can cite a full screen or a named region. For example, `@screen:checkout.cart#continue` points to the primary action on the cart. When `starboard.yaml` is present, Gantry resolves those references against the registry. A project gate can then check what the implemented link actually does.

## Visual fidelity

A wireframe holds a screen's structure, not its look. A screen can also name its design comp, an image or an HTML board, for every form factor or one per form factor, and record its `fidelity`: whether the build last matched the comp, drifted from it, or was waived with a reason. Once an area has comps, lint asks for one on every shipped screen in it.

`starboard capture` takes a screenshot of every shipped screen on each platform and form factor, through a capture command the project supplies. With `--pass`, it records each screenshot as Gantry evidence for `gantry fidelity` to compare with the comp. In CI, `capture --comps` turns the screenshots into the comps themselves.

A comp can also name the Figma frame it was exported from, beside its committed PNG and the file version it came from. `starboard comps check` asks Figma which of those files have moved on since, without rendering or changing anything, and `capture --local-comps-only` refreshes the other comps while leaving Figma's to Figma.

## In the app

The web and desktop apps edit the same registry the CLI checks. The screen editor's sidebar is a searchable library of every region kind and the project's widgets, each with a drawing of its regions: drag one onto the canvas, or press Enter to add it after the selection. Layouts use the containers a design tool has, from grids, wraps, split views and sidebars to carousels, overlays, tab groups, accordions and popovers, with alignment, justification, padding and gap. Fixed positions are allowed only inside a `freeform` container, and lint flags one anywhere else. A widget's styled parts can become Airframe tokens with `airframe widget declare` and `starboard widget link`. A region can link to a page outside the app, an `https://` URL or a `mailto:` address, without it becoming a screen in any flow, and `starboard export scene --theme` hands a screen to a design tool with the design system's resolved values and where each one came from.

Flows are drawn in the app: drag screens onto the canvas, join them, and write each step against the screen and region it uses. The flow stays a Markdown file with a description, the path and numbered steps, and `starboard generate` draws it as a picture. See [Draw a flow](https://starboard.uijig.com/tutorials/flows/).

**Undo** takes back the last changes made in the app, including an agent's, while the project is open. It writes nothing over a file that another program has changed since. The desktop app also keeps a [History](https://starboard.uijig.com/guides/desktop/#undo-and-history) of every change to the project's files for 30 days, whoever made it, and can restore any of them.

The agent panel chats with the model you choose, through an API key or, in the desktop app, the Claude Code, Codex or Gemini CLI already on your computer, and shows every change before it is saved. See [Lay out a screen](https://starboard.uijig.com/guides/layout/) and [Reuse a widget](https://starboard.uijig.com/guides/widgets/).

## Try it

See the whole workflow in screenshots in [From design system to enforced UI](/walkthroughs/end-to-end/#4-wireframe-the-screens-in-starboard): wireframe screens drawn in an Airframe design system, walk a flow, and switch the wireframes to dark.

In the [checkout walkthrough](/walkthroughs/checkout/#describe-the-behavior-in-starboard), follow the cart action to order review and render the narrow layout. Then [rename a screen region](/walkthroughs/rename/#try-the-same-check-with-a-screen-region) to see which records need updating.
