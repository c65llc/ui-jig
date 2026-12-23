# @uijig/site-kit

The shared parts of the uijig sites: uijig.com and the Starboard, Gantry
and Airframe sites. Written once here, used by all four, so the footer,
the sibling links, the related-tools block, the downloads, the docs theme
and the social cards cannot drift.

Its design system is [`site-design/`](../../site-design/): the site
tokens (midnight, mist, slate, each tool's accent), the shared Starboard
widgets, the Gantry rulings the sites' tests hold to, and the marketing
material. It is separate from the apps' chrome (`app-design` in the
Airframe repository): the sites are branded, the apps are neutral.

## Install

The kit is not published to npm. A site installs it from this repository,
pinned at one commit:

```json
"@uijig/site-kit": "github:c65llc/ui-jig#<full commit>&path:/packages/site-kit"
```

uijig.com itself uses it from the workspace (`workspace:*`).

## What is in it

| Import | What it is |
| --- | --- |
| `@uijig/site-kit/tools` | The suite: each tool's name, address, lines and related-tools copy (`TOOLS`, `tool()`, `siblings()`, `UIJIG`) |
| `components/C65Credit.astro` | "A C65 LLC project", the C65 mark, monochrome at rest and coloured on hover |
| `components/Siblings.astro` | `current`'s two sibling tools and the end-to-end walkthrough link |
| `components/DocsFooter.astro` | The docs theme's footer, then the siblings and the credit. A site's Footer override is `<DocsFooter current="airframe" {...Astro.props} />` |
| `components/RelatedTools.astro` | The landing page's "Part of UI Jig" block, `current` marked |
| `components/DesktopDownload.astro` | The landing page's Download section, one card per OS |
| `components/AgentSetup.astro` | The landing page's "Use with your agent" section: install the command, the skills and the MCP server, prompts to try, links to the agent guides |
| `components/SocialMeta.astro` | Open Graph and Twitter tags with the social card, for a landing page |
| `@uijig/site-kit/head` | `socialCardHead()`: the same card as docs theme `head` entries; `agentHead()`: the `/llms.txt` link as `head` entries |
| `components/AppIcon.astro` | An app icon with a thin solid border in the app's colour, for icons on a dark screenshot or a midnight ground (`tool`, `src`; fills its container, `--app-icon-shadow` for a drop shadow) |
| `components/AgentHead.astro` | A landing page's `/llms.txt` link and its JSON-LD (`structuredData`) |
| `components/LlmsLink.astro` | The footer link to `/llms.txt` (DocsFooter already has it) |
| `@uijig/site-kit/discovery` | The suite's schema.org graph, once: `suiteStructuredData()` (uijig.com, `hasPart`), `toolStructuredData(id, { version })` (a tool, `isPartOf`), `entityId()`, `robotsTxt()` |
| `@uijig/site-kit/integration` | `discovery(site)`: the sitemap with `/llms.txt` in it, robots.txt, and the discovery check after every build |
| `checks/discovery.ts` | The discovery check on a built site; `node checks/discovery.ts <dist> <site>` by hand |
| `checks/llms.mjs` | A tool site's `/llms.txt` drift check (`checkLlms`): install command, every `--help` command and MCP tool, links |
| `releases` | A tool site's release history for `/releases/` and its feed: `releaseHistory({ repo, title })` gives `REPO`, `RELEASES_URL`, `releases(env)` and `releasesMarkdown(list)` |
| `landing` | A tool site's landing page as markdown for agents: `landingMarkdown(readLanding(file), { tool, next })` walks whatever keys its frontmatter uses |
| `styles/docs-theme.css` | The docs theme's `--sl-*` variables read from the site tokens |
| `marks/*.svg`, `social/*.png` | The suite marks and the 1200 x 630 social cards (a site copies its own to `public/social-card.png`) |

Colours come from the `--site-*` custom properties a site's own
`airframe build` emits (its `website/airframe.yaml` extends
`site-design`, with its accent), so every component shows that site's
accent.

## Discovery: what keeps the sites findable

Every site lists `discovery('<site>')` first in its `astro.config.mjs`
integrations. After each build it fails the build unless the home page
links `/llms.txt` in its `<head>` (`rel="alternate" type="text/plain"`)
and in its footer, the sitemap lists `/llms.txt`, robots.txt names the
sitemap, the home page's JSON-LD is the suite graph (uijig.com `hasPart`
each tool; each tool `isPartOf` uijig.com; the same `@id`, `url` and
repository on both sides, from `tools.ts`), and no page names a retired
`*.c65llc.com` host.

What only shows live (a site that failed to publish an install version,
a legacy redirect that is not a 301, a repository's About box, topics or
README) is checked daily by `scripts/suite-audit.mjs` at the repository
root (`.github/workflows/suite-audit.yml`), which keeps one issue open while
anything fails.

## Tool site scripts

`releases`, `landing` and `checks/llms.mjs` are plain JavaScript so node can
load them from `node_modules` in a site's own scripts (the `.ts` files can't
be type-stripped there). A tool site keeps a short `scripts/releases.mjs`:

```js
import { releaseHistory } from '@uijig/site-kit/releases';
export const { REPO, RELEASES_URL, releases, releasesMarkdown } = releaseHistory({
  repo: 'c65llc/starboard',
  title: 'Starboard',
});
```

## Markdown for agents: the Worker

Each site's Worker answers a request that asks for `text/markdown` with the
page's markdown copy, through `@sagegrouse/astro`'s `serveAgentMarkdown`, so
Cloudflare's "Markdown for Agents" can stay off. `agent-worker` writes that
Worker for a deploy with no `node_modules` (the tool sites' `live` branch):

```js
import { fileURLToPath } from 'node:url';
import { runWorkerFirst, writeAgentWorker } from '@uijig/site-kit/agent-worker';

writeAgentWorker('dist-worker', {
  workerModule: fileURLToPath(import.meta.resolve('@sagegrouse/astro/worker')),
});
// wrangler.jsonc: "main": "./worker/index.js",
// "assets": { "binding": "ASSETS", "run_worker_first": runWorkerFirst('dist', ['/_astro/*']) }
```

`runWorkerFirst` refuses to skip the Worker for a folder that holds a
markdown copy.

## Content art

Every walkthrough, guide and post carries a header graphic, a listing
thumbnail and a link card (og:image) drawn in one design from a screenshot
it names in front matter (ruling site-content-art):

```yaml
cover:
  image: /walkthroughs/model-shop/starboard-gallery.webp   # under public/
  second: /walkthroughs/model-shop/shop-home-phone.webp    # optional, drawn as a phone
  tools: [airframe, starboard, gantry]                     # marks; the first sets the accent
  alt: Starboard's gallery of the shop's screens
  kind: GUI walkthrough                                     # optional label
```

```js
import { artPaths, renderContentArt } from '@uijig/site-kit/art';
await renderContentArt(pieces, { publicDir: 'public' });               // draw what changed (Playwright + sharp)
const stale = await renderContentArt(pieces, { publicDir: 'public', check: true }); // no browser
artPaths('blog', 'introducing-x'); // { header, thumb, card } site paths
```

`pieces` is `[{ collection, slug, title, kind, site, cover }]`. The art
goes to `public/art/<collection>/<slug>/{header.webp,thumb.webp,card.jpg}`
with a source hash per image in `public/art/sources.json`; the check
fails when a title, a screenshot or the design changed since the art was
drawn, so a recapture also needs a redraw.

### On a docs site (Starlight)

Tool-site docs pages opt in with `art:` (same fields as `cover:`;
starlight-blog already owns `cover`). `@uijig/site-kit/docs-art` gives the
schema, the pieces and the head:

```ts
// src/content.config.ts
schema: docsSchema({ extend: (c) => blogSchema(c).extend({ art: artSchema(z).optional() }) }),
// astro.config.mjs (starlight)
components: { PageTitle: '@uijig/site-kit/components/ArtPageTitle.astro' },
routeMiddleware: './src/route-middleware.ts', // withArtHead(ctx.locals.starlightRoute, site)
// scripts/content-art.mjs
await renderContentArt(docsArtPieces({ contentDir: 'src/content/docs', site: 'airframe.uijig.com' }), { publicDir: 'public', check });
```

`ArtPageTitle` shows the header above the title, `withArtHead` makes the
page's card its og:image and twitter:image, and
`<ArtCards dir="tutorials" />` lists a section's pages as thumbnail cards.

## Screenshot tours

`@uijig/site-kit/tours` replays `tour.yaml` files in Chromium against the
tools' built web apps and writes each shot as WebP (uijig.com's
`scripts/tours/README.md` documents the format). A tool site keeps its
tutorials' tours beside them and photographs its own app; the project can
be a folder of another public repository pinned at a commit, so tutorials
share uijig.com's examples without copying them:

```js
import { runToursCli } from '@uijig/site-kit/tours';
await runToursCli({ root, toursDir: 'docs/tutorials', outDir: 'website/public/tutorials', apps: { airframe: 'web/app/dist' } });
```

```yaml
project: {repo: c65llc/ui-jig, commit: <40-hex SHA>, path: examples/greenhouse}
```

## Changing it

Edit here, then move each site's pin (its `package.json` and lockfile)
to the new commit. The social cards are generated: run
`node scripts/social-cards.mjs` at the repository root after changing a
tagline, a mark, the tokens or a desktop capture in `public/showcase/`.
