---
title: Share one design system across several apps
description: Keep a base design system in one place, extend it from each app, lay out the shared shell in Starboard, and hold every app to it with Gantry rulings.
order: 9
cover:
  image: /walkthroughs/almanac-tasks/airframe-components.webp
  tools: [airframe, starboard, gantry]
  alt: Airframe's component list for a shared design base
---

Several apps that belong together should look like one family, and each copy of a shared palette drifts on its own. UI Jig's own desktop apps are built this way: Starboard, Gantry and Airframe share one neutral, native-feeling app chrome, kept in one base design system that each app extends, lays out and enforces with the tools themselves. This walkthrough follows that setup, so every file it names is one you can open.

## 1. Put the shared design in a base project

The base is an ordinary Airframe project. UI Jig's lives in the Airframe repository, in the [`app-design/`](https://github.com/c65llc/airframe/tree/main/app-design) folder. It holds:

- **Tokens** for system greys in light and dark, the system font stack, and the type, spacing, radius and control-size scales. Colours can be [relative colours](https://airframe.uijig.com/guides/colors/): a ramp, a hover state or a translucent fill written as OKLCH arithmetic on one seed, so moving the seed moves the family.
- **Components** for the controls every app has: button, segmented control, search field, select, source-list row, toolbar, sidebar, inspector form row and group box.
- **Invariants** that every app inherits. One checks the search field's placeholder at 4.5:1 against the field *over* the sidebar, two translucent layers composited the way a browser draws them.
- **Mode axes**: `appearance` (light, dark), `density` and `titlebar`, so a macOS overlay title bar is a mode, not a fork.

Brand identity is deliberately not in the base. Each app adds its own icon, name and tagline as its own tokens, and only its start screen uses them.

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/airframe-components.webp"><img src="/walkthroughs/almanac-tasks/airframe-components.webp" width="1600" height="1000" alt="Airframe’s inherited Almanac checkbox showing its Gantry ruling and owned tokens." loading="lazy" decoding="async"></a>
  <figcaption>A base component as an app sees it in the Airframe app: inherited from the base, with its ruling and tokens. From the <a href="/walkthroughs/almanac-tasks/">Almanac Tasks walkthrough</a>, which shares one base with the calendar.</figcaption>
</figure>

## 2. Extend it from each app

Each app's `airframe.yaml` names the base and pins it at one commit. Starboard's [`web/app/airframe.yaml`](https://github.com/c65llc/starboard/blob/main/web/app/airframe.yaml) reads:

```yaml
extends:
  name: app-design
  repo: https://github.com/c65llc/airframe
  commit: <full SHA>
  path: app-design
```

`airframe lint` and `airframe build` then run over the base and the app's own tokens as one project, and `build` writes the app's CSS. The app inherits the base's components and mode axes, and can change a base token's value only where the base marks it overridable and the app gives a reason. Then:

```sh
airframe extends vendor
```

copies the pinned base into `.airframe/base/app-design/` with a digest in `airframe.lock.json`. The web, desktop and VS Code apps read the base from that copy, since they cannot fetch from git, and lint reports a copy that no longer matches the pin.

When the base changes, `airframe extends diff` shows what moved and which of the app's files read it, and `airframe extends update` moves the pin and the copy together. See [Extending a base project](https://airframe.uijig.com/guides/extends/).

## 3. Lay out the shared shell in Starboard

Each app's own screens are in its Starboard registry, beside its product screens: the start screen, the project window, About. Starboard's `starboard.yaml` links the app's design system (`design: {path: web/app, …}`), so the apps draw those wireframes in the chrome's tokens.

The parts every screen repeats are [widgets](https://starboard.uijig.com/guides/widgets/): a window toolbar, a sidebar, a segmented control. `airframe widget declare` mints a design token for each styled part of a widget, and `starboard widget link` points the widget at them. The screen editor's library then lists those widgets under **Airframe**, with a drawing of each, ready to drag onto a screen.

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/starboard-list.webp"><img src="/walkthroughs/almanac-tasks/starboard-list.webp" width="1600" height="1000" alt="Starboard’s screen editor showing the tasks list screen." loading="lazy" decoding="async"></a>
  <figcaption>A screen built from the shared widgets in the Starboard app.</figcaption>
</figure>

## 4. Rule it in Gantry

The decisions that make the chrome what it is are Gantry rulings, one per pattern, in each app's `docs/design/rulings/`. For example:

- `chrome-no-footer`: no window has a footer or status line; the version and links live in About.
- `chrome-version-in-about`: the version is shown in About, not in the working window.
- `chrome-brand-on-start-only`: the app's icon, name and tagline appear on the start screen only.
- `chrome-library`: the screen editor's sidebar is a searchable component library.

Each ruling cites the Starboard screens it governs (`@screen:app.project-window`) and names a UI test per platform as its assertion. Gantry lint fails a ruling whose test does not exist, and a change that ships a screen nobody looked at fails [`shipped-unseen`](https://gantry.uijig.com/rules/shipped-unseen/).

<figure class="shot">
  <a href="/walkthroughs/almanac-tasks/gantry-ledger.webp"><img src="/walkthroughs/almanac-tasks/gantry-ledger.webp" width="1600" height="1000" alt="Gantry’s ledger for the tasks app, the base’s rulings and the app’s own." loading="lazy" decoding="async"></a>
  <figcaption>The ledger in the Gantry app shows the base’s rulings beside the app’s own, each with an answer per platform.</figcaption>
</figure>

## 5. Check all three in CI

Run the three linters in each app's CI:

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
```

Airframe holds the tokens to the base's invariants, Starboard checks that the screens and widgets name tokens that exist, and Gantry checks that every ruling still has its tests. A change to the base reaches an app only when that app moves its pin, in a pull request where all three checks run again.
