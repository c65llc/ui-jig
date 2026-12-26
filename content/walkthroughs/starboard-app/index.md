---
title: Add a screen in the Starboard app
description: Give Greenhouse a new screen without writing YAML. Create it, lay it out from the library, link it from another screen, check the app map, and read what lint finds.
order: 3
cover:
  image: /walkthroughs/starboard-app/regions.webp
  tools: [starboard]
  alt: "The screen laid out from the library, a header, a text line, a list and a primary action, with the action selected in the Inspector."
  kind: GUI walkthrough
---

**[Open Greenhouse in Starboard](https://starboard.uijig.com/app/?demo=greenhouse#/screens/plants.detail)** · Demo edits stay in this tab. Open the downloaded folder to save to disk or share changes between tools.

Everything here happens in the Starboard app: the [desktop app](https://starboard.uijig.com/getting-started/install/) or the same app in your browser at [starboard.uijig.com/app/](https://starboard.uijig.com/app/). Each change is written to `docs/flows/screens.yaml`, so the result is the same plain text the [code walkthroughs](/walkthroughs/end-to-end/) edit by hand.

## Open the project

[Download Greenhouse](/greenhouse-example.tar.gz), a small plant-care app, unpack it, and open the folder from the app’s start screen. Choose **Screens** in the toolbar and pick **plants.detail** from the screen picker (⌘P).

<figure class="shot">
  <a href="/walkthroughs/starboard-app/start.webp"><img src="/walkthroughs/starboard-app/start.webp" width="1400" height="880" alt="The plant detail screen, whose watering history list fills the rest of the screen." loading="lazy" decoding="async"></a>
  <figcaption>The plant screen. Its watering history list grows with every watering, so it is worth a screen of its own.</figcaption>
</figure>

## Create the screen

Open the screen picker and choose **New screen…**. Give the screen the title **Watering history** and keep the **plants** area. The ID follows both, `plants.watering-history`; shorten it to `plants.history`. The **push** presentation means it opens on top of the plant screen. A new screen starts as proposed: designed, and still to be built.

<figure class="shot">
  <a href="/walkthroughs/starboard-app/new-screen.webp"><img src="/walkthroughs/starboard-app/new-screen.webp" width="1400" height="880" alt="The New screen dialog with the title Watering history and the ID plants.history." loading="lazy" decoding="async"></a>
  <figcaption>The ID is dotted and lower-case: the area, then the screen.</figcaption>
</figure>

Select **Add screen**. The new screen opens empty. Fill in **Purpose** in the Inspector: one sentence that says what the screen is for, which lint asks every screen to have.

<figure class="shot">
  <a href="/walkthroughs/starboard-app/empty-screen.webp"><img src="/walkthroughs/starboard-app/empty-screen.webp" width="1400" height="880" alt="The new, empty plants.history screen, with the problems count in the toolbar." loading="lazy" decoding="async"></a>
  <figcaption>An empty layout. The problems count in the toolbar shows what lint has found so far.</figcaption>
</figure>

## Lay it out from the library

The left sidebar is the library: every region kind, grouped as Layout, Navigation, Content and Controls, plus your project’s widgets. Drag a region onto the canvas, or select it and press **Enter** to add it after the selection. Add a **header**, a **text** line, a **list** and a **primary-action**, and name each one in the Inspector as you go.

<figure class="shot">
  <a href="/walkthroughs/starboard-app/regions.webp"><img src="/walkthroughs/starboard-app/regions.webp" width="1400" height="880" alt="The screen laid out from the library, a header, a text line, a list and a primary action, with the action selected in the Inspector." loading="lazy" decoding="async"></a>
  <figcaption>Region names (title, last-watered, waterings, water-now) are what flows, rulings and code refer to.</figcaption>
</figure>

With **water-now** selected, set **Navigates to** to `plants.detail`. That link is a `to:` in the YAML, and it is what the app map and flows follow.

## Link it from the plant screen

Go back to **plants.detail**, select its **history** list and set **Navigates to** to `plants.history`. The new screen is now reachable, so lint stops flagging it as unreachable.

<figure class="shot">
  <a href="/walkthroughs/starboard-app/link.webp"><img src="/walkthroughs/starboard-app/link.webp" width="1400" height="880" alt="Back on the plant screen, the history list selected and set to navigate to plants.history." loading="lazy" decoding="async"></a>
  <figcaption>The Inspector edits whichever region is selected in the layout tree or on the canvas.</figcaption>
</figure>

Choose **App map** to see every screen and every link between them. Greenhouse is small enough to open with every screen in view; a larger one opens on the first screen and those it links to, and **All screens** shows the rest.

<figure class="shot">
  <a href="/walkthroughs/starboard-app/map.webp"><img src="/walkthroughs/starboard-app/map.webp" width="1400" height="520" alt="The app map with the new Watering history screen linked from the plant screen." loading="lazy" decoding="async"></a>
  <figcaption>plants.detail and plants.history now link to each other: one line, an arrowhead at each end. The new screen is dashed because it is still proposed.</figcaption>
</figure>

## See the YAML and what lint finds

Open **plants.history** and choose the **Source** tab. It opens at the entry the app wrote into `screens.yaml`, read-only while it parses, and any problems under it. The app map and wireframes in `docs/flows/generated` are written with it, so nothing is out of date.

<figure class="shot">
  <a href="/walkthroughs/starboard-app/source.webp"><img src="/walkthroughs/starboard-app/source.webp" width="1400" height="880" alt="The Source tab showing the YAML the app wrote for plants.history in screens.yaml, and one problem under it: no flow references it." loading="lazy" decoding="async"></a>
  <figcaption>The same YAML you would write by hand. Select a problem to go to what it is about; Docs opens its rule.</figcaption>
</figure>

```yaml title="docs/flows/screens.yaml"
plants.history:
  title: Watering history
  area: plants
  purpose: Every time this plant was watered, newest first.
  presentation: push
  status: proposed
  layout:
    - {region: title, kind: header}
    - {region: last-watered, kind: text, label: Last watered 2 days ago}
    - {region: waterings, kind: list, label: 'Every watering, newest first'}
    - {region: water-now, kind: primary-action, label: Water now, to: plants.detail}
```

The one warning left says no flow uses the screen yet: [write one in the app](https://starboard.uijig.com/tutorials/flows/). When the page that implements the screen exists, add its file under **Files and screenshots** in the Inspector and set its status to shipped. Commit `screens.yaml` and the generated files together.

## Next

- [Tune a colour in the Airframe app](/walkthroughs/airframe-app/) changes the tokens this wireframe is themed with.
- [Review a build in the Gantry app](/walkthroughs/gantry-app/) compares captures of screens like this one and files what differs.
- Starboard’s [layout guide](https://starboard.uijig.com/guides/layout/) covers every container and its options.
