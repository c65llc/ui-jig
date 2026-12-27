---
title: Design a responsive shop for phone and desktop
description: Build Hoardstone, a shop for 3D models to print and play, with all three tools. Theme it by collection with an Airframe accent group, give each screen a phone and a desktop layout in Starboard, and hold the responsive decisions with Gantry rulings and a gate.
order: 12
cover:
  image: /walkthroughs/model-shop/starboard-gallery.webp
  second: /walkthroughs/model-shop/shop-home-phone.webp
  tools: [airframe, starboard, gantry]
  alt: Starboard's gallery of the shop's screens, beside the shop's home page on a phone
---

## The example

Hoardstone is an invented web shop that sells 3D models: miniatures and terrain for tabletop games, and gear for the printers that print them. It runs on phones and desktops from one codebase, so every screen has two layouts, and some screens exist only on one of them.

[Open the running shop](/example/model-shop/) and click through it: browse, filter, spin a model in the 3D viewer, build a bundle, check out with any made-up card, and download from your library. Everything stays in your browser. The project is `examples/model-shop` in the [UI Jig repository](https://github.com/c65llc/ui-jig), or [download it](/model-shop-example.tar.gz).

<figure class="demo">
  <iframe class="demo-frame" src="/example/model-shop/" title="The Hoardstone shop, running" loading="lazy"></iframe>
  <figcaption>The shop itself, live. Resize the window below 900px to get the phone layout.</figcaption>
</figure>

<ol class="steps-strip">
  <li><strong>1. Airframe</strong>A design system with two kinds of mode</li>
  <li><strong>2. Starboard</strong>Fifteen screens, two layouts each</li>
  <li><strong>3. Gantry</strong>Responsive decisions, held by a gate</li>
</ol>

<figure class="shot">
  <a href="/walkthroughs/model-shop/shop-home-wide.webp"><img src="/walkthroughs/model-shop/shop-home-wide.webp" width="1600" height="1000" alt="The Hoardstone storefront on a desktop: a header with search and the bag, Tabletop and Print gear tabs, a hero for the Sunken Crypt terrain set, category chips, and a row of new model cards."></a>
  <figcaption>The storefront on a desktop.</figcaption>
</figure>

## 1. A design system that changes with the collection

The shop sells two kinds of thing, and each has its own colour. Tabletop models are sold in ember orange and print gear in verdigris green, in a light parchment appearance and a dark obsidian one. That is two independent axes, so `airframe.yaml` declares two modes:

```yaml
# airframe.yaml
modes:
  appearance: {values: [light, dark], binding: runtime, web: {light: ":root", dark: ":root[data-theme='dark']"}}
  collection: {values: [tabletop, print], base: tabletop, binding: runtime, group: accent, web: {attr: data-collection}}
accentGroups:
  required: [accent, accent-ink]
```

`group: accent` makes each collection an accent group. Every group must set the tokens `accentGroups.required` lists, so adding a third collection without its accent is a lint error ([`accent-group-partial`](https://airframe.uijig.com/rules/accent-group-partial/)). The shop switches the whole palette by setting `data-collection` on the page. No component knows which collection it is in.

<figure class="shot">
  <a href="/walkthroughs/model-shop/airframe-tokens.webp"><img src="/walkthroughs/model-shop/airframe-tokens.webp" width="1600" height="1000" alt="Airframe's Tokens view of the shop: obsidian, parchment, ember and verdigris primitives, each with a light and a dark value, and the collection picker in the toolbar."></a>
  <figcaption>Airframe › Tokens. The toolbar's collection picker shows the palette as each accent group sees it.</figcaption>
</figure>

### Derived colours stay derived

A selected chip sits on a wash of the accent. Written as a literal, that wash would be wrong in three of the four combinations of appearance and collection. `accent-soft` is a relative colour instead: the accent at 14% opacity, worked out again for every mode.

```json
"accent-soft": {
  "$type": "color",
  "$value": {"colorSpace": "oklch", "from": "{accent}", "components": ["l", "c", "h"], "alpha": "alpha * 0.14"}
}
```

<figure class="shot">
  <a href="/walkthroughs/model-shop/airframe-accent-soft.webp"><img src="/walkthroughs/model-shop/airframe-accent-soft.webp" width="1600" height="1000" alt="The inspector for accent-soft: its alias chain from accent to ember-600, and the derived oklch value with the alpha calculation."></a>
  <figcaption>The inspector shows the chain from <code>accent-soft</code> to the primitive it resolves to, and the derivation.</figcaption>
</figure>

### Guardrails across both axes

The button label must stay readable on every accent in every appearance, so its contrast invariant runs `forEach` over both axes:

```yaml
# design-system/invariants.yaml
- {id: accent-ink-on-accent, kind: contrast, fg: accent-ink, bg: accent, min: 4.5, forEach: [appearance, collection]}
```

<figure class="shot">
  <a href="/walkthroughs/model-shop/airframe-contrast.webp"><img src="/walkthroughs/model-shop/airframe-contrast.webp" width="1600" height="1000" alt="Airframe's Contrast view: ink on surface and muted ink on raised surfaces in light and dark, and accent-ink on accent in all four combinations of collection and appearance, every cell passing."></a>
  <figcaption>Airframe › Contrast. Eight cells, one per pair and context, all at 4.5:1 or better.</figcaption>
</figure>

### Components and their owners

Seven components own the component-tier tokens: the button, model card, price tag, badge, rating, filter rail and 3D viewer. Each names the CSS file allowed to read its tokens and the Gantry ruling it answers to. When another file reads `--model-card-bg`, `airframe lint` reports it ([`token-owner-violation`](https://airframe.uijig.com/rules/token-owner-violation/)).

<figure class="shot">
  <a href="/walkthroughs/model-shop/airframe-component.webp"><img src="/walkthroughs/model-shop/airframe-component.webp" width="1600" height="1000" alt="The model-card component: its ruling, its four owned tokens, its owner file web/css/model-card.css and the one consumer reading it."></a>
  <figcaption>Airframe › Components › model-card.</figcaption>
</figure>

## 2. One registry, two layouts per screen

The shop has one platform, the web, drawn at two form factors:

```yaml
# starboard.yaml
platforms:
  web:
    formFactors: [web-narrow, web-wide]
    roots: [web/views]
    screenFiles: ["*.js"]
design:
  path: .
```

Each screen's `layout` is the phone. A `layouts.web-wide` override redraws it for a desktop with the same region names, so a flow step such as `@model.detail#add` points at the right box at both sizes. Every module in `web/views/` is claimed by one screen, so a new view nobody registered fails lint.

<figure class="shot">
  <a href="/walkthroughs/model-shop/starboard-gallery.webp"><img src="/walkthroughs/model-shop/starboard-gallery.webp" width="1600" height="1000" alt="Starboard's Gallery: the shop's flows across the top and its screens by area, drawn in the shop's tokens."></a>
  <figcaption>Starboard › Gallery. Seven flows and fifteen screens, drawn in Hoardstone's tokens.</figcaption>
</figure>

### Widgets shared by every page

The header, the model card and the bundle deal are widgets: region trees defined once under `widgets:` and placed with `widget:`. The storefront's shelf is three model cards in a carousel on a phone and a four-column `grid` on a desktop. Both are instances of the same `model-card`.

The **Wireframe theme** switcher has a picker for each of the design system's axes. Switching `collection` to `print` repaints the wireframe in verdigris, as the real shop does.

<figure class="shot">
  <a href="/walkthroughs/model-shop/starboard-home-print-dark.webp"><img src="/walkthroughs/model-shop/starboard-home-print-dark.webp" width="1600" height="1000" alt="Starboard's screen editor showing store.home at web-narrow, drawn in dark appearance with the print collection's green accent, and the region tree on the right."></a>
  <figcaption>Starboard › Screens › store.home, with appearance dark and collection print.</figcaption>
</figure>

<div class="shot-pair">
<figure class="shot">
  <a href="/walkthroughs/model-shop/shop-home-phone.webp"><img src="/walkthroughs/model-shop/shop-home-phone.webp" width="390" height="844" alt="The storefront on a phone: the header with search on its own row, the collection tabs, the hero stacked over its copy and the category chips."></a>
  <figcaption>The same screen on a phone.</figcaption>
</figure>
<figure class="shot">
  <a href="/walkthroughs/model-shop/shop-print-dark.webp"><img src="/walkthroughs/model-shop/shop-print-dark.webp" width="1600" height="1000" alt="The storefront in dark appearance with Print gear chosen: a verdigris accent and the Clockwork Dice Tower as the hero."></a>
  <figcaption>Print gear, dark: one attribute each.</figcaption>
</figure>
</div>

### A screen only phones have

On a phone the filters open in a sheet. On a desktop there is no sheet: the same groups sit in a rail beside the results. The sheet says so with `formFactors`:

```yaml
catalog.filters:
  title: Filters
  area: catalog
  presentation: sheet
  formFactors: [web-narrow]
```

Starboard then draws and captures the sheet only at `web-narrow`, and the catalog's desktop layout can leave out its Filters button without an [`edge-parity`](https://starboard.uijig.com/rules/edge-parity/) warning. The editor offers only the phone layout for it.

<figure class="shot">
  <a href="/walkthroughs/model-shop/starboard-filters.webp"><img src="/walkthroughs/model-shop/starboard-filters.webp" width="1600" height="1000" alt="Starboard's editor showing catalog.filters as a sheet over a dimmed screen, with only the web-narrow form factor offered, and an accordion of filter groups."></a>
  <figcaption>Starboard › Screens › catalog.filters: a sheet, at web-narrow only.</figcaption>
</figure>

<div class="shot-pair">
<figure class="shot">
  <a href="/walkthroughs/model-shop/shop-filters-phone.webp"><img src="/walkthroughs/model-shop/shop-filters-phone.webp" width="390" height="844" alt="The filters sheet on a phone: Reset, Filters and Close across the top, Category and Scale groups open, and a Show 8 models button at the bottom."></a>
  <figcaption>The sheet, counting models before you apply.</figcaption>
</figure>
<figure class="shot">
  <a href="/walkthroughs/model-shop/shop-browse-wide.webp"><img src="/walkthroughs/model-shop/shop-browse-wide.webp" width="1600" height="1000" alt="The catalog on a desktop: the filter rail on the left with Terrain and 32 mm chosen, chips for both above the results, and three terrain cards."></a>
  <figcaption>The rail on a desktop.</figcaption>
</figure>
</div>

### Links that open one screen in different states

The category chips all open the catalog, each at its own category. A link says what it opens its screen with in `params`, so chips that differ only by category are not reported as copies by [`duplicate-edge`](https://starboard.uijig.com/rules/duplicate-edge/):

```yaml
- region: categories
  kind: wrap
  children:
    - {region: minis, kind: action, label: Miniatures, to: catalog.browse, params: {category: minis}}
    - {region: terrain, kind: action, label: Terrain, to: catalog.browse, params: {category: terrain}}
```

The shop reads the same name from its address, `#/browse?category=terrain`. The app map lists every link out of the storefront.

<figure class="shot">
  <a href="/walkthroughs/model-shop/starboard-map.webp"><img src="/walkthroughs/model-shop/starboard-map.webp" width="1600" height="1000" alt="Starboard's App map focused on store.home: fourteen links out, including the four category chips and both collection tabs to catalog.browse, and eight links in from other screens' logos."></a>
  <figcaption>Starboard › App map, one step from the storefront.</figcaption>
</figure>

### Fixed positions, inside a freeform

The 3D viewer is a stage with things placed on it: the turntable, a 32 mm reference and a view-mode popover in the corner. Only children of a `freeform` may have a `position`, so fixed coordinates stay inside a container made for them. The flow walk-through shows each step on either form factor. Here is the desktop viewer, with the Supports mode highlighted:

<figure class="shot">
  <a href="/walkthroughs/model-shop/starboard-walk-wide.webp"><img src="/walkthroughs/model-shop/starboard-walk-wide.webp" width="1600" height="1000" alt="Starboard's flow walk-through of Buy a miniature at step 4, web-wide: the viewer's freeform stage with the mode-supports region highlighted, and the step text below."></a>
  <figcaption>Starboard › Flows › Buy a miniature › Walk through, at web-wide.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/model-shop/shop-viewer.webp"><img src="/walkthroughs/model-shop/shop-viewer.webp" width="1600" height="1000" alt="The shop's 3D viewer in dark appearance: the model in grey with orange support lines under it, Painted, Grey and Supports buttons in the corner, a 32 mm reference circle, and Rotate, Zoom and Slice controls on the right."></a>
  <figcaption>The built viewer. Drag the stage to turn the model.</figcaption>
</figure>

## 3. Hold the responsive decisions

Six Gantry rulings record what the shop decided: the primary action, the model card, how prices and sales show, where filters go, that adding to the bag opens it over the page, and what the 3D viewer offers. Each cites the Starboard screens and the Airframe tokens and components it is about. Lint checks every one of those references.

<figure class="shot">
  <a href="/walkthroughs/model-shop/gantry-ledger.webp"><img src="/walkthroughs/model-shop/gantry-ledger.webp" width="1600" height="1000" alt="Gantry's Ledger: six rulings, model-viewer, add-to-bag, filter-placement, model-card, price-display and primary-action, all ruled, with the web cell of each."></a>
  <figcaption>Gantry › Ledger.</figcaption>
</figure>

The filter ruling is owned by `split`, because the answer is different on a phone and a desktop:

<figure class="shot">
  <a href="/walkthroughs/model-shop/gantry-ruling.webp"><img src="/walkthroughs/model-shop/gantry-ruling.webp" width="1600" height="1000" alt="The filter-placement ruling: its current answer citing catalog.browse#filter, catalog.filters and the filter-rail component and width token, its web cell, and its gate-check assertion hoardstone#filter-placement."></a>
  <figcaption>Gantry › Ruling › filter-placement.</figcaption>
</figure>

Every ruling is asserted by a check in the shop's gate, `checks/hoardstone.mjs`. One check reads the filter rail's CSS and confirms the rail is hidden below 900px and shown above it, with the Filters button hidden there. Another confirms that adding to the bag opens the bag sheet over the current page. Each check proves it can still fail on a known-bad case before it is trusted:

```sh
gantry sweep
```

```text
gates hoardstone: examined 6, findings 0
```

<div class="shot-pair">
<figure class="shot">
  <a href="/walkthroughs/model-shop/shop-bag-phone.webp"><img src="/walkthroughs/model-shop/shop-bag-phone.webp" width="390" height="844" alt="The bag sheet over a model page on a phone: a model, a pack of barrels and a warband bundle, the subtotal, the bundle saving and a Check out button."></a>
  <figcaption>The bag opens over the page you are on, as ruled.</figcaption>
</figure>
</div>

## Capture the shop for evidence

`starboard.yaml` names a capture script. `starboard capture` writes a plan of every shipped screen at every form factor it is drawn at, and the script screenshots each one from the static app: 27 shots, with no desktop filters sheet. With `--pass`, each frame is recorded as Gantry evidence for a design pass:

```sh
starboard capture --pass 001
```

## Try it

```sh
# Run in examples/model-shop in the repository or model-shop in the download.
python3 -m http.server 8000 --bind 127.0.0.1 --directory web   # the shop, at http://127.0.0.1:8000/
```

Run the checks in a second terminal from the same project folder.

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep
```

<figure class="demo">
  <iframe class="demo-frame" src="https://starboard.uijig.com/app/?demo=model-shop#/gallery" title="Starboard with the model shop example open" loading="lazy"></iframe>
  <figcaption>Starboard, with the shop open. Edits stay in this tab.</figcaption>
</figure>

Every picture on this page is replayed from the example by `scripts/tours/capture.mjs`, following `content/walkthroughs/model-shop/tour.yaml`. When the tools' apps or the shop change, the pictures are captured again.
