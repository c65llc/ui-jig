# UI Jig marketing visual inventory

The suite site's three home panels are the released Linux desktop apps,
captured on 2026-12-25 in a dark GTK theme at twice the pixel density with
Greenhouse open. The product sites' visuals are native macOS windows. All of
them use public demo checkouts. The walkthroughs use the web builds because
their embedded examples run in the browser.

## Desktop visuals

| Surface | Demo and view |
| --- | --- |
| UI Jig home panels | Greenhouse in Airframe Tokens, Starboard My plants, and Gantry Ledger |
| Starboard product site | Waypoint itinerary editor and Travel App Timeline editor |
| Gantry product site | Model Shop Ledger and Compare Split wipe with verified Hoardstone storefront capture pairs |
| Airframe product site | Model Shop token inspector and Greenhouse due-badge contrast repair |
| UI Jig and product-site social cards | The three Greenhouse desktop captures, with the existing mark and copy for each site |

### Native capture builds

| View | Source |
| --- | --- |
| Starboard Greenhouse screen on the suite site | [v0.17.0](https://github.com/c65llc/starboard/releases/tag/v0.17.0), Linux build |
| Starboard Waypoint editor on the product site | [`bf2311c5`](https://github.com/c65llc/starboard/commit/bf2311c5943e6af5b28047d1f1e713caee983199) |
| Starboard Travel App editor in the product guide | [`bf2311c5`](https://github.com/c65llc/starboard/commit/bf2311c5943e6af5b28047d1f1e713caee983199) |
| Gantry Greenhouse Ledger on the suite site | [v0.21.0](https://github.com/c65llc/gantry/releases/tag/v0.21.0), Linux build |
| Gantry Model Shop Ledger in the product guide | [`b95fefd5`](https://github.com/c65llc/gantry/commit/b95fefd584c8da90e8583dbeeb714dba8e9a2a7b) |
| Gantry Model Shop Split Wipe on the product site | [`b95fefd5`](https://github.com/c65llc/gantry/commit/b95fefd584c8da90e8583dbeeb714dba8e9a2a7b) |
| Airframe Greenhouse Tokens on the suite site | [v0.29.0](https://github.com/c65llc/airframe/releases/tag/v0.29.0), Linux build |
| Airframe Model Shop Tokens on the product site | [`9aafc5c0`](https://github.com/c65llc/airframe/commit/9aafc5c0f0813410485912fca73cad5e6107afff) |
| Airframe Greenhouse contrast repair in the product guide | [`9aafc5c0`](https://github.com/c65llc/airframe/commit/9aafc5c0f0813410485912fca73cad5e6107afff) |

## Walkthroughs

The replay inventory includes 45 tool screenshots across five walkthroughs.
The 28 example-app captures listed below already depict their own published
product examples. Their source examples did not change in the redesign.

| Walkthrough | Tool views in the replay | Existing example captures retained |
| --- | --- | --- |
| `almanac-calendar` | 6 | `macos-month.webp`, `ios-month.webp`, `android-week-dark.webp`, `windows-day-high-contrast.webp`, `macos-year.webp`, `editor-per-platform.webp`, `ios-editor.webp`, `ios-delete-repeating.webp` |
| `almanac-tasks` | 3 | `macos-my-day.webp`, `ios-lists.webp`, `android-complete.webp`, `windows-new-list.webp`, `ios-task.webp`, `calendar-and-tasks.webp` |
| `end-to-end` | 12 | `web-list-light.webp`, `web-detail-dark.webp` |
| `model-shop` | 12 | `shop-home-wide.webp`, `shop-home-phone.webp`, `shop-print-dark.webp`, `shop-browse-wide.webp`, `shop-filters-phone.webp`, `shop-viewer.webp`, `shop-bag-phone.webp` |
| `sudoku` | 12 | `game-midgame.webp`, `game-notes.webp`, `game-conflict.webp`, `game-wide-dark.webp`, `game-home.webp` |

Starboard’s `showcase/desktop.svg` and `showcase/phone.svg` matched fresh
Waypoint renders byte for byte. The three legacy `hero/trip.timeline.*.svg`
assets have no references in the current site and retain their existing public
URLs. The app and suite brand marks continue to identify the same products.
Gantry’s landing-page storefront artwork uses current light and dark evidence
captured at a matching viewport.
The product repositories keep the versioned design comps in
`docs/flows/comps/`. Airframe’s native Figma screenshots remain attached to
their feature verification records from December 12.

Part of [UI Jig #37](https://github.com/c65llc/ui-jig/issues/37).
