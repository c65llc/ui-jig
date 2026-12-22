# The uijig brand sheet

For anything written or drawn about the suite: sites, release notes,
social posts, slides and the social cards in [`social/`](social/).

## Names

| Name | Say | Never |
| --- | --- | --- |
| UI Jig | The suite, and uijig.com | "UIJig", "uiJig", "Ui Jig" |
| Airframe | Design tokens and components | "AirFrame" |
| Starboard | Screens, layouts and flows | "StarBoard" |
| Gantry | Rulings, defects and evidence | — |
| C65 LLC | Who makes them ("A C65 LLC project") | "C65 Inc." |

The tools are named in the suite's order, tokens then screens then
rulings: Airframe, Starboard, Gantry. Sibling lists put the other two in
the order Starboard, Airframe, Gantry.

## Lines

| | Tagline (social card) | One-liner (site description) |
| --- | --- | --- |
| UI Jig | Design tokens, screens and rulings in your repository, checked in CI. | Airframe, Starboard and Gantry: design tokens, screens and rulings in your repository, checked in CI. |
| Airframe | Design tokens with structure, defined, checked and built from a typed source. | Design tokens with structure: a Go CLI for defining, checking and building design tokens from a typed source. |
| Starboard | One reference for every platform: screens and flows as plain text, checked in CI. | Keep your product's screens and user flows as plain text in your repository: one reference for every platform, checked in CI. |
| Gantry | Design rulings, defects and evidence in Git, enforced in CI. | Keep design rulings and defects in Git and enforce your cross-platform design process in CI with Gantry. |

The one-liners are in `packages/site-kit/src/tools.ts`, which every site
reads.

## Colour

Midnight (#101e30) is the ground of every tool site and social card.
Mist (#c9d3dc) is secondary text. Each tool has one
accent and uses it only for its own things:

| | Dark scheme | Light scheme | On paper (uijig.com cards) |
| --- | --- | --- | --- |
| Airframe | Ember #dd8554 | Rust #a34c28 | #d37649 |
| Starboard | Sea #68dbc6 | #087f70 (text #065f54) | #328f80 |
| Gantry | Signal #a9cbff | #285e9c | #648bd2 |
| UI Jig | Jig orange #f77b53 | #a8401f | #f77b53 |

The values are tokens in `site-design/design-system/`; use the tokens, not
these hexes, in code.

## Type

Inter for everything, JetBrains Mono for code and commands. Headings are
heavy (700 to 760) and tight (negative letter spacing).

## Writing

Plain, short, concrete: say what a tool does for the reader, in their
words. Name the tools, not their internals. Never name private or client
projects, or anyone's email address, in public material.

## Marks

The marks are in `packages/site-kit/src/marks/`: each
glyph in one flat colour on the suite's rounded midnight tile, on a
1024 x 1024 view box: Starboard #81dfca, Gantry #abcaff, Airframe
#f1a477, UI Jig white. Show the whole tile, not the bare glyph. Do not
recolour another tool's mark, stretch it, or put it on a ground other
than midnight or white.
