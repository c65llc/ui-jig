# Model shop example

Hoardstone, an invented web shop for 3D models to print at home and play at the table, taken from design system to enforced UI with all three tools. One codebase serves phones and desktops, so every screen has a phone layout and a desktop one. It is the project behind [Design a responsive shop for phone and desktop](https://uijig.com/walkthroughs/model-shop/).

## Run it

From this directory, serve the static shop with Python 3 and visit http://127.0.0.1:8000/. Everything you do (the bag, purchases, follows) stays in your browser's local storage.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

Add `?seed=bag`, `?seed=owned` or `?seed=bundle` to the address to start with a full bag, a library of owned models or a half-built bundle, and `?theme=dark` or `?collection=print` to start in another mode. `?seed=empty` starts afresh.

From a separate terminal in this same directory, run the checks. The gate uses Node.js and has no npm dependencies.

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep
```

`starboard capture` screenshots every shipped screen at each form factor it is drawn at, through `checks/capture.mjs`, which needs Playwright: `npm i playwright` in this folder, or `npm i -g playwright`. Add `--pass 001` to record the frames as Gantry evidence.

Open this folder in the [Airframe](https://airframe.uijig.com/app/), [Starboard](https://starboard.uijig.com/app/) and [Gantry](https://gantry.uijig.com/app/) web apps to see what the walkthrough's screenshots show.

## What it exercises

- **Airframe:** two runtime mode axes, `appearance` and an accent group `collection` (tabletop ember, print gear verdigris); relative colours (`accent-soft`, the ember and verdigris ramps); contrast invariants across both axes and a touch-target floor; seven components with owners and rulings; CSS consumers checked token by token.
- **Starboard:** fifteen screens at `web-narrow` and `web-wide` with `layouts` overrides; widgets (`site-header`, `model-card`, `bundle-deal`); `grid`, `wrap`, `carousel`, `overlay`, `split`, `sidebar`, `scroll`, `freeform`, `popover`, `tab-group`, `accordion`, `disclosure` and `footer` containers with alignment, padding and gaps; sheets and dialogs; a proposed screen and flow; a `requires` vocabulary; link `params` and a screen drawn only at `web-narrow` (`formFactors`); a `capture` command; reverse coverage of `web/views/*.js`.
- **Gantry:** six rulings citing screens, widgets, tokens and components, each asserted by a check in the `hoardstone` gate with a selftest.

## Find the sources

| Files | Purpose |
| --- | --- |
| `airframe.yaml`, `design-system/` | Tokens (primitive, semantic, component, dark, print and print-dark themes), invariants, components and the built JSON contract |
| `starboard.yaml`, `docs/flows/` | Fifteen screens, seven flows and generated wireframes, themed by the design system |
| `gantry.yaml`, `docs/design/` | Rulings that cite tokens, components, widgets and screens |
| `web/` | The static shop: `index.html`, `app.js` (routing and state), `views/` (one module per screen), `css/` (one file per component), `data/`, and `tokens.css` built by Airframe |
| `checks/` | The gate (`hoardstone.mjs`) and the capture script (`capture.mjs`) |

Link `params` and screen `formFactors` need a Starboard build with c65llc/starboard#98. After editing, regenerate derived files with `airframe build`, `starboard generate` or `gantry generate`.
