# Almanac Calendar example

A calendar with year, month, week and day views, an event's details, and the editor, built for macOS, iOS, Android and Windows from one design system. It shares that design system with [Almanac Tasks](../todo/) through the [Almanac base](../almanac-design/). It is the project behind the calendar walkthrough on [uijig.com](https://uijig.com/walkthroughs/).

## Run it

The standalone download needs Git and network access on the first CLI run to read the pinned Almanac base from the public UI Jig repository. The browser demo uses the included copy.

`web/` is a runnable demo of all four apps: pick a platform, appearance, contrast and density at the top. Every view's state is in the address, such as `#/ios/week/2027-03-10?event=design-review`. The clock is fixed at Wednesday 10 March 2027, 10:24, so screenshots never drift.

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
| `airframe.yaml` | Extends the Almanac base and emits it for every platform: CSS for the web demo, Swift and colour sets for macOS and iOS, a Kotlin Material 3 scheme for Android, and XAML with a high-contrast map for Windows |
| `.airframe/`, `.starboard/`, `.gantry/`, `*.lock.json` | The vendored base and the pins, checked against its commit |
| `starboard.yaml`, `docs/flows/` | Twelve screens with per-form-factor layouts (phone, tablet, desktop), four app widgets on top of the base's five, six flows, and the generated wireframes |
| `gantry.yaml`, `docs/design/` | Three rulings of the app's own (a busy day, the hour grid, the event editor) on top of the base's ten, each asserted on all four platforms |
| `src/` | The native screens: SwiftUI for macOS and iOS, Jetpack Compose for Android, WinUI 3 XAML for Windows, reading only the generated tokens |
| `tests/` | UI test stubs, one per ruling and platform, which Gantry resolves the assertions against |
| `web/`, `checks/` | The demo, which reads only `web/tokens.css`, and the calendar gate |

## What it shows

- **One base, four apps.** Every colour, size and radius comes from `web/tokens.css` (or its Swift, Kotlin and XAML twins), so switching appearance, contrast or density in the demo changes all four platforms at once.
- **Platforms differ only where a ruling says so.** The view switcher, where a new event starts, how the editor is presented, and how a repeating event is deleted each follow a ruling cell per platform.
- **Screens drawn per form factor.** Phone layouts use a tab bar; desktop layouts use a sidebar and an inspector. Starboard checks that each layout keeps the links it should, and leaves out the phone-only screens on the desktop.

After editing, regenerate derived files with `airframe build`, `starboard generate` or `gantry generate`. The pins move with `airframe extends update`, `starboard extends update` and `gantry extends update`.
