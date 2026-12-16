---
title: Bring an existing iOS and Android app into UI Jig
description: Import a shared palette, map a journey across SwiftUI and Compose, and link a design decision to each platform’s UI test.
order: 4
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

## Trace the same journey on both platforms

In `starboard.yaml`, register iOS and Android and scope the file patterns to the first journey. In the screen registry, give the shared screens and action stable names. For a list-to-detail journey, add the SwiftUI view and Compose screen paths to each entry and give the list action a `to` destination pointing to the detail screen. Use those same region and screen names in the flow.

In Gantry, write the decision that should hold across both apps. Reference the Starboard action and its destination, add an iOS and Android cell, and point each cell to an existing UI test. When the decision depends on an Airframe token, cite it by name with `@token:`. Gantry checks that the references resolve. XCTest and Android instrumentation run the tests on their respective devices.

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
