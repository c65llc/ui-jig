# site-design: the uijig sites' design system

The design system of the four uijig sites: uijig.com and the Starboard,
Gantry and Airframe sites (their docs and landing pages). It is separate
from the apps' chrome (`app-design` in the Airframe repository): the sites
are branded and each has an accent, while the apps are neutral.

This folder is three bases in one, built with the tools it describes:

- an **Airframe** base: the tokens and their contrast invariants
  (`airframe.yaml`, `design-system/`)
- a **Starboard** base: the shared site widgets (`starboard.yaml`,
  `screens.yaml`)
- a **Gantry** base: the rulings the sites' tests hold to (`gantry.yaml`,
  `docs/design/rulings/`)

Each tool site has its own `website/airframe.yaml`, `website/starboard.yaml`
and `website/gantry.yaml`, and each one extends this folder pinned at one
commit (`extends: {name: site-design, repo: https://github.com/c65llc/ui-jig.git, commit: …, path: site-design}`).
The components that draw these widgets are in
[`packages/site-kit`](../packages/site-kit/).

## Tokens

| Family | What it is |
| --- | --- |
| `midnight` | The suite ground (#101e30) and its panels, and paper (#f3f5f8) with its border and muted text |
| `mist` | Secondary and muted text on midnight; the suite mark |
| `slate` | Light-scheme greys and quiet chrome |
| `ember`, `rust` | Airframe's accent; rust is its light-scheme accent text |
| `sea`, `lagoon` | Starboard's accent; lagoon is its dark tint |
| `signal` | Gantry's accent |
| `jig` | UI Jig's own orange |
| `face` | Inter and JetBrains Mono |

The roles a page reads are under `site-*`: `site-ground`, `site-ink`,
`site-gray-1` to `site-gray-7`, `site-text-invert`, `site-paper*`, `site-section*` (a light band inside a dark landing page), `site-tool-airframe`, `site-tool-starboard` and `site-tool-gantry` (each tool's rule colour on paper, for uijig.com's tool cards) and the
accent roles `site-accent-low`, `site-accent`, `site-accent-high`,
`site-text-accent` and `site-section-accent-text`. Dark is the base appearance (`:root`); light is
`:root[data-theme='light']`.

Only the five accent roles are `overridable`. A site overrides them with
its own family, as [`site-accents.json`](site-accents.json) lists, in both
appearances:

```yaml
extends:
  name: site-design
  repo: https://github.com/c65llc/ui-jig.git
  commit: <full commit>
  path: site-design
  overrides:
    - {token: site-accent-low, reason: Airframe's ember.}
    - {token: site-accent, reason: Airframe's ember.}
    - {token: site-accent-high, reason: Airframe's ember.}
    - {token: site-text-accent, reason: Airframe's ember.}
    - {token: site-section-accent-text, reason: Airframe's rust.}
```

The invariants run in each site's own lint, with its accent, so an accent
that fails contrast fails that site's build.

## Marketing material

[`marketing/`](marketing/) holds the brand sheet (names, lines, colours,
type, how to write about the suite) and the 1200 x 630 social cards, one
per site, rendered by `node scripts/social-cards.mjs` from these tokens and
the suite marks next to the desktop captures in `public/showcase/`.

## Checks

```sh
airframe lint && starboard lint && gantry lint
node scripts/social-cards.mjs --check
```
