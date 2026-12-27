---
title: Add motion to an app with all three tools
description: Take Lull, a small breathing timer, through motion in all three tools. Name every transition as a token with a reduced value, say which states each screen has and what every tap, swipe and timer does, then trace the build and let a gate catch the animation that plays off its token.
order: 16
cover:
  image: /walkthroughs/motion/airframe-transition.webp
  second: /walkthroughs/motion/app-setup.webp
  tools: [airframe, starboard, gantry]
  alt: Airframe's sheet-enter transition token beside Lull's set-up sheet risen on a phone
---

## The example

Lull is a breathing timer for the web, laid out for a phone. You pick a session, a sheet rises to set it up, and an orb swells and shrinks to pace each breath. Almost everything it does is motion, which makes it a good place to see how the three tools handle it:

- **Airframe** names how things move. A `transition` token is a duration, a delay and a curve, and each has a value for people who ask for less motion, or says why not.
- **Starboard** says which states each screen has, what every tap, swipe, key and timer does, and which transition token carries each change.
- **Gantry** holds the build to both. A Playwright test traces the animations each action starts, and a gate checks each one against its token.

Every screenshot on this page is replayed from `content/walkthroughs/motion/tour.yaml`. [Download the Lull example](/lull-example.tar.gz) or open `examples/lull` in the [UI Jig repository](https://github.com/c65llc/ui-jig). [Open Lull](/example/lull/), or try it right here:

<figure class="demo">
  <iframe class="demo-frame phone" src="/example/lull/?seed=practised" title="Lull, the motion example" loading="lazy"></iframe>
  <figcaption>Lull with a few sessions done. Tap a card to raise the sheet, start a session, or open History and swipe a row left.</figcaption>
</figure>

<ol class="steps-strip">
  <li><strong>1. Airframe</strong>Six durations, five curves (two of them springs), nine transitions and their reduced values</li>
  <li><strong>2. Starboard</strong>Eight screens with states, gestures, timers and a transition on every change</li>
  <li><strong>3. Gantry</strong>Seven motion rulings, traces and clips in two passes, and a defect the gate found</li>
</ol>

<figure class="shot">
  <div class="shot-pair">
    <a href="/walkthroughs/motion/app-today.webp"><img src="/walkthroughs/motion/app-today.webp" width="780" height="1688" alt="Lull's Today screen, a streak above three session cards"></a>
    <a href="/walkthroughs/motion/app-setup.webp"><img src="/walkthroughs/motion/app-setup.webp" width="780" height="1688" alt="The set-up sheet risen over Today, with a pattern menu, a length and a Start button"></a>
  </div>
  <figcaption><code>?seed=practised</code>: Today with a streak. Tapping a card raises the set-up sheet on <code>sheet-enter</code>, a spring that arrives fast and settles without overshoot.</figcaption>
</figure>

## 1. Name the motion in Airframe

### Durations and curves

Motion starts as primitives in `design-system/tokens/primitive.tokens.json`: `motion.duration` runs from `none` (0 ms) through `instant` (100), `quick` (160), `medium` (280) and `slow` (420) to `breath` (4 s), and `motion.ease` holds five curves. Two of the curves carry a spring as well. Airframe's `spring` extension records the mass, stiffness and damping, and the `cubicBezier` value stays the fallback for platforms that can't play one.

<figure class="shot">
  <a href="/walkthroughs/motion/airframe-motion.webp"><img src="/walkthroughs/motion/airframe-motion.webp" width="1600" height="1000" alt="Airframe's Tokens view on Lull's motion group, durations from none to breath and five curves"></a>
  <figcaption>Airframe › Tokens, the motion group. Each curve shows its control points, and a spring shows its mass, stiffness and damping.</figcaption>
</figure>

### Transitions

A `transition` token puts a duration, a delay and a curve together, and names what it is for. Lull has nine: the sheet rising and sinking, pages pushing and fading, the welcome cards stepping, a row's Delete revealing, the saved toast, and the orb's inhale and exhale.

```json
"sheet-enter": {
  "$type": "transition",
  "$value": {
    "duration": "{motion.duration.medium}",
    "delay": "{motion.duration.none}",
    "timingFunction": "{motion.ease.settle}"
  },
  "$description": "A sheet rising from the bottom edge."
}
```

<figure class="shot">
  <a href="/walkthroughs/motion/airframe-transition.webp"><img src="/walkthroughs/motion/airframe-transition.webp" width="1600" height="1000" alt="The sheet-enter transition token in the inspector: 280 ms at its base, 100 ms when reduced, and its CSS, Swift and Kotlin names"></a>
  <figcaption>The inspector shows the token's value in each motion mode and the name each platform emits for it.</figcaption>
</figure>

The CSS build writes a shorthand you can drop into a `transition` property, and plays the spring as a `linear()` curve:

```css
--motion-ease-settle: linear(0, 0.0189 2.28%, 0.0809 5.12%, …, 0.9913 73.83%, 1);
--sheet-enter: var(--sheet-enter-duration) var(--sheet-enter-timing-function) var(--sheet-enter-delay);
```

```css
.sheet { transition: transform var(--sheet-enter), opacity var(--sheet-enter); }
```

Swift and Kotlin get a `MotionTransition` each (`tokens.sheetEnter.animation` in SwiftUI, `.spec()` in Compose), so the native apps read the same tokens.

### Less motion

`airframe.yaml` declares a `motion` axis next to the appearance. The web binds it to a `data-motion` attribute and also to the `prefers-reduced-motion` media query. The native platforms bind it to their Reduce Motion setting:

```yaml
modes:
  motion: {values: [standard, reduced], base: standard, binding: runtime,
           web: {attr: data-motion, also: {reduced: "@media (prefers-reduced-motion: reduce)"}}}
```

`themes/reduced.tokens.json` gives the reduced values: the sheet and the fade play in 100 ms, and push, step and reveal don't move at all. The orb's breath is the one exception. It is the pacing, not decoration, so it keeps its four seconds, and the token says why in an `exempt` reason, so `airframe lint` doesn't warn about it.

<figure class="shot">
  <a href="/walkthroughs/motion/airframe-reduced.webp"><img src="/walkthroughs/motion/airframe-reduced.webp" width="1600" height="1000" alt="Editing sheet-enter: 280 ms on the settle spring, with its reduced value, a 100 ms fade, beside it"></a>
  <figcaption>The reduced value of <code>sheet-enter</code>, beside the standard one, each with its own <strong>Play</strong>. <code>motion-reduced-missing</code> warns about any transition left without a reduced value.</figcaption>
</figure>

## 2. Describe how screens change in Starboard

### States

A screen lists its `states`, and a region shows in only some of them with `in:`. `session.breathe` has four, `inhale`, `hold`, `exhale` and `paused`, and each shows its own cue. The State menu draws the wireframe in any of them:

<figure class="shot">
  <a href="/walkthroughs/motion/starboard-states.webp"><img src="/walkthroughs/motion/starboard-states.webp" width="1600" height="1000" alt="Starboard's session.breathe screen in its hold state, the Hold cue in place of Breathe in"></a>
  <figcaption>Starboard › Screens, <code>session.breathe</code> in its <code>hold</code> state. The appearance and motion menus in the toolbar pick the Airframe modes the wireframe theme reads.</figcaption>
</figure>

### Gestures, timers and transitions

A region's `on:` list says what each interaction does: a trigger (a tap, a swipe, a long press, a key, or `after:` a time), an action (navigate, dismiss, set a state, reveal another region…) and the transition token that carries it. A cue moves the breath on by itself after the `breath` duration token, so the timer and the animation can never disagree:

```yaml
- region: cue-inhale
  kind: header
  label: Breathe in
  in: [inhale]
  on:
    - {trigger: tap, action: set-state, state: paused, transition: "@token:fade"}
    - {trigger: "after:motion-duration-breath", action: set-state, state: hold}
```

<figure class="shot">
  <a href="/walkthroughs/motion/starboard-source.webp"><img src="/walkthroughs/motion/starboard-source.webp" width="1600" height="1000" alt="Starboard's Source tab: the welcome screen's three states and its cards, each swiping left to the next state on the step token"></a>
  <figcaption>The Source tab. Each welcome card shows in one state and swipes left to the next on <code>@token:step</code>.</figcaption>
</figure>

Lint keeps the interactions honest. `gesture-without-alternative` wants a tap or a key for every swipe, so the welcome cards also have Back and Next. `after-without-pause` wants a way to stop a timer, so every cue can be tapped to pause. `state-unreachable` flags a state nothing leads to. A link that names no transition plays the default for the screen it leads to, which `starboard.yaml` sets per presentation:

```yaml
design:
  path: .
  transitions: {root: fade, push: push-in, sheet: sheet-enter, dialog: fade}
```

### Flows through states

A flow step can name a screen in one state, `@session.breathe~hold`, so a flow follows a screen through its states as well as from screen to screen:

<figure class="shot">
  <a href="/walkthroughs/motion/starboard-flow.webp"><img src="/walkthroughs/motion/starboard-flow.webp" width="1600" height="1000" alt="The Breathe for three minutes flow in the flow editor, its cards stepping through the breathe screen's inhale, hold and exhale states"></a>
  <figcaption>Starboard › Flows, Breathe for three minutes: Today, the sheet, then inhale, hold and exhale until Finish.</figcaption>
</figure>

### Play it

**Play**, beside the State menu, turns the wireframes into a prototype. Every region with a `to` or a tap in its `on:` list gets a hotspot, and **On this screen** lists every action, swipes and keys included. Each change moves the way its transition token says: a state change fades, a pushed screen slides in, a sheet rises. `after:` timers fire by themselves, including ones that name a duration token, so `session.breathe` cycles through inhale, hold and exhale on the same `breath` token the real app uses. Space pauses the session, as in the app. **Reduce motion** starts from the system setting and plays Lull's reduced values instead:

<figure class="shot">
  <a href="/walkthroughs/motion/starboard-play.webp"><img src="/walkthroughs/motion/starboard-play.webp" width="1600" height="1000" alt="Starboard's Play view on session.breathe, moved on by itself from inhale to hold, with the list of what the screen does beside it"></a>
  <figcaption>Starboard › Play, <code>session.breathe</code> after its first <code>after:</code> timer: the hold cue, four seconds from moving on to <code>exhale</code>. Back, Restart and Reduce motion sit above.</figcaption>
</figure>

## 3. Hold the build to it with Gantry

<figure class="shot">
  <div class="shot-pair">
    <a href="/walkthroughs/motion/app-breathe.webp"><img src="/walkthroughs/motion/app-breathe.webp" width="780" height="1688" alt="The breathing screen mid-inhale, the orb swelling under Breathe in"></a>
    <a href="/walkthroughs/motion/app-reveal.webp"><img src="/walkthroughs/motion/app-reveal.webp" width="780" height="1688" alt="History with the first session swiped open to show Delete"></a>
  </div>
  <figcaption>The orb on <code>breath-in</code>, and a History row opened on <code>reveal</code>, a spring with a little overshoot.</figcaption>
</figure>

### Rulings for motion

Seven rulings cover Lull's motion, one per kind. Each lists the tokens it rules under `motion:`, cites screens in their states (`@screen:session.breathe~hold`), and cites every region that has an `on:` list. Gantry's `interaction-unasserted` reports any gesture no ruling covers. Their assertions are the motion gate's checks and the names of the Playwright tests that trace them.

### Traces and clips

`checks/trace-motion.mjs` imports the module `gantry motion-helper` writes, and runs each action through `traceMotion`, which records every animation the action started. The app marks each moving element with `data-motion-token`, so the gate knows which token to hold it to. A second run with reduced motion emulated takes the reduced traces. With `--clips` the script also films the sheet, a breath and a swiped row as GIFs, and `--pass` records all of it as evidence in a Gantry pass.

### The gate finds a bug

`gantry motion` compared all 35 animations in pass 001 with their tokens and found one off:

```text
trace 001-web-light-fade-trace animation 1 (main#page), held to token fade, drifts:
duration 27.46ms against 160ms; …
```

Going back to Today, the page's cross-fade lasted 27 ms instead of `fade`'s 160 ms. That's too short to notice by eye, but it's a real bug. Two CSS rules of equal specificity were in the wrong order, so the entering page started its fade before it was held still, and the browser cut the reversed fade short. `--file-defects` filed it as D-001, class `motion`.

<figure class="shot">
  <a href="/walkthroughs/motion/gantry-pass.webp"><img src="/walkthroughs/motion/gantry-pass.webp" width="1600" height="1000" alt="Gantry's pass 001, seven motion rulings and the defect the motion gate found"></a>
  <figcaption>Gantry › Passes › 001. Frames below the defects hold the traces and the clips.</figcaption>
</figure>

After the fix, pass 002 traced the app again. All 34 animations were within 16 ms and 0.02 on the curve, and D-001 closed on the gate check that now keeps it fixed, `gate:motion#duration`.

<figure class="shot">
  <a href="/walkthroughs/motion/gantry-defect.webp"><img src="/walkthroughs/motion/gantry-defect.webp" width="1600" height="1000" alt="The defects list, D-001 closed, class motion, owing gate:motion#duration"></a>
  <figcaption>Gantry › Defects. The <code>motion</code> class is for animations off their token, and <code>interaction</code> is for gestures that do the wrong thing.</figcaption>
</figure>

### Run it yourself

From `examples/lull`, with the three tools installed and Playwright available:

```sh
airframe build && airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry motion --pass 002            # inspect the recorded fix
```

For a new measurement, run `gantry new pass --title "Current motion" current-motion`. Use the number in the returned folder name when asked below. The capture must be attached to a pass for Gantry to check it.

```sh
printf 'New pass number: '
read -r PASS
node checks/trace-motion.mjs --pass "${PASS:?Enter the new pass number}" && gantry motion --pass "$PASS"
```

## Go further

Each tool's site has tutorials for its part: [motion tokens in Airframe](https://airframe.uijig.com/tutorials/motion/), [states and interactions](https://starboard.uijig.com/tutorials/states/) and [Play](https://starboard.uijig.com/tutorials/play/) in Starboard, and [checking motion in Gantry](https://gantry.uijig.com/tutorials/motion/). Their guides are the reference for the details: [Airframe's motion guide](https://airframe.uijig.com/guides/motion/), [Starboard's](https://starboard.uijig.com/guides/motion/) and [Gantry's](https://gantry.uijig.com/guides/motion/).

## Replay these pictures

Each screenshot here is a shot in `content/walkthroughs/motion/tour.yaml`. After a tool release or a change to Lull, replay them:

```sh
sh scripts/tours/build-apps.sh
node scripts/tours/capture.mjs --tour motion
```
