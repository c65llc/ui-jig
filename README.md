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

## Examples, live demos and walkthrough screenshots

Each example lives in `examples/<name>/`: the tools' configs and records, and, in `web/`, its own runnable app. `pnpm build` serves that app at `/example/<name>/`, offers the folder as `/<name>-example.tar.gz`, and writes the project as one JSON document at `/demos/<name>.json`, which the Starboard, Gantry and Airframe web apps open with `?demo=<name>`.

A walkthrough's screenshots are replayed from `content/walkthroughs/<article>/tour.yaml` by `scripts/tours/capture.mjs`, so they can be taken again whenever a tool's UI or an example changes. See [scripts/tours/README.md](scripts/tours/README.md).

## News and release history

`/news/` lists UI Jig's own posts (`content/news/<slug>/index.md`: title, description, date) together with every article from the tools' blogs, which it reads from each tool site's `/blog/rss.xml` at build time; a tool's article links to its own site. `/releases/` lists every tool's published GitHub releases in one timeline, each linking to the release on GitHub. They come from the GitHub API (with `GITHUB_TOKEN` when the build has one) or, failing that, the tool site's `/releases/rss.xml`. Both pages have feeds, `/news/rss.xml` and `/releases/rss.xml`. A feed that cannot be read is left out with a warning, so the build never fails on another site; `scripts/feeds.mjs` does the reading and `pnpm test` tests it.

Because the lists are read at build time, [`refresh.yml`](.github/workflows/refresh.yml) rebuilds the site every six hours through a Cloudflare deploy hook (the `CLOUDFLARE_DEPLOY_HOOK` repository secret).

## Suite icons

[UI Jig's icon](public/assets/ui-jig-icon.svg) uses a right-angle fixture and a square workpiece. UI Jig uses mist for the suite mark. Each tool has its own accent and a glyph that is recognizable by silhouette.

For new tools, use the same 112 × 112 viewBox, midnight tile, and rounded corner brackets. Center the glyph optically inside the brackets and check it at 28 px. For browser tabs, use the glyph alone on a 32 × 32 tile and check it at 16 px. Copy the full tool tile into `public/assets/<tool-id>-mark.svg` to display it on the home page.

## Production deployment

Cloudflare Workers Builds watches the `main` branch of `c65llc/ui-jig`. It runs `pnpm run build` and then `pnpm exec wrangler deploy`. The `ui-jig` Worker serves `dist/` at [uijig.com](https://uijig.com/), using the domain and assets declared in `wrangler.jsonc`.

The Worker script, [`worker/index.mjs`](worker/index.mjs), serves agents markdown. A request whose `Accept` header ranks `text/markdown` at least as high as `text/html` gets the page's markdown copy at the page's own URL, through `@sagegrouse/astro`'s `serveAgentMarkdown`. Static folders listed under `run_worker_first` in `wrangler.jsonc` skip the script. With this in place, Cloudflare's zone-level "Markdown for Agents" setting can be turned off.

## Home page workflow graphic

`src/components/Workflow.astro` renders the three linked app panels. Tool names
and destinations come from `content/tools`; the headline and lead come from
`content/home/intro`. The stage purposes, screenshot filenames and alternative
text live in the component. Presentation lives in `src/styles/workflow.css`.

To refresh the graphic, replace the existing assets in place:

- App icons: `public/assets/{airframe,starboard,gantry}-mark.svg`.
- Desktop screenshots: `public/showcase/{airframe,starboard,gantry}-desktop.webp`.

Open a disposable Greenhouse project in all three desktop apps. Capture
Airframe’s Tokens, Starboard’s My plants screen and Gantry’s Ledger with its
design pass and open defect. The app can show the project’s path, so use a
public demo folder. Save the full window at 1600 × 1075 in WebP or update the
dimensions in the component. Keep icon viewBoxes consistent with the suite
icon guidance above.

The [walkthrough tour](scripts/tours/README.md) refreshes the web app
screenshots used in the article. The [marketing visual inventory](docs/verification/desktop-marketing.md)
lists each product surface and the example images retained in the walkthroughs.

The circular animation plays once on load, then once on mouse/pen or keyboard
entry. Entries during playback do not restart it. Reduced-motion preferences
prevent animation and stop any active pass. `pnpm check` includes the animation
lifecycle tests using Node's built-in test runner; no browser dependency is needed.
