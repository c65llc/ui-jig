# Lull: a motion example

Lull is an invented breathing and focus timer for the web, built to show motion in all three tools: how things move is a design-system decision in Airframe, what moves when is part of each screen in Starboard, and Gantry holds the running app to both. It is the project behind [Add motion to an app with all three tools](https://uijig.com/walkthroughs/motion/).

## Run it

From this directory, serve the static app with Python 3 and visit http://127.0.0.1:8000/. Sessions and settings stay in your browser's local storage.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

Add these to the address to start somewhere else:

| Query | Starts |
| --- | --- |
| `?seed=new` | at the welcome cards, as a first run |
| `?seed=practised` | with three sessions in history |
| `?motion=reduced` | with motion turned down, as Settings does |
| `?theme=dark` | in the dark appearance |
| `?freeze=1` | with the breathing and saving timers stopped, for screenshots |

Every screen state has a URL, such as `#/breathe?state=hold` or `#/welcome?step=focus`.

From a separate terminal in this directory, run the checks:

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep
```

`gantry sweep` runs two gates: `gantry motion`, which holds every animation in the latest pass's traces to its Airframe `transition` token, and `checks/lull.mjs`, which checks the source for what a trace cannot see. To trace the app again, record the traces and clips in a new pass and gate it:

```sh
npm i playwright            # here, or npm i -g playwright
gantry new pass --title "Motion check" motion-check
# Enter the number printed by gantry new pass, e.g. 003 on a clean download.
read -r PASS
node checks/trace-motion.mjs --clips --pass "${PASS:?Enter the new pass number}" && gantry motion --pass "$PASS"
```

`--clips` needs ffmpeg to turn Playwright's recordings into GIFs. `starboard capture` screenshots every screen through `checks/capture.mjs`.

Open this folder in the [Airframe](https://airframe.uijig.com/app/), [Starboard](https://starboard.uijig.com/app/) and [Gantry](https://gantry.uijig.com/app/) web apps to see what the walkthrough's screenshots show.

## What it exercises

- **Airframe:** nine `transition` tokens built from duration and curve primitives; two springs (`settle`, critically damped, and `pop`, which overshoots) that CSS plays as `linear()` and SwiftUI and Compose as springs; a `motion` mode axis bound to `prefers-reduced-motion`, with every reduced value in `themes/reduced.tokens.json`; two tokens exempt from `duration-above` and `motion-reduced-missing`, with their reasons; Swift and Kotlin outputs that show the same tokens as `MotionTransition` values.
- **Starboard:** screen `states` and region `in:`; `on:` with `tap`, `swipe-left`, `swipe-right`, `swipe-down`, `long-press`, `key:space`, `key:escape` and `after:` triggers, including `after:` a duration token's name; `set-state`, `open`, `dismiss`, `reveal`, `toggle`, `navigate` and `back` actions; `transition:` token refs and `design.transitions` defaults per presentation; `@screen~state` refs in flows; one wireframe per state.
- **Gantry:** seven rulings that list the tokens they rule under `motion:` and cite screen states; a pass of traces and GIF clips recorded by `checks/trace-motion.mjs` with the helper `gantry motion-helper` writes; the `motion` gate, a `motion` defect it found (D-001, a cross-fade that lasted 27 ms) and closed by a second pass; `interaction-unasserted` satisfied for every gesture.

## Find the sources

| Files | Purpose |
| --- | --- |
| `airframe.yaml`, `design-system/` | Tokens (primitive, semantic, component, dark and reduced-motion themes), invariants, components and the built JSON contract |
| `src/apple/`, `src/android/` | The tokens as Swift and Kotlin, to show how motion reaches native code (Lull ships no native screens) |
| `starboard.yaml`, `docs/flows/` | Eight screens with their states and interactions, five flows and generated wireframes |
| `gantry.yaml`, `docs/design/` | Rulings, passes, the defect and the evidence (traces and clips) |
| `web/` | The app: `index.html`, `app.js` (routing, page and overlay motion), `ui.js` (gestures and token reads), `views/` (one module per screen), `css/` (one file per component) and `tokens.css` built by Airframe |
| `checks/` | `trace-motion.mjs` (the traces), `gantry-motion.mjs` (written by `gantry motion-helper`), `lull.mjs` (the gate) and `capture.mjs` |

After editing, regenerate derived files with `airframe build`, `starboard generate` or `gantry generate`.
