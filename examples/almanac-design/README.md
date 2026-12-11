# Almanac design

The design system that the two Almanac apps share: [Almanac Calendar](../calendar/) and [Almanac Tasks](../todo/). It is one folder that all three tools read as a **base**, so each app extends it, pinned at one commit, rather than copying it:

| Tool | What the base holds | How an app takes it |
| --- | --- | --- |
| Airframe | `airframe.yaml`, `design-system/`: OKLCH tokens (a slate ramp and an indigo accent derived from one seed each, six tag colours), three mode axes (appearance, contrast, density), invariants, and six components | `extends:` in the app's `airframe.yaml`, vendored into `.airframe/base/almanac/` |
| Starboard | `starboard.yaml`, `screens.yaml`: five widgets (account header, search bar, colour picker, date and time field, list row), each declared as Airframe widget tokens in `design-system/widgets/` | `extends:` in the app's `starboard.yaml`, vendored into `.starboard/base/almanac/` |
| Gantry | `gantry.yaml`, `docs/design/rulings/`: eight rulings with one answer each for macOS, iOS, Android and Windows | `extends:` in the app's `gantry.yaml`, vendored into `.gantry/base/almanac/` |

## The modes

- **appearance**: light and dark (`themes/dark.tokens.json`).
- **contrast**: standard and high (`themes/high-contrast.tokens.json`, and `themes/dark-high-contrast.tokens.json` for the two together). High contrast turns secondary text into body text and hairlines into field outlines.
- **density**: compact (the desktop apps), standard and touch (phones and tablets). Row heights, hour heights and every `*-target` carry a value per density.

## The rules it keeps

`design-system/invariants.yaml` holds body text to 7:1 and secondary text to 4.5:1 on every surface, in every appearance and contrast; each tag colour's chip text to 4.5:1 and its dot to 3:1; the accent's hue across appearances; the red hue for destructive things only; the greys to a chroma of 0.03; and touch targets to 44 px at touch density (desktop controls may be smaller).

## Check it

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
```

The touch floor uses `densities: [touch]`, which needs an Airframe with c65llc/airframe#139.

After editing tokens, run `airframe build`; after editing widgets, `airframe widget declare <id> --from-starboard .`, `airframe build` and `starboard widget link <id>`; after editing rulings, `gantry fmt` and `gantry generate`. Then move each app's pin with `airframe extends update`, `starboard extends update` and `gantry extends update`.
