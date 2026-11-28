# Checkout example

This small cart and order-review site is the runnable example for [UI Jig’s walkthroughs](https://ui-jig.neat-wand-0955.chatgpt.site/walkthroughs/).

## Run it

From this directory, serve the static app with Python 3 and visit http://127.0.0.1:8000/.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

From a separate terminal in this same directory, run the checks. The project gate uses Node.js and has no npm dependencies.

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep --gate checkout
```

The example was verified with these tool source revisions. See each repository for installation and release downloads.

- [Airframe](https://github.com/c65llc/airframe/tree/87aa050f46c40b1b3d1e7a3ab6121989041620c0)
- [Starboard](https://github.com/c65llc/starboard/tree/08343124bcdb590f70a318ac173675c31cbfd353)
- [Gantry](https://github.com/c65llc/gantry/tree/431907d0330d7ffe1eb188944d73d6365ef49918)

## Find the sources

| Files | Purpose |
| --- | --- |
| `design-system/` | Typed token and the checkout component’s Gantry ruling reference |
| `docs/flows/screens.yaml`, `docs/flows/flows/` | Cart and review screens, region IDs, and flow |
| `docs/design/rulings/` | UI decision, references into Airframe and Starboard, and gate assertion |
| `web/`, `checks/` | Runnable HTML/CSS and the destination regression check |

Use a fresh copy of the baseline for each walkthrough. After editing, regenerate derived files with `airframe build`, `starboard generate`, or `gantry generate` as appropriate.
