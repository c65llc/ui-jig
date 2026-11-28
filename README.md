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

Sagegrouse validates `content/home`, `content/tools`, and `content/walkthroughs` against `sagegrouse.config.ts`. Each entry has its own directory with an `index.md`. Production builds write static pages, the runnable checkout demo, and its downloadable source bundle into `dist/`.

The [checkout example](examples/checkout/) includes all three tool configs, generated files, and a runnable regression gate.

## Production deployment

Cloudflare Workers Builds watches the `main` branch of `c65llc/ui-jig`. It runs `pnpm run build` and then `pnpm exec wrangler deploy`. The `ui-jig` Worker serves `dist/` at [uijig.com](https://uijig.com/), using the domain and assets declared in `wrangler.jsonc`.
