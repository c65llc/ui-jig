# UI Jig

UI Jig introduces Airframe, Starboard, and Gantry and shows how they work together in a Git repository. The site uses Sagegrouse to validate its Markdown content and Astro to render it as a static website.

## Develop the site

Use Node.js 24 or newer and pnpm 9.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm preview
```

Sagegrouse validates `content/home`, `content/tools`, and `content/walkthroughs` against `sagegrouse.config.ts`. Each entry has its own directory with an `index.md`. Production builds write static pages, the runnable checkout and Greenhouse demos, and their downloadable source bundles into `dist/`.

The [checkout example](examples/checkout/) includes all three tool configs, generated files, and a runnable regression gate. The [Greenhouse example](examples/greenhouse/) is the larger project behind the screenshot walkthrough: a design system with components, three themed screens and two flows, and rulings enforced by a gate.

## Suite icons

[UI Jig's icon](public/assets/ui-jig-icon.svg) uses a right-angle fixture and a square workpiece. UI Jig uses mist for the suite mark. Each tool has its own accent and a glyph that is recognizable by silhouette.

For new tools, use the same 112 × 112 viewBox, midnight tile, and rounded corner brackets. Center the glyph optically inside the brackets and check it at 28 px. For browser tabs, use the glyph alone on a 32 × 32 tile and check it at 16 px. Copy the full tool tile into `public/assets/<tool-id>-mark.svg` to display it on the home page.

## Production deployment

Cloudflare Workers Builds watches the `main` branch of `c65llc/ui-jig`. It runs `pnpm run build` and then `pnpm exec wrangler deploy`. The `ui-jig` Worker serves `dist/` at [uijig.com](https://uijig.com/), using the domain and assets declared in `wrangler.jsonc`.

## Home page workflow graphic

`src/components/Workflow.astro` renders the three linked app panels. Tool names
and destinations come from `content/tools`; the headline and lead come from
`content/home/intro`. The stage purposes, screenshot filenames and alternative
text live in the component. Presentation lives in `src/styles/workflow.css`.

To refresh the graphic, replace the existing assets in place:

- App icons: `public/assets/{airframe,starboard,gantry}-mark.svg`.
- Screenshots: `public/walkthroughs/suite/{airframe-tokens,starboard-screen,gantry-ledger}.webp`.

Use the same Greenhouse project in all three screenshots. Keep screenshots at
1600 × 1000, or update their dimensions in the component when changing the
capture size. Keep icon viewBoxes consistent with the suite icon guidance above.
The icons, labels and connection arrows remain separate from the screenshots.

The circular animation plays once on load, then once on mouse/pen or keyboard
entry. Entries during playback do not restart it. Reduced-motion preferences
prevent animation and stop any active pass. `pnpm check` includes the animation
lifecycle tests using Node's built-in test runner; no browser dependency is needed.
