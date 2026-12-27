---
title: Build one calendar for four platforms
description: Take one design system to native macOS, iOS, Android and Windows apps. Extend a shared base in Airframe, lay out each form factor in Starboard, rule where the platforms differ in Gantry, and try the result live.
order: 10
cover:
  image: /walkthroughs/almanac-calendar/starboard-month.webp
  second: /walkthroughs/almanac-calendar/ios-month.webp
  tools: [airframe, starboard, gantry]
  alt: Starboard's month screen for the calendar, beside the iPhone month view
---

Almanac Calendar is a calendar with year, month, week and day views, an event's details, and an editor. It ships as four native apps, SwiftUI on macOS and iOS, Jetpack Compose on Android and WinUI on Windows, and every one of them takes its colours, sizes and type from one design system. This walkthrough follows the example in [`examples/calendar`](https://github.com/c65llc/ui-jig/tree/main/examples/calendar) through the three tools.

## Try it first

The example ships a runnable demo of all four apps. Pick a platform, light or dark, standard or high contrast, and a density at the top. Click an event, press <kbd>⌘N</kbd> or <kbd>Ctrl</kbd>+<kbd>N</kbd> for a new one, and delete a repeating one.

<figure class="demo">
  <iframe class="demo-frame" src="/example/calendar/#/macos/month/2027-03-10" title="The Almanac Calendar demo, on macOS" loading="lazy"></iframe>
  <figcaption>The calendar demo. The clock is fixed at Wednesday 10 March 2027, so today never moves. <a href="/example/calendar/">Open it full size</a>.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/macos-month.webp"><img src="/walkthroughs/almanac-calendar/macos-month.webp" width="1240" height="780" alt="The macOS calendar's month view, with the sidebar of calendars and a unified toolbar." loading="lazy"></a>
  <figcaption>The macOS app: a unified toolbar with the view switcher, a source list of calendars, and a month grid where a busy day says "+3 more" instead of growing.</figcaption>
</figure>

<figure class="shot phone">
  <a href="/walkthroughs/almanac-calendar/ios-month.webp"><img src="/walkthroughs/almanac-calendar/ios-month.webp" width="394" height="852" alt="The iPhone calendar's month view, with dots per day and the selected day's agenda." loading="lazy"></a>
  <figcaption>The same month on iPhone: dots for each calendar under the date, and the selected day's events below. Every colour is the same token as on macOS.</figcaption>
</figure>

## 1. Start from a shared base

The calendar does not own its design system. It extends **Almanac**, a base in [`examples/almanac-design`](https://github.com/c65llc/ui-jig/tree/main/examples/almanac-design) that a second app, [Almanac Tasks](/walkthroughs/almanac-tasks/), extends too. The calendar's `airframe.yaml` pins it at one commit:

```yaml
extends:
  name: almanac
  repo: .
  commit: <full SHA>
  path: examples/almanac-design
```

`repo: .` reads the base from the same repository. `airframe extends vendor` copies it into `.airframe/base/almanac/`, so the apps open it without git, and `airframe.lock.json` names every base token and component for the other tools.

The base holds an OKLCH slate ramp and an indigo accent, each derived from one seed; six tag colours for calendars; and three mode axes:

- **appearance**: light and dark;
- **contrast**: standard and high, with a theme for each and one for dark and high together;
- **density**: compact for the desktop apps, standard, and touch for phones.

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/airframe-tokens.webp"><img src="/walkthroughs/almanac-calendar/airframe-tokens.webp" width="1600" height="1000" alt="Airframe's token list, the base's tokens marked as coming from almanac." loading="lazy"></a>
  <figcaption>Airframe › Tokens on the calendar. The base's tokens are marked with their base's name; the calendar adds none of its own.</figcaption>
</figure>

Its invariants hold body text to 7:1 and secondary text to 4.5:1 on every surface, in every appearance and contrast, each tag chip's text to 4.5:1, red to destructive things only, and touch targets to 44 px at touch density alone (`densities: [touch]`), so desktop controls may stay compact.

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/airframe-contrast.webp"><img src="/walkthroughs/almanac-calendar/airframe-contrast.webp" width="1600" height="1000" alt="Airframe's contrast matrix for the calendar, every pair checked in light and dark, standard and high contrast." loading="lazy"></a>
  <figcaption>Airframe › Contrast. Every pair the invariants name, checked in light and dark, standard and high contrast.</figcaption>
</figure>

## 2. Emit it for every platform

One `airframe build` writes the same tokens five ways:

| Platform | Output | Read by |
| --- | --- | --- |
| web (the demo) | `web/tokens.css`, with `data-theme`, `data-contrast` and `data-density` attributes | `web/**/*.css` |
| macOS, iOS | `AlmanacTokens.swift` and an asset catalog of colour sets | `src/macos`, `src/ios` |
| Android | `AlmanacTokens.kt` with a Material 3 colour scheme | `src/android/app` |
| Windows | `AlmanacTokens.xaml`, with a high-contrast theme mapping every colour to a system colour | `src/windows` |

`airframe lint` reads each platform's consumers and fails a file that reads a primitive, or a name the emitter does not write.

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/windows-day-high-contrast.webp"><img src="/walkthroughs/almanac-calendar/windows-day-high-contrast.webp" width="1240" height="780" alt="The Windows calendar's day view in high contrast, with an event open in the inspector." loading="lazy"></a>
  <figcaption>The Windows app in high contrast: the same tokens, swapped by the contrast mode, with an event open in the inspector.</figcaption>
</figure>

<figure class="shot phone">
  <a href="/walkthroughs/almanac-calendar/android-week-dark.webp"><img src="/walkthroughs/almanac-calendar/android-week-dark.webp" width="394" height="852" alt="The Android calendar's week view in dark mode, with the now line on Wednesday." loading="lazy"></a>
  <figcaption>The Android week view in dark mode. The hour height is the hour-h token, so the density setting changes Week and Day together.</figcaption>
</figure>

## 3. Lay out each form factor in Starboard

The calendar's twelve screens live in `docs/flows/screens.yaml`. Each screen has a default layout for phones, and overrides under `layouts` for `tablet` and `desktop`: phones get a tab bar, desktops a sidebar and an inspector. Starboard checks that an override keeps the links the default has, and knows that the desktop cannot link to the phone-only Calendars screen (`platforms: [ios, android]`).

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/starboard-month.webp"><img src="/walkthroughs/almanac-calendar/starboard-month.webp" width="1600" height="1000" alt="Starboard's screen editor showing the month screen's layout." loading="lazy"></a>
  <figcaption>Starboard › Screens › Month. The layout is drawn in the Almanac tokens, and the view switcher, event chips and sidebar are widgets.</figcaption>
</figure>

The view switcher, event chip, sidebar and tab bar are **widgets**, and the base contributes five more: an account header, a search bar, a colour picker, a date and time field, and a list row. A year's twelve months link to the month screen with `params: {month: march}`, so twelve links to one screen are not duplicates.

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/starboard-map.webp"><img src="/walkthroughs/almanac-calendar/starboard-map.webp" width="1600" height="1000" alt="Starboard's map of the calendar, opened on the month screen with its links in and out." loading="lazy"></a>
  <figcaption>Starboard › Map. The calendar has too many links to follow at once, so the map opens on the month screen and its own; <strong>All screens</strong> shows the rest. Six flows run through it, such as Add an event and Delete a repeating event.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/macos-year.webp"><img src="/walkthroughs/almanac-calendar/macos-year.webp" width="1240" height="780" alt="The macOS year view, twelve small months shaded by how busy each day is." loading="lazy"></a>
  <figcaption>The year view, twelve small months shaded by how busy each day is. Each month opens the month view.</figcaption>
</figure>

## 4. Rule where the platforms differ

The four apps are not the same app four times. Where they differ is a decision, recorded in Gantry as a **ruling** with one cell per platform. The base rules ten of them for both Almanac apps (navigation, the primary action, colour tags, today, destructive confirms, system settings, density, search, the view switcher and completing a task). The calendar adds three of its own: a busy day, the hour grid, and where an event is edited.

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/gantry-ledger.webp"><img src="/walkthroughs/almanac-calendar/gantry-ledger.webp" width="1600" height="1000" alt="Gantry's ledger, each ruling's answer on macOS, iOS, Android and Windows." loading="lazy"></a>
  <figcaption>Gantry › Ledger. Thirteen rulings, ten from the base and three of the calendar's own, each ruled on macOS, iOS, Android and Windows.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/gantry-ruling.webp"><img src="/walkthroughs/almanac-calendar/gantry-ruling.webp" width="1600" height="1000" alt="Gantry's page for the event-editor ruling, one cell and one UI test per platform." loading="lazy"></a>
  <figcaption>Gantry's page for the event-editor ruling. One cell and one UI test per platform, resolved in the calendar's own tests.</figcaption>
</figure>

Each cell names a UI test, such as `AlmanacMacUITests.testEventEditor` on macOS or `AlmanacUiTest.eventEditor` on Android, and `gantry lint` fails when a platform's tests do not have it. The editor ruling, side by side:

<figure class="shot">
  <a href="/walkthroughs/almanac-calendar/editor-per-platform.webp"><img src="/walkthroughs/almanac-calendar/editor-per-platform.webp" width="1240" height="780" alt="The event editor as a macOS sheet dropping from the toolbar." loading="lazy"></a>
  <figcaption>macOS: a sheet that drops from the toolbar.</figcaption>
</figure>

<figure class="shot phone">
  <a href="/walkthroughs/almanac-calendar/ios-editor.webp"><img src="/walkthroughs/almanac-calendar/ios-editor.webp" width="394" height="852" alt="The same editor as an iOS card sheet with Cancel and Done." loading="lazy"></a>
  <figcaption>iOS: a card sheet with Cancel and Done in its bar.</figcaption>
</figure>

Destructive confirms follow the base's ruling. A repeating event asks whether to delete this one or every one after it, in the danger colour that the base keeps for destructive things only:

<figure class="shot phone">
  <a href="/walkthroughs/almanac-calendar/ios-delete-repeating.webp"><img src="/walkthroughs/almanac-calendar/ios-delete-repeating.webp" width="394" height="852" alt="Deleting a repeating event on iOS, an action sheet asking whether to delete this one or all future ones." loading="lazy"></a>
  <figcaption>iOS: an action sheet. On macOS it is an alert, on Android a dialog, on Windows a ContentDialog.</figcaption>
</figure>

A gate, `checks/calendar.mjs`, checks the demo's styles: the hour grid is sized by `hour-h`, and no style sets a literal colour. `gantry sweep` runs it and proves it can still fail.

## Open it in the tools

Open the example in each tool's web app, in this tab, with nothing to install. Edits stay in the tab.

<figure class="demo">
  <iframe class="demo-frame" src="https://starboard.uijig.com/app/?demo=calendar#/map" title="Starboard with the calendar example open" loading="lazy"></iframe>
  <figcaption>Starboard with the calendar open. Also open it in <a href="https://airframe.uijig.com/app/?demo=calendar#/contrast">Airframe</a> or <a href="https://gantry.uijig.com/app/?demo=calendar#/ledger">Gantry</a>.</figcaption>
</figure>

Unpack the archive and run the checks from `calendar/`. The first CLI run needs Git and a network connection to fetch the shared design at its pinned commit.

Download [calendar-example.tar.gz](/calendar-example.tar.gz) and run the checks:

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep
```

## Keep the screenshots current

Every picture on this page is replayed from [`tour.yaml`](https://github.com/c65llc/ui-jig/blob/main/content/walkthroughs/almanac-calendar/tour.yaml) by `node scripts/tours/capture.mjs --tour almanac-calendar`, which opens the example in each tool and in its own demo and saves only what changed. When a tool's UI changes, the **Recapture walkthroughs** workflow opens a pull request with the new pictures.
