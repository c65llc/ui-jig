---
title: From design system to enforced UI
description: Follow one small app through all three tools, in screenshots. Set up a design system and its components in Airframe, wireframe the screens in Starboard, then record decisions in Gantry and hold the build to them.
order: 1
cover:
  image: /walkthroughs/suite/starboard-screen.webp
  second: /walkthroughs/suite/web-list-light.webp
  tools: [airframe, starboard, gantry]
  alt: Starboard's screen editor on the plant list, beside the running Greenhouse app
---

## The example

Greenhouse is a small plant-care web app with three screens: a list of plants, one plant’s page, and a sheet for adding a plant. Every screenshot on this page comes from the three tools’ own web apps with this one project open. The last section uses screenshots of the app itself.

[Download the Greenhouse example](/greenhouse-example.tar.gz) or open `examples/greenhouse` in the [UI Jig repository](https://github.com/c65llc/ui-jig). [Open the running app](/example/greenhouse/) to click through it.

<ol class="steps-strip">
  <li><strong>1. Airframe</strong>Tokens, guardrails and components</li>
  <li><strong>2. Starboard</strong>Screens and flows, drawn in those tokens</li>
  <li><strong>3. Gantry</strong>Decisions, evidence and gates</li>
</ol>

All three tools keep their records as files in one Git repository. Each tool’s web app opens that folder in the browser and runs the same core as its CLI, so the CLI, CI and the app report the same results.

## 1. Start the design system

Run `airframe init` in an empty project. It writes a starter: primitive, semantic and component token files, a dark theme, an `invariants.yaml` and an `airframe.yaml` with appearance and density modes. Then point the outputs at your app and add a JSON contract for Starboard to read:

```yaml
# airframe.yaml
platforms:
  web:
    emit: [css]
    out: {css: web/tokens.css}
    consumers: ["web/**/*.css"]
  json: {emit: [json]}
```

Greenhouse replaces the starter palette with warm sand neutrals, a leaf green accent and a clay colour for plants that need water. Primitives hold raw values, such as `sand-100` and `leaf-600`. Semantic tokens say what a value is for, such as `surface`, `ink`, `accent` and `due`, and the dark theme swaps what each one points at. Open the folder in the [Airframe app](https://airframe.uijig.com/app/) to see every token in every appearance and density.

<figure class="shot">
  <a href="/walkthroughs/suite/airframe-tokens.webp"><img src="/walkthroughs/suite/airframe-tokens.webp" width="1600" height="1000" alt="Airframe's Tokens view: semantic tokens such as surface, ink, accent and due, each with a light and a dark swatch and its description, and gap tokens with a value per density."></a>
  <figcaption>Airframe › Tokens. Each semantic token shows its light and dark value, its description and, for spacing, a value per density.</figcaption>
</figure>

`airframe specimen` draws the same tokens as colour, type and spacing sheets, and the app shows them under **Specimen**.

<figure class="shot">
  <a href="/walkthroughs/suite/airframe-specimen.webp"><img src="/walkthroughs/suite/airframe-specimen.webp" width="1600" height="1000" alt="Airframe's Specimen view: a colour sheet with surface, surface-raised, ink, ink-muted, border and accent swatches in light and dark."></a>
  <figcaption>Airframe › Specimen. The colour sheet, light beside dark.</figcaption>
</figure>

## 2. Set the guardrails

Invariants are the rules the palette must keep. Greenhouse requires 4.5:1 contrast for body text, secondary text, button labels and the due badge, in both appearances. It also keeps the accent’s hue stable across appearances, and holds every touch target at 44px or more at every density.

```yaml
# design-system/invariants.yaml
- {id: muted-on-surface, kind: contrast, fg: ink-muted, bg: surface, min: 4.5, forEach: [appearance]}
- {id: due-label, kind: contrast, fg: due-badge-ink, bg: due-badge-bg, min: 4.5, forEach: [appearance]}
- {id: touch-floor, kind: min-dimension, match: "*-target", min: 44, densities: all}
```

`airframe lint` measures each pair in every context it applies to. The **Contrast** view shows the matrix.

<figure class="shot">
  <a href="/walkthroughs/suite/airframe-contrast.webp"><img src="/walkthroughs/suite/airframe-contrast.webp" width="1600" height="856" alt="Airframe's Contrast view: five token pairs, each passing in light and dark, such as ink-muted on surface at 5.28:1 and 14.40:1."></a>
  <figcaption>Airframe › Contrast. Ten cells measured, none failing.</figcaption>
</figure>

## 3. Build the component toolkit

A component is a named part of the UI that owns its own tokens. Greenhouse has three: `button`, `plant-card` and `due-badge`. Each one has a YAML file that lists its tokens, the files allowed to read them, and the Gantry ruling that governs it.

```yaml
# design-system/components/button.yaml
id: button
noun: Button
ruling: "@ruling:primary-button"
tokens: [button-bg, button-ink, button-target, button-radius]
owners: [web/styles/button.css]
implementations:
  web: web/styles/button.css
```

Component tokens alias semantic ones, so `button-bg` is `{accent}` and `plant-card-bg` is `{surface-raised}`. `airframe build` writes `web/tokens.css`, and the app’s CSS reads only those custom properties.

<figure class="shot">
  <a href="/walkthroughs/suite/airframe-component.webp"><img src="/walkthroughs/suite/airframe-component.webp" width="1600" height="1000" alt="Airframe's component page for button: its ruling, owned tokens, owner file, implementation and consumers."></a>
  <figcaption>Airframe › Components › button. Its ruling, its tokens, the one file that may read them, and where they are read.</figcaption>
</figure>

## 4. Wireframe the screens in Starboard

Starboard keeps screens in `docs/flows/screens.yaml`. Each screen names its regions, and a region with `to:` links to another screen. Link the design system in `starboard.yaml` so wireframes draw in its tokens:

```yaml
# starboard.yaml
design:
  path: .
  tokens:
    font: text-body
    text-size: text-sm
```

```yaml
# docs/flows/screens.yaml (excerpt)
plants.list:
  title: My plants
  presentation: root
  files:
    web: [web/index.html]
  layout:
    - region: app-bar
      kind: bar
      children:
        - {region: title, kind: header, label: My plants}
        - {region: add, kind: primary-action, label: Add plant, to: plants.add}
```

Open the folder in the [Starboard app](https://starboard.uijig.com/app/). The screen editor draws the layout. You can add, move and relabel regions there, and it writes the changes back to `screens.yaml`.

<figure class="shot">
  <a href="/walkthroughs/suite/starboard-screen.webp"><img src="/walkthroughs/suite/starboard-screen.webp" width="1600" height="1000" alt="Starboard's screen editor showing My plants: the wireframe with a tinted app bar, a green Add plant button, the summary text and two plant cards, beside the region palette and the layout tree."></a>
  <figcaption>Starboard › Screens. The wireframe of My plants in the design system: the primary action filled with the accent, the bar tinted, the cards on the surface.</figcaption>
</figure>

A themed wireframe uses the design system’s colours, type, spacing and corners. Primary actions are filled with the accent, other actions are outlined in it, bars and tabs are tinted, and cards sit on the surface. Region names stay on the drawing, so it still reads as a wireframe whose structure you review. The **Wireframe theme** switcher redraws every wireframe in any appearance and density the design system defines. `starboard render --theme plants.list` does the same from the CLI.

<figure class="shot">
  <a href="/walkthroughs/suite/starboard-gallery-dark.webp"><img src="/walkthroughs/suite/starboard-gallery-dark.webp" width="1600" height="875" alt="Starboard's Gallery with the wireframe theme set to dark: the three Greenhouse screens drawn on the design system's dark surface with light green primary actions, and the two flows."></a>
  <figcaption>Starboard › Gallery, with the wireframe theme switched to dark.</figcaption>
</figure>

## 5. Map the flows

A flow is a Markdown file: a description, the path through the screens and numbered steps. You can [draw the path in the app](https://starboard.uijig.com/tutorials/flows/) by dragging from one screen to the next, or write it as text. Each step’s `@screen#region` reference picks the screen and the region a person acts on. `starboard lint` fails a reference to a screen or region that no longer exists.

```md
1. On @plants.list, choose @plants.list#add to open @plants.add.
2. Fill in @plants.add#details: a name, the species and how often to water.
3. Choose @plants.add#save to open @plants.detail with the new plant.
```

<figure class="shot">
  <a href="/walkthroughs/suite/starboard-flow.webp"><img src="/walkthroughs/suite/starboard-flow.webp" width="1600" height="1000" alt="Starboard's flow editor with Add a plant open: three screen cards joined by lines on the canvas, the description and three steps under it, and the flow's fields in the Inspector."></a>
  <figcaption>Starboard › Flows › Add a plant. Each row on a card is a way to leave that screen.</figcaption>
</figure>

**Walk through** plays the steps as a storyboard of themed wireframes, with the region for each step highlighted.

<figure class="shot">
  <a href="/walkthroughs/suite/starboard-walk.webp"><img src="/walkthroughs/suite/starboard-walk.webp" width="1600" height="1000" alt="Starboard's flow walk-through for Add a plant: three step cards, the wireframe of My plants, and step 1's text with its screen and destination."></a>
  <figcaption>Starboard › Flows › Add a plant › Walk through.</figcaption>
</figure>

The **App map** draws every link in `screens.yaml`, one line for each pair of screens, so you can see each place a person can go.

<figure class="shot">
  <a href="/walkthroughs/suite/starboard-map.webp"><img src="/walkthroughs/suite/starboard-map.webp" width="1600" height="831" alt="Starboard's App map: plants.add, plants.detail and plants.list with one line for each pair: save from plants.add to plants.detail, and two links each between plants.detail and plants.list and between plants.add and plants.list."></a>
  <figcaption>Starboard › App map.</figcaption>
</figure>

## 6. Build the screens

The web app reads only the generated tokens. Each page names the file it implements in `screens.yaml`, and its CSS reads component tokens only from the files each component owns.

<figure class="shot">
  <div class="shot-pair">
    <a href="/walkthroughs/suite/web-list-light.webp"><img src="/walkthroughs/suite/web-list-light.webp" width="780" height="1000" alt="The Greenhouse web app in light mode: My plants, a green Add plant button, and four plant cards, two with a clay Water today badge."></a>
    <a href="/walkthroughs/suite/web-detail-dark.webp"><img src="/walkthroughs/suite/web-detail-dark.webp" width="780" height="1000" alt="The Greenhouse web app in dark mode: the Monstera page with a peach Water today badge, a light green Mark as watered button and the watering history."></a>
  </div>
  <figcaption>The built app: My plants in light, and a plant’s page in dark. Both use the same tokens as the wireframes.</figcaption>
</figure>

## 7. Record the decisions in Gantry

A Gantry ruling is a decision written down once, with one answer per platform. It cites the Airframe components and tokens and the Starboard screens it is about, so `gantry lint` fails when any of them is renamed or removed.

```md
---
id: primary-button
noun: Primary button
status: ruled
owner: system
cells:
  web: A filled pill in the accent colour, never smaller than the button target.
assertions:
  - {kind: gate-check, ref: "greenhouse#button-target", platform: web}
---

Each screen has at most one primary action, drawn as @component:button.
On @screen:plants.list the primary action @screen:plants.list#add opens @screen:plants.add.
```

Open the folder in the [Gantry app](https://gantry.uijig.com/app/). The **Ledger** lists every ruling and its state on each platform.

<figure class="shot">
  <a href="/walkthroughs/suite/gantry-ledger.webp"><img src="/walkthroughs/suite/gantry-ledger.webp" width="1600" height="775" alt="Gantry's Ledger: plant-card and watering-due ruled on web, primary-button marked Open defect D-001, and pass 001 First look at the web app."></a>
  <figcaption>Gantry › Ledger.</figcaption>
</figure>

A design pass gathers screenshots of what shipped. Add them as evidence, then amend each ruling to point at the frames that show it:

```sh
gantry new pass --title "First look at the web app" first-look
gantry evidence add --platform web --appearance light --pass 001 \
  --label 001-web-detail-light detail-light.png
gantry evidence add --platform web --appearance dark --pass 001 \
  --label 001-web-detail-dark detail-dark.png
gantry amend --summary "Seen on the web app in light and dark" \
  --replaces none --change none --pass 001 \
  --evidence 001-web-detail-light --evidence 001-web-detail-dark primary-button
```

<figure class="shot">
  <a href="/walkthroughs/suite/gantry-ruling.webp"><img src="/walkthroughs/suite/gantry-ruling.webp" width="1600" height="1000" alt="Gantry's page for the primary-button ruling: its current answer with token, component and screen citations, the web cell, the gate-check assertion, and evidence from pass 001."></a>
  <figcaption>Gantry › Ledger › primary-button. The answer, its citations, the gate that checks it, and the evidence frames from pass 001.</figcaption>
</figure>

## 8. Enforce it

Each tool fails its own check when the work drifts from the system, in the app as you edit and in CI through each tool’s GitHub Action.

**Airframe** catches a palette change that breaks a guardrail. Point the dark due colour at the darker clay and lint fails before anything ships:

```text
$ airframe lint
design-system/tokens/component.tokens.json:111: error contrast-below: due-label: due-badge-ink on due-badge-bg is 3.29:1 at appearance:dark (min 4.5)
```

<figure class="shot">
  <a href="/walkthroughs/suite/airframe-lint-fail.webp"><img src="/walkthroughs/suite/airframe-lint-fail.webp" width="1600" height="275" alt="Airframe's Problems view with one error: contrast-below, due-badge-ink on due-badge-bg is 3.29:1 at appearance:dark (min 4.5)."></a>
  <figcaption>Airframe › Problems, with the header counting 1.</figcaption>
</figure>

It also catches CSS that goes around the system. A primitive read in a stylesheet, or a component’s token read outside its owner, fails lint:

```text
web/styles/plant-card.css:6:19: error primitive-read-by-consumer: platform web: --sand-100 is token sand-100, of tier primitive, which consumers may not read
web/styles/plant-card.css:8:14: error token-owner-violation: platform web: --button-ink is token button-ink of component button, but web/styles/plant-card.css matches none of its owners (web/styles/button.css)
```

**Starboard** fails a flow step that cites a region that was renamed, and a screen whose implementation file is gone.

**Gantry** runs the project’s gates. Greenhouse’s gate checks that Add plant opens the add sheet and that the button reads `button-target` for its height and width. A change that gives the button a fixed 32px height passes lint but fails the sweep:

```text
$ gantry sweep
web/styles/button.css: error gate-failed: button-target: A button must be at least button-target high and wide.
gates greenhouse: examined 2, findings 1
```

File the regression as a defect against the ruling, with the frame that shows it. The ledger marks the ruling until the defect closes.

```sh
gantry new defect --title "Mark as watered shrinks below the touch target" \
  --class regression --severity blocking --ruling primary-button --platform web --frame 001-web-detail-light
```

<figure class="shot">
  <a href="/walkthroughs/suite/gantry-defects.webp"><img src="/walkthroughs/suite/gantry-defects.webp" width="1600" height="706" alt="Gantry's Defects board: D-001 Mark as watered shrinks below the touch target, open, blocking, class regression, ruling primary-button, frame 001-web-detail-light."></a>
  <figcaption>Gantry › Defects. D-001 is open and blocking.</figcaption>
</figure>

Fix the CSS, then close the defect with the gate check that now proves the fix. Greenhouse’s `gantry.yaml` says a `regression` defect owes a gate, so Gantry refuses to close it without one.

```sh
gantry sweep
gantry close --owes gate:greenhouse#button-target D-001
```

## Run it yourself

From the unpacked example, with the three CLIs and Node.js on your path:

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep
```

All four pass on the clean example. Then try the breaks above one at a time. The next walkthroughs use the smaller checkout example to look at one cross-tool reference at a time.
