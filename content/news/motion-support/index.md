---
title: Motion support in Starboard, Gantry, and Airframe
description: Name every transition as a token, say what every tap, swipe and timer does, play the screens as a prototype, and let a gate catch the animation that drifts from its token.
date: 2026-12-19
cover:
  image: /walkthroughs/motion/starboard-play.webp
  second: /walkthroughs/motion/app-setup.webp
  tools: [starboard, airframe, gantry]
  alt: Starboard's Play view on Lull's breathing screen beside the set-up sheet risen on a phone
---

Until now the three tools described how an app looks. With today's releases they also describe how it moves, and check that the build moves that way. Each tool takes its usual part: Airframe names the motion, Starboard says where it plays, and Gantry holds the build to both.

## Airframe v0.27.0

A `transition` token puts a duration, a delay and a curve together and says what it is for, such as a sheet rising or a page pushing in. Curves can carry a spring, with its mass, stiffness and damping, and keep a cubic Bézier as the fallback. Airframe writes transitions to CSS (springs play as a `linear()` curve), Swift, Kotlin and XAML.

A `motion` mode gives every transition a value for people who ask for less motion. On the web it follows `prefers-reduced-motion`, and on native platforms it follows the Reduce Motion setting. `motion-reduced-missing` warns about a transition left without a reduced value, unless the token says why it is exempt.

[Download Airframe](https://airframe.uijig.com/#download) · [Release notes and installers](https://github.com/c65llc/airframe/releases/tag/v0.27.0) · [Motion guide](https://airframe.uijig.com/guides/motion/)

<figure class="shot">
  <a href="/walkthroughs/motion/airframe-transition.webp"><img src="/walkthroughs/motion/airframe-transition.webp" width="1600" height="1000" loading="lazy" alt="Airframe's inspector on the sheet-enter transition token, with its standard and reduced values and its CSS, Swift and Kotlin names"></a>
  <figcaption>Airframe's inspector shows a transition in each motion mode and the name each platform emits for it.</figcaption>
</figure>

## Starboard v0.15.0

A screen lists its states, and a region can show in only some of them. A region's `on:` list says what each tap, swipe, long press, key or timer does, and which transition token carries the change. Flows can step through a screen's states, and lint asks for a tap or key beside every swipe and a way to pause every timer.

**Play** turns the wireframes into a prototype. Each change moves the way its token says, timers fire by themselves, and **Reduce motion** plays the reduced values.

[Download Starboard](https://starboard.uijig.com/#download) · [Release notes and installers](https://github.com/c65llc/starboard/releases/tag/v0.15.0) · [Motion guide](https://starboard.uijig.com/guides/motion/)

<figure class="shot">
  <a href="/walkthroughs/motion/starboard-play.webp"><img src="/walkthroughs/motion/starboard-play.webp" width="1600" height="1000" loading="lazy" alt="Starboard's Play view on a breathing screen that has moved on by itself from inhale to hold"></a>
  <figcaption>Starboard Play, after a timer has moved the screen from inhale to hold.</figcaption>
</figure>

## Gantry v0.19.0

Rulings can cover motion tokens and cite screens in a given state. A Playwright helper traces every animation an action starts, and `gantry motion` checks each one against its token's duration and curve, in standard and reduced motion. Traces and GIF clips are recorded as evidence and show up in pull request evidence. `interaction-unasserted` reports a gesture that no ruling covers, and a new `motion` defect class records an animation that is off its token.

[Download Gantry](https://gantry.uijig.com/#download) · [Release notes and installers](https://github.com/c65llc/gantry/releases/tag/v0.19.0) · [Motion guide](https://gantry.uijig.com/guides/motion/)

<figure class="shot">
  <a href="/walkthroughs/motion/gantry-pass.webp"><img src="/walkthroughs/motion/gantry-pass.webp" width="1600" height="1000" loading="lazy" alt="Gantry's pass with seven motion rulings and the defect the motion gate found"></a>
  <figcaption>Gantry Passes, with motion rulings and a defect the gate found.</figcaption>
</figure>

## Try it with Lull

Lull is a small breathing timer built to show all three tools working on motion. The [motion walkthrough](/walkthroughs/motion/) takes it from tokens to states to a gate that caught a page fade lasting 27 ms instead of 160 ms. You can [open Lull](/example/lull/) in your browser or download it and run the checks yourself.

Each tool's site also has a step-by-step tutorial: [motion tokens in Airframe](https://airframe.uijig.com/tutorials/motion/), [states](https://starboard.uijig.com/tutorials/states/) and [Play](https://starboard.uijig.com/tutorials/play/) in Starboard, and [checking motion in Gantry](https://gantry.uijig.com/tutorials/motion/).
