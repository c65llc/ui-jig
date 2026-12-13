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
| `components/SocialMeta.astro` | Open Graph and Twitter tags with the social card, for a landing page |
| `@uijig/site-kit/head` | `socialCardHead()`: the same card as docs theme `head` entries |
| `styles/docs-theme.css` | The docs theme's `--sl-*` variables read from the site tokens |
| `marks/*.svg`, `social/*.png` | The suite marks and the 1200 x 630 social cards (a site copies its own to `public/social-card.png`) |

Colours come from the `--site-*` custom properties a site's own
`airframe build` emits (its `website/airframe.yaml` extends
`site-design`, with its accent), so every component shows that site's
accent.

## Changing it

Edit here, then move each site's pin (its `package.json` and lockfile)
to the new commit. The social cards are generated: run
`node scripts/social-cards.mjs` at the repository root after changing a
tagline, a mark or the tokens.
