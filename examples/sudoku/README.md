# Ninefold example

A small sudoku game for iOS, Android and the web, taken through all three tools. It has its own design system, and it is the project behind [Build a game for three platforms](https://uijig.com/walkthroughs/sudoku/).

## Run it

From this directory, serve the web app with Python 3 and visit http://127.0.0.1:8000/.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

The address takes a few parameters, which the walkthrough and the screenshots use:

| Parameter | Values |
| --- | --- |
| `view` | `home`, `game`, `stats`, `settings`, `how-to` |
| `scenario` | `fresh`, `midgame`, `notes`, `conflict`, `hint`, `last-cell`, `solved`, `paused`: a known game that is never saved |
| `sheet` | `pause`, `solved` |
| `theme`, `density` | `light` or `dark`; `compact`, `standard` or `relaxed` (with a scenario) |

The native apps are in `src/ios` (SwiftUI, an [XcodeGen](https://github.com/yonaskolb/XcodeGen) `project.yml`) and `src/android` (Jetpack Compose, Gradle). Both read only their generated token files.

From a separate terminal in this same directory, run the checks. The gate and web tests use Node.js without npm dependencies. Keep Airframe on your PATH. The gate uses `airframe contrast --json` to check the keypad count in both appearances.

```sh
airframe lint --strict
starboard lint
gantry lint --strict
gantry sweep
node --test "web/tests/*.test.js"
```

`starboard lint` reports three warnings on purpose: two screens reached in more than one way, and the solved dialog, which the game opens by itself rather than from a link.

Open this folder in the [Airframe](https://airframe.uijig.com/app/), [Starboard](https://starboard.uijig.com/app/) and [Gantry](https://gantry.uijig.com/app/) web apps to see what the walkthrough's screenshots show.

The example was verified with these tool source revisions.

- [Airframe](https://github.com/c65llc/airframe/tree/3b227769022779c7619fe7c8cd1516f9142dd27a)
- [Starboard](https://github.com/c65llc/starboard/tree/760f3859d2efb84d54aee8de325f4d330a58068a)
- [Gantry](https://github.com/c65llc/gantry/tree/5eee87256e30075fe6947135c8c0cb91ce0d4fa1)

## Find the sources

| Files | Purpose |
| --- | --- |
| `airframe.yaml`, `design-system/` | Tokens built from five OKLCH seed colours, light and dark, three densities; 22 invariants (contrast on stacked cell backgrounds, red reserved for mistakes, 44 pt touch targets); seven components with contracts; two widget token sets |
| `starboard.yaml`, `docs/flows/` | Seven screens across iOS, Android and the web, widgets, six flows, comps and generated wireframes |
| `gantry.yaml`, `docs/design/` | Twelve rulings with a cell per platform, a gate, a fidelity gate, design pass 001 with its evidence frames, and one open defect |
| `web/`, `src/ios/`, `src/android/` | The three apps, which read only their generated tokens |
| `checks/`, `scripts/capture.mjs` | The gate, and the command `starboard capture` runs to screenshot the web app |

## Capture the screens again

`starboard capture` plans a screenshot of every shipped screen and runs `scripts/capture.mjs`, which opens each web screen in Chromium. It needs Playwright (`npm i -D playwright`). `--platform` is new in Starboard after v0.8; an older `starboard capture` plans the native shots too and reports them as not written.

```sh
starboard capture --platform web            # screenshots in .starboard/captures/
starboard capture --platform web --pass 002 # and record them as Gantry evidence
gantry sweep                                # the fidelity gate compares them with the comps
```

The iOS and Android shots come from each app's UI tests on a Mac or an emulator. After editing, regenerate derived files with `airframe build`, `starboard generate` or `gantry generate`.
