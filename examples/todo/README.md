# Almanac Tasks example

A to-do app with many lists, smart lists (My Day, Important, Planned), steps, due dates and notes, built for macOS, iOS, Android and Windows. It shares one design system with [Almanac Calendar](../calendar/) through the [Almanac base](../almanac-design/): the same tokens, components, widgets and rulings, pinned at one commit. It is the project behind the tasks walkthrough on [uijig.com](https://uijig.com/walkthroughs/).

## Run it

The standalone download needs Git and network access on the first CLI run to read the pinned Almanac base from the public UI Jig repository. The browser demo uses the included copy.

`web/` is a runnable demo of all four apps: pick a platform, appearance, contrast and density at the top. Every view's state is in the address, such as `#/android/list/launch?task=launch-post`. The clock is fixed at Wednesday 10 March 2027, 10:24.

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

## Find the sources

| Files | Purpose |
| --- | --- |
| `airframe.yaml` | Extends the Almanac base and emits it as CSS, Swift and colour sets, a Kotlin Material 3 scheme, and XAML with a high-contrast map |
| `.airframe/`, `.starboard/`, `.gantry/`, `*.lock.json` | The vendored base and the pins |
| `starboard.yaml`, `docs/flows/` | Nine screens with phone, tablet and desktop layouts, three app widgets (task row, add-a-task bar, lists sidebar) on the base's five, six flows, and the generated wireframes |
| `gantry.yaml`, `docs/design/` | Three rulings of the app's own (smart lists, where a task is added, where its details open) on the base's ten, including completing a task |
| `src/`, `tests/` | Native SwiftUI, Compose and WinUI screens that read only the generated tokens, and the UI test stubs the assertions resolve to |
| `web/`, `checks/` | The demo, which reads only `web/tokens.css`, and the tasks gate |

## What it shows next to the calendar

- **The same base, a different app.** The calendar and this app read the same `accent`, `tag-*`, `row-h` and `checkbox-*` tokens, so a change to the base reaches both when their pins move.
- **Ruled once, followed twice.** The base's rulings (navigation, colour tags, destructive confirm, density, completing a task) apply to both apps on all four platforms; each app adds only its own.
- **A phone-only home.** The Lists screen exists only on phones (`formFactors: [phone]`); tablets and desktops show the lists as a sidebar, and Starboard keeps their layouts from expecting a link to it.
