# Greenhouse example

A small plant-care web app taken from design system to enforced UI with all three tools. It is the project behind [From design system to enforced UI](https://uijig.com/walkthroughs/end-to-end/).

## Run it

From this directory, serve the static app with Python 3 and visit http://127.0.0.1:8000/.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

From a separate terminal in this same directory, run the checks. The gate uses Node.js and has no npm dependencies.

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep
```

Open this folder in the [Airframe](https://airframe.uijig.com/app/), [Starboard](https://starboard.uijig.com/app/) and [Gantry](https://gantry.uijig.com/app/) web apps to see what the walkthrough's screenshots show.

The example was verified with these tool source revisions.

- [Airframe](https://github.com/c65llc/airframe/tree/691bfab153b1dd11c850d26e8f1db87a22552520)
- [Starboard](https://github.com/c65llc/starboard/tree/38f1225afec0e34b7077fb0fde0ea4bb59f64a90)
- [Gantry](https://github.com/c65llc/gantry/tree/625e80b0a96af818a9ab410b4eb34ee5df707204)

## Find the sources

| Files | Purpose |
| --- | --- |
| `airframe.yaml`, `design-system/` | Tokens (primitive, semantic, component, dark theme), invariants, components and the built JSON contract |
| `starboard.yaml`, `docs/flows/` | Three screens, two flows and generated wireframes, themed by the design system |
| `gantry.yaml`, `docs/design/` | Rulings that cite tokens, components and screens |
| `web/`, `checks/` | The static app, which reads only `web/tokens.css`, and the gate |

The walkthrough's evidence frames, design pass and defect are not committed: add them with `gantry` as the walkthrough shows. After editing, regenerate derived files with `airframe build`, `starboard generate` or `gantry generate`.
