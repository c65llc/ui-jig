---
title: Build a game for three platforms
description: Take Ninefold, a small sudoku game for iOS, Android and the web, through all three tools. Give it a design system of its own, draw its screens once for every platform, hold each build to the same rulings, then capture the web build and file what the screenshots show.
order: 13
cover:
  image: /walkthroughs/sudoku/starboard-board.webp
  second: /walkthroughs/sudoku/game-midgame.webp
  tools: [airframe, starboard, gantry]
  alt: Starboard's board screen for the game, beside a game in progress on a phone
---

## The example

Ninefold is a sudoku game with a native iOS app (SwiftUI), a native Android app (Jetpack Compose) and a web page. One design system styles all three, one set of screens describes all three, and one set of rulings holds all three to the same behaviour. Every screenshot on this page is replayed from `content/walkthroughs/sudoku/tour.yaml`, so when a tool or the game changes, the pictures follow.

[Download the Ninefold example](/sudoku-example.tar.gz) or open `examples/sudoku` in the [UI Jig repository](https://github.com/c65llc/ui-jig). [Play the web version](/example/sudoku/), or play it right here:

<figure class="demo">
  <iframe class="demo-frame phone" src="/example/sudoku/?view=game&scenario=midgame" title="Ninefold, the sudoku example, mid-game" loading="lazy"></iframe>
  <figcaption>Ninefold mid-game. Tap a cell, then a digit. This scenario's game is never saved.</figcaption>
</figure>

<ol class="steps-strip">
  <li><strong>1. Airframe</strong>Five seed colours, light and dark, three densities, 22 invariants</li>
  <li><strong>2. Starboard</strong>Seven screens on iOS, Android and the web</li>
  <li><strong>3. Gantry</strong>Twelve rulings with a cell per platform, a gate, a pass and a defect</li>
</ol>

## 1. A design system of its own

A sudoku board is a grid of 81 cells, and every cell can be in one of several states at once: given or entered, selected, in the selected cell's row or box, matching the selected digit, wrong, or hinted. So the design system starts from what must stay readable in every combination of them.

### Five seeds, every step derived

Each colour ramp is one OKLCH seed, `paper`, `indigo`, `coral`, `mint` or `amber` at step 500, and ten steps built from it with relative colours (`"from": "{paper.500}"` and a lightness), so changing a seed moves its whole ramp. Semantic tokens (`surface`, `ink`, `accent`, `danger`, `hint`) pick steps per appearance. Component tokens (`cell-selected-bg`, `key-target`, `board-line`) name each part of each component. Digit size and touch targets also change with the `density` mode: compact, standard or relaxed.

<figure class="shot">
  <a href="/walkthroughs/sudoku/airframe-tokens.webp"><img src="/walkthroughs/sudoku/airframe-tokens.webp" width="1600" height="1000" alt="Airframe's Tokens view of Ninefold, with paper, indigo, coral, mint and amber ramps built from five OKLCH seeds"></a>
  <figcaption>Airframe › Tokens. Each step shows its light and dark value as hex and as OKLCH, and the density columns show the tokens that change with density.</figcaption>
</figure>

One `airframe.yaml` emits all three platforms' code from those tokens. The emitted files are the only place any of the apps gets a colour, a size or a duration:

```yaml
platforms:
  apple:
    emit: [swift, colorsets]
    out: {swift: src/ios/Ninefold/DesignTokens.swift, colorsets: src/ios/Ninefold/Assets.xcassets/Tokens/}
    options: {accentColor: accent}
  android:
    emit: [kotlin]
    out: {kotlin: src/android/app/src/main/kotlin/design/DesignTokens.kt}
    options:
      package: com.example.ninefold.design
      material3Scheme: {primary: accent, onPrimary: accent-ink, surface: surface, onSurface: ink, error: danger}
  web:
    emit: [css]
    out: {css: web/tokens.css}
```

### Invariants that know a board

The invariants check the board as it is drawn. A digit in the selected cell's row sits on a translucent veil over the cell, so its contrast is measured against both layers, bottom first. Red is kept for mistakes. Every `*-target` token is at least 44 points in every density, and the paper ramp stays neutral:

```yaml
- {id: given-digit-in-peer, kind: contrast, fg: cell-given-ink, bg: [cell-bg, cell-peer-veil], min: 7, forEach: [appearance]}
- {id: red-means-wrong, kind: hue-reserved, hue: 27, tolerance: 14, only: [danger, danger-*, coral-*, cell-conflict-*]}
- {id: touch-floor, kind: min-dimension, match: "*-target", min: 44, densities: all}
- {id: paper-is-neutral, kind: max-chroma, match: "paper-*", max: 0.03}
```

<figure class="shot">
  <a href="/walkthroughs/sudoku/airframe-contrast.webp"><img src="/walkthroughs/sudoku/airframe-contrast.webp" width="1600" height="1000" alt="Airframe's Contrast view, every pair passing, including digits on stacked cell backgrounds"></a>
  <figcaption>Airframe › Contrast. 36 cells, none failing. The stacked pairs say what they were measured on (“over cell-bg”).</figcaption>
</figure>

The first draft failed four of these checks: an entered digit on the peer, selected and hint backgrounds, and the keypad's digits. The fix was a darker `accent-strong` for entered digits, rather than a lighter set of backgrounds.

### Components with contracts

Seven components (`cell`, `board`, `key`, `tool`, `button`, `chip`, `timer`) each own their tokens, list their variants, and name the file that implements them on each platform. `cell` and `key` also carry a contract: the props, states and events every platform's version must have. Airframe emits each contract as a type in Swift and Kotlin, which is why the iOS keypad starts from `ComponentContracts.Key.resolved(digit:remaining:)`. If a file reads another component's tokens, `token-owner-violation` reports it.

<figure class="shot">
  <a href="/walkthroughs/sudoku/airframe-cell.webp"><img src="/walkthroughs/sudoku/airframe-cell.webp" width="1600" height="1000" alt="Airframe's page for the cell component, with its variants, states, contract and the tokens it owns"></a>
  <figcaption>Airframe › Components › cell: the ruling it answers to, its owned tokens, its variants and the files that implement it on each platform.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/sudoku/airframe-specimen.webp"><img src="/walkthroughs/sudoku/airframe-specimen.webp" width="1600" height="1000" alt="Airframe's specimen sheet for Ninefold in light and dark"></a>
  <figcaption>Airframe › Specimen: the same tokens as a colour sheet, light beside dark.</figcaption>
</figure>

## 2. Screens for every platform

`starboard.yaml` names three platforms and where each keeps its screens: `*View.swift` under the iOS app, `*Screen.kt` under the Android app, and the web's `web/screens/*.js` at a narrow and a wide form factor. Every file that matches must belong to a screen, so a new screen can't be added on one platform without the others knowing.

Screens don't have to ship everywhere at once. Statistics is shipped on iOS and the web but only proposed on Android, so its Android file isn't required yet. How to play exists only on the web, with a note saying why:

```yaml
help.how-to:
  title: How to play
  presentation: route
  platforms: [web]
  platformNote: The phone apps teach the rules in a first-run tour over the board.
```

The keypad, the tool row and the difficulty picker are widgets: one layout, placed on any screen as an instance. The tool row and the difficulty picker were declared to Airframe with `airframe widget declare`, which gave each styled part its own token, and then linked back with `starboard widget link`. The gallery draws every screen in the design system's tokens.

<figure class="shot">
  <a href="/walkthroughs/sudoku/starboard-gallery.webp"><img src="/walkthroughs/sudoku/starboard-gallery.webp" width="1600" height="1000" alt="Starboard's gallery of Ninefold's seven screens, drawn in its tokens"></a>
  <figcaption>Starboard › Gallery. The dashed Statistics card is proposed on one platform; its tag says which.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/sudoku/starboard-board.webp"><img src="/walkthroughs/sudoku/starboard-board.webp" width="1600" height="1000" alt="Starboard's screen editor with the board screen open, its keypad and tool-row widgets in the layout"></a>
  <figcaption>Starboard › Screens › play.board on a phone. The library on the left lists the widgets, two of them Airframe-linked. The inspector shows the board's file on each platform and the flows that pass through it.</figcaption>
</figure>

Six flows tell the game's stories (start a game, solve a puzzle, recover from a mistake, pause and resume, tune the assists, check your progress), each step pointing at the region to act on, such as `@play.board#keypad`. Walk through one, or see every way between the screens on the app map:

<figure class="shot">
  <a href="/walkthroughs/sudoku/starboard-flow.webp"><img src="/walkthroughs/sudoku/starboard-flow.webp" width="1600" height="1000" alt="Starboard walking through the solve-a-puzzle flow, step two"></a>
  <figcaption>Starboard › Flows › Solve a puzzle, step 2: the keypad highlighted on the board screen.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/sudoku/starboard-map.webp"><img src="/walkthroughs/sudoku/starboard-map.webp" width="1600" height="1000" alt="Starboard's app map of Ninefold, centred on the board screen"></a>
  <figcaption>Starboard › App map, centred on the board: what links in, what links out, and which flows pass through.</figcaption>
</figure>

Open the example in Starboard yourself. Edits stay in this tab:

<figure class="demo">
  <iframe class="demo-frame" src="https://starboard.uijig.com/app/?demo=sudoku#/gallery" title="Starboard with the Ninefold example open" loading="lazy"></iframe>
  <figcaption>Starboard, with the Ninefold example open.</figcaption>
</figure>

## 3. Rules the build is held to

Each of the twelve rulings says what is true on every platform, in a cell per platform, and how that is checked. Conflicts, for example:

```yaml
id: conflict-is-red
cells:
  ios: Every copy of a digit that repeats in a row, column or box turns cell-conflict-ink on cell-conflict-bg, and the mistake count goes up.
  android: Every copy of a digit that repeats in a row, column or box turns cell-conflict-ink on cell-conflict-bg, and the mistake count goes up.
  web: … Show conflicts in settings turns the colouring off.
assertions:
  - {kind: unit-test, ref: conflicts mark every repeated copy, platform: web}
  - {kind: gate-check, ref: "ninefold#no-literal-colour", platform: web}
  - {kind: unit-test, ref: BoardTests.testConflictsMarkEveryCopy, platform: ios}
  - {kind: unit-test, ref: GameTest.conflictsMarkEveryCopy, platform: android}
```

Gantry finds each unit test by name in that platform's tests (`node:test` on the web, XCTest on iOS, JUnit on Android), so renaming a test without the ruling breaks lint. The `ninefold` gate reads all three codebases and checks that every key is at least `key-target` tall, that pause blurs the board, and that no source file writes a colour literal. It also checks the web keypad count against the key background in both appearances with `airframe contrast --json`. Keep Airframe on your path. Like every gate, it proves it can still fail before it reports a pass.

When the design meets the screen, a ruling changes on the record. Nine 44-point keys and their gaps need 428 points, more than a 390-point phone has. So the keypad ruling was amended: on a phone the keys are `key-target` tall and share the row's width, and only the 3×3 block on a wide web page stays square. The amendment is dated and tied to pass 001, and the gate checked the new answer from then on:

```console
$ gantry amend keypad --pass 001 --change answer --replaces none \
    --summary "On a phone the nine keys are key-target tall and share the row's width …"
```

<figure class="shot">
  <a href="/walkthroughs/sudoku/gantry-ledger.webp"><img src="/walkthroughs/sudoku/gantry-ledger.webp" width="1600" height="1000" alt="Gantry's ledger of Ninefold's twelve rulings, each with a cell for iOS, Android and the web"></a>
  <figcaption>Gantry › Ledger. One row per ruling, one column per platform. The web cell of conflict-is-red has an open defect.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/sudoku/gantry-ruling.webp"><img src="/walkthroughs/sudoku/gantry-ruling.webp" width="1600" height="1000" alt="Gantry's page for the conflict-is-red ruling, with its cells, assertions and the open defect that cites it"></a>
  <figcaption>Gantry › conflict-is-red: its cells, its four assertions, and the defect that cites it.</figcaption>
</figure>

## 4. Capture the build and file what you see

`starboard capture` plans a screenshot of every shipped screen on every platform and runs the project's capture command. Ninefold's `scripts/capture.mjs` serves `web/` and opens each web screen at its form factor's size, using a `?scenario=` so the board always shows the same puzzle. The native shots come from each app's UI tests, so a web-only run asks for the web alone:

```console
$ starboard capture --platform web --comps     # once: these screenshots become the comps
$ gantry new pass --title "First playable build" first-playable
$ starboard capture --platform web --pass 001  # record them as pass 001's evidence
recorded 14 frames in pass 001
```

The `fidelity` gate compares each capture with its screen's comp, so a later pass that drifts from the design fails `gantry sweep`. Ninefold's site can't serve Git LFS files, so its frames are committed as plain git objects, and `gantry.yaml` says so with `evidence.store.backend: git`.

<figure class="shot">
  <a href="/walkthroughs/sudoku/gantry-pass.webp"><img src="/walkthroughs/sudoku/gantry-pass.webp" width="1600" height="1000" alt="Gantry's page for design pass 001, with its evidence frames"></a>
  <figcaption>Gantry › Pass 001: its rulings and defect, and every frame captured, by platform and appearance.</figcaption>
</figure>

Capturing the hint scenario in the dark appearance turned up something the invariants did not catch. The hint cell's amber background is too dark and too grey at that lightness, and comes out a muddy brown close to the conflict cell's. Every contrast check passes, and `red-means-wrong` checks hue alone, so only a look at the screen finds it, which is what the `unseen` class is for. It is filed as D-001, with the frame as its evidence:

<figure class="shot">
  <a href="/walkthroughs/sudoku/game-wide-dark.webp"><img src="/walkthroughs/sudoku/game-wide-dark.webp" width="1440" height="900" alt="Ninefold on a wide browser window in the dark appearance, with the board beside the keypad and a hint shown"></a>
  <figcaption>The web build at its wide form factor, dark. The hinted cell (row 3, column 2) reads more like a mistake than a hint.</figcaption>
</figure>

```console
$ gantry new defect --title "Hint cell reads as a mistake in dark mode" \
    --class unseen --severity polish --ruling conflict-is-red \
    --platform web --frame 001-web-play-board-hint-dark
```

<figure class="shot">
  <a href="/walkthroughs/sudoku/gantry-defects.webp"><img src="/walkthroughs/sudoku/gantry-defects.webp" width="1600" height="1000" alt="Gantry's defects board with one open defect, the hint cell that reads as a mistake in dark mode"></a>
  <figcaption>Gantry › Defects. D-001 is open against the web, citing its ruling and its frame.</figcaption>
</figure>

The fix belongs in the design system: lift `hint-soft` in the dark theme, and add an invariant that keeps the hint and conflict backgrounds apart in hue. Then a new pass shows the defect closed.

## 5. The game

The web app takes a `?scenario=` that sets up a known game without touching a saved one. That is how the captures, this page and the tests all see the same board:

<figure class="shot">
  <div class="shot-pair">
    <a href="/walkthroughs/sudoku/game-home.webp"><img src="/walkthroughs/sudoku/game-home.webp" width="780" height="1688" alt="Ninefold's start screen with a Continue card for the game in progress and a difficulty picker"></a>
    <a href="/walkthroughs/sudoku/game-midgame.webp"><img src="/walkthroughs/sudoku/game-midgame.webp" width="780" height="1688" alt="Ninefold mid-game on a phone, with the selected cell's row, column and box shaded and every matching digit highlighted"></a>
  </div>
  <figcaption><code>?view=home&amp;scenario=midgame</code>: a game to continue, the difficulty picker widget and the daily puzzle. <code>?view=game&amp;scenario=midgame</code>: the selected cell's row, column and box under the peer veil, and every other 5 highlighted. Each key counts how many of its digit are left.</figcaption>
</figure>

<figure class="shot">
  <div class="shot-pair">
    <a href="/walkthroughs/sudoku/game-notes.webp"><img src="/walkthroughs/sudoku/game-notes.webp" width="780" height="1688" alt="Ninefold with pencil marks in several cells and the Notes tool turned on"></a>
    <a href="/walkthroughs/sudoku/game-conflict.webp"><img src="/walkthroughs/sudoku/game-conflict.webp" width="780" height="1688" alt="Ninefold showing a wrong digit in red, the only red on the board"></a>
  </div>
  <figcaption><code>scenario=notes</code>: pencil marks in a 3×3 layout, with Notes on; entering a digit clears it from its peers' notes. <code>scenario=conflict</code>: the 9 entered in row 3 repeats in its column and its box, so every copy turns red, and the mistake count goes up.</figcaption>
</figure>

## Replay these pictures

Each screenshot here is a shot in `content/walkthroughs/sudoku/tour.yaml`: which app, which route, at what size and in which appearance. After a tool release or a change to the game, replay them:

```sh
sh scripts/tours/build-apps.sh
node scripts/tours/capture.mjs --tour sudoku
```

A shot that comes out the same as the committed file is left alone, so the diff shows only the screens that changed.
