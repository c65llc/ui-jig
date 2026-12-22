---
title: Bring an existing iOS and Android app into UI Jig
description: Import a shared palette, map a journey across SwiftUI and Compose, and link a design decision to each platform’s UI test.
order: 8
cover:
  image: /walkthroughs/almanac-calendar/editor-per-platform.webp
  second: /walkthroughs/almanac-calendar/ios-month.webp
  tools: [airframe, starboard, gantry]
  alt: A native macOS calendar window beside the same app on an iPhone
---

Choose one journey that already ships on both platforms. A list that opens a detail screen is enough to trace an action from design to implementation. Work in the app repository so the reference changes alongside the code.

## Start with the palette

Declare light and dark as appearance modes in `airframe.yaml`. Start from the colors your apps use today. If the palette is already expressed as CSS custom properties, [Airframe’s CSS importer](https://airframe.uijig.com/guides/importing/) can convert it and check the resulting values. Mark platform-specific tokens for the formats that consume them. For example, Android’s Material 3 scheme may need surface and content roles beyond the shared palette.

Configure Swift and colorset output for [Apple](https://airframe.uijig.com/guides/apple/) and Kotlin output for [Compose](https://airframe.uijig.com/guides/android/). Add the generated Swift file and asset catalog to each Xcode target that reads the colors, including extensions with their own bundle. Add the generated Kotlin source to the Android app’s source set. Keep existing theme wrappers while migrating so each platform still controls native appearance, typography, and navigation.

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/airframe-tokens.webp"><img src="/walkthroughs/almanac-calendar/airframe-tokens.webp" width="1600" height="1000" alt="Airframe’s token list for the Almanac calendar, base tokens marked as inherited." loading="lazy" decoding="async"></a>
  <figcaption>One palette, light and dark modes, in the Airframe app. This is the Almanac calendar from the <a href="/walkthroughs/almanac-calendar/">calendar walkthrough</a>, which ships on four platforms.</figcaption>
</figure>

## Trace the same journey on both platforms

In `starboard.yaml`, register iOS and Android and scope the file patterns to the first journey. In the screen registry, give the shared screens and action stable names. For a list-to-detail journey, add the SwiftUI view and Compose screen paths to each entry and give the list action a `to` destination pointing to the detail screen. Use those same region and screen names in the flow.

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/starboard-map.webp"><img src="/walkthroughs/almanac-calendar/starboard-map.webp" width="1600" height="1000" alt="Starboard’s map of the calendar, opened on the month screen with its links in and out." loading="lazy" decoding="async"></a>
  <figcaption>The registry, drawn as a map in the Starboard app. Each screen names its SwiftUI and Compose implementation.</figcaption>
</figure>

In Gantry, write the decision that should hold across both apps. Reference the Starboard action and its destination, add an iOS and Android cell, and point each cell to an existing UI test. When the decision depends on an Airframe token, cite it by name with `@token:`. Gantry checks that the references resolve. XCTest and Android instrumentation run the tests on their respective devices.

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/gantry-ruling.webp"><img src="/walkthroughs/almanac-calendar/gantry-ruling.webp" width="1600" height="1000" alt="Gantry’s page for the event-editor ruling, one cell and one UI test per platform." loading="lazy" decoding="async"></a>
  <figcaption>A ruling with one cell per platform, each pointing at that platform’s UI test.</figcaption>
</figure>

<div class="shot-pair">
<figure class="shot phone">
  <a href="/walkthroughs/almanac-calendar/ios-editor.webp"><img src="/walkthroughs/almanac-calendar/ios-editor.webp" width="394" height="852" alt="The event editor as an iOS card sheet with Cancel and Done." loading="lazy" decoding="async"></a>
  <figcaption>iOS: a card sheet.</figcaption>
</figure>
<figure class="shot phone">
  <a href="/walkthroughs/almanac-calendar/android-week-dark.webp"><img src="/walkthroughs/almanac-calendar/android-week-dark.webp" width="394" height="852" alt="The Android calendar’s week view in dark mode." loading="lazy" decoding="async"></a>
  <figcaption>Android, dark mode, from the same tokens.</figcaption>
</figure>
</div>

## Regenerate and check

From the app repository root, with the three CLIs on your path:

```sh
airframe build
starboard generate
gantry generate

airframe lint --strict
starboard lint --strict
gantry lint --strict
```

Commit the sources and generated files together. Build each app and verify the mapped journey in light and dark. Repeat for the next journey, using the shared references to record behavior and each platform’s implementation.
