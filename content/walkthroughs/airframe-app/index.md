---
title: Tune a colour in the Airframe app
description: Change a design token in the Airframe app and follow it everywhere it goes. Pick the colour in OKLCH, preview every generated file it changes, save, then check contrast and the specimen.
order: 2
cover:
  image: /walkthroughs/airframe-app/picker.webp
  tools: [airframe]
  alt: "The token's edit form with the colour picker open at oklch(44% 0.14 150), and what each platform will write."
  kind: GUI walkthrough
---

**[Open Greenhouse in Airframe](https://airframe.uijig.com/app/?demo=greenhouse#/tokens/leaf-600)** · Demo edits stay in this tab. Open the downloaded folder to save to disk or share changes between tools.

Everything here happens in the Airframe app: the [desktop app](https://airframe.uijig.com/guides/desktop/) or the same app in your browser at [airframe.uijig.com/app/](https://airframe.uijig.com/app/). A save writes the token’s JSON and every file the project generates from it, the same as `airframe build`. For Greenhouse that is its CSS and the JSON contract; a project with native platforms gets Swift, Kotlin or XAML too.

## Find the token

[Download Greenhouse](/greenhouse-example.tar.gz), unpack it, and open the folder from the app’s start screen. The **Tokens** view lists every token by tier, with a column for each appearance or density that changes a value. Select **leaf-600**, the green behind Greenhouse’s primary buttons.

<figure class="shot">
  <a href="/walkthroughs/airframe-app/tokens.webp"><img src="/walkthroughs/airframe-app/tokens.webp" width="1400" height="880" alt="Airframe's Tokens view of Greenhouse with leaf-600 selected and its value in each mode and emitted names in the Inspector." loading="lazy" decoding="async"></a>
  <figcaption>The Inspector shows the token’s type, tier, the alias chain for each mode, and the name each platform emits.</figcaption>
</figure>

## Pick the new colour

Choose **Edit** in the Inspector, then **Pick a colour for Value**. The picker opens on the current colour and works in OKLCH: lightness, chroma and hue, each with a slider and an exact field. Set **Lightness** to 0.44 and **Chroma** to 0.14 for a deeper green.

<figure class="shot">
  <a href="/walkthroughs/airframe-app/picker.webp"><img src="/walkthroughs/airframe-app/picker.webp" width="1400" height="880" alt="The token's edit form with the colour picker open at oklch(44% 0.14 150), and what each platform will write." loading="lazy" decoding="async"></a>
  <figcaption>Under the sliders: what every platform writes for this colour, and a warning when a platform has to map it into its gamut.</figcaption>
</figure>

## Preview, then save

Select **Use this colour**, then **Preview**. The preview opens beside the form and lists every file the save will write and what changes in each, before anything is written.

<figure class="shot">
  <a href="/walkthroughs/airframe-app/preview.webp"><img src="/walkthroughs/airframe-app/preview.webp" width="1400" height="880" alt="The preview beside the form, listing every generated file the save will change." loading="lazy" decoding="async"></a>
  <figcaption>Preview first: Save stays disabled until there is a change to write.</figcaption>
</figure>

Select **Save**. Back in **Tokens**, leaf-600 shows the new value in both appearances, and every alias that reads it, such as accent, follows.

<figure class="shot">
  <a href="/walkthroughs/airframe-app/saved.webp"><img src="/walkthroughs/airframe-app/saved.webp" width="1400" height="880" alt="Back in the Tokens view, leaf-600 now darker in both appearances." loading="lazy" decoding="async"></a>
  <figcaption>leaf-600 is now oklch(44% 0.14 150), #006622.</figcaption>
</figure>

```json title="design-system/tokens/primitive.tokens.json"
"leaf": {
  "$type": "color",
  "600": {
    "$value": { "colorSpace": "oklch", "components": [0.44, 0.14, 150] }
  }
}
```

## Check contrast and the specimen

While you pick a colour, the picker says how many of its contrast checks the colour would fail, and the form lists them. **Contrast** measures every text and background pair your invariants name, in each appearance, against its minimum. A darker green raises the button label’s contrast. A lighter one could drop it below 4.5:1: the cell would turn red here, and `airframe lint` would fail.

<figure class="shot">
  <a href="/walkthroughs/airframe-app/contrast.webp"><img src="/walkthroughs/airframe-app/contrast.webp" width="1400" height="880" alt="The Contrast view checking every text and background pair after the change." loading="lazy" decoding="async"></a>
  <figcaption>Every pair in both appearances, with the ratio and the minimum it must meet.</figcaption>
</figure>

**Components** shows what each component owns: its tokens, the files that implement it, and the Gantry ruling that governs it.

<figure class="shot">
  <a href="/walkthroughs/airframe-app/components.webp"><img src="/walkthroughs/airframe-app/components.webp" width="1400" height="880" alt="The button component, with the tokens it owns, the files that implement it and its Gantry ruling." loading="lazy" decoding="async"></a>
  <figcaption>The button component and where it is implemented.</figcaption>
</figure>

**Specimen** draws the whole system, colours, type and spacing, so you can see the change in context before you commit.

<figure class="shot">
  <a href="/walkthroughs/airframe-app/specimen.webp"><img src="/walkthroughs/airframe-app/specimen.webp" width="1400" height="880" alt="The Specimen view drawing the palette, type and spacing with the new leaf-600." loading="lazy" decoding="async"></a>
  <figcaption>The colour sheet with the new accent in light and dark.</figcaption>
</figure>

## Next

- [Add a screen in the Starboard app](/walkthroughs/starboard-app/): its wireframes are themed with these tokens.
- Airframe’s [colour guide](https://airframe.uijig.com/guides/colors/) covers palettes, relative colours and stacked contrast.
