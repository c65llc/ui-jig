---
title: "Comparison and alternatives"
description: "How plain-text, Git-native UI governance with Airframe, Starboard and Gantry compares with Style Dictionary, Tokens Studio, Figma Dev Mode and screenshot diffing, and when to use each."
source: src/pages/compare/index.astro
updated: 2026-12-16
---

# Comparison and alternatives

UI Jig keeps a product's UI design in its Git repository as plain text: design tokens and components in [Airframe](https://airframe.uijig.com/), screens, regions and flows in [Starboard](https://starboard.uijig.com/), and design decisions, defects and screenshot evidence in [Gantry](https://gantry.uijig.com/). Each is a Go CLI that lints its files in CI, checks the typed references the others make into it (`@token:`, `@screen:`, `@ruling:`), and serves the project to coding agents over MCP. The tools below solve overlapping problems in other ways, and several work well beside UI Jig. Facts about other products were checked against their own documentation in December 2026.

## At a glance

| | UI Jig | Style Dictionary | Tokens Studio | Figma Dev Mode | Screenshot diffing |
|---|---|---|---|---|---|
| What it holds | Tokens, components, screens, flows, rulings, defects, evidence | Tokens | Tokens | Designs, for developers to inspect | Screenshots of past builds |
| Source of truth | Text files in your repository | JSON or JS files in your repository | Figma, synced to Git or its Studio platform | Figma files | An approved baseline image |
| Checks in CI | Lint of every file and every cross-tool reference, plus gates | Build only | Not its role | Not its role | Pixel change against the baseline |
| Checks app code | Token reads per tier and owner (Airframe), platform assertions (Gantry) | No | No | No | Only what renders |
| For coding agents | An MCP server per tool, read-only mode, previewed writes | No MCP server of its own | Exports agents can read | Figma's MCP server, metered by seat | Varies by product |
| Runs offline | Yes, CLIs and local-first apps | Yes | Needs Figma | Needs Figma | Local tools yes, hosted services no |
| Licence | AGPL-3.0, free | Apache-2.0, free | Free tier; Git sync on paid plans | Paid Dev or Full seats | Open source or paid, by product |

## Airframe vs Style Dictionary

[Style Dictionary](https://styledictionary.com/) is a JavaScript build system for design tokens: it reads token files (with first-class support for the W3C DTCG format since version 4) and turns them into code for each platform through configurable transforms and formats, CSS, JS, iOS and Android among them. It is a flexible pipeline: you decide what the tokens mean and what each output looks like.

Airframe also builds DTCG JSON tokens into CSS, a JSON contract, Swift with asset catalogs, Kotlin/Compose and WinUI XAML, but its centre is the checks around the build. Tokens have tiers (a primitive aliases nothing, a semantic token reads primitives, a component token reads semantics), owners and mode axes; `invariants.yaml` holds contrast floors and other rules lint computes in every mode; and lint reads the app code on each platform to report a read of a primitive, a component token used outside its owners, a retired token or a hard-coded fallback. Components name the Gantry ruling they answer to. `airframe rename` is a codemod across token files and every platform's code, and `airframe diff` shows how tokens changed between two Git refs.

**Choose Style Dictionary** when you need custom transforms or output formats, a JavaScript pipeline, or its plugin ecosystem. **Choose Airframe** when you want the token system enforced, in the tokens and in the code that reads them, and kept consistent with the screens and decisions of the rest of UI Jig.

## Airframe vs Tokens Studio

[Tokens Studio](https://tokens.studio/) is a Figma plugin and a hosted platform for managing tokens where designers work. Tokens are edited in Figma, can be written in the W3C DTCG format, and sync to a Git repository with the plugin's direct Git sync, a paid feature, or live in the Studio platform.

Airframe starts from the other end: the repository is the source of truth, and tokens are edited in the CLI, its web, desktop or VS Code apps, or by a coding agent through its MCP server, each edit previewed, formatted and linted. It can import variables exported from Figma, checking that each one resolves the same, and write them back out for Figma's own import.

**Choose Tokens Studio** when designers own the tokens and work in Figma. **Choose Airframe** when engineers and agents own them in code, and the rules around them need to hold in CI.

## UI Jig vs Figma Dev Mode

[Figma Dev Mode](https://www.figma.com/dev-mode/) is Figma's view for developers: inspect a design's measurements, styles and variables, link components to code with Code Connect, and give coding agents design context through Figma's MCP server. Its source is the Figma file, and access follows Figma seats; on View and Collab seats the MCP server allows up to 20 calls a month, and Dev or Full seats on paid plans get daily limits.

UI Jig is not a design tool. It holds what was agreed, after design, as files that change in pull requests: the tokens, the screen registry and its flows, and the rulings that say how each pattern behaves on every platform. CI fails when the code, the references or the evidence drift from it, and agents read and edit it locally over MCP with no seat or rate limit.

**Use Figma Dev Mode** to hand a design to the developers building it. **Use UI Jig** to keep the agreed reference in the repository and hold every platform to it. Many teams will use both.

## Gantry vs screenshot diffing

Visual regression tools, from Playwright's `toHaveScreenshot` to hosted review services, compare a new screenshot with a baseline taken from an earlier build. They catch change. Whether the change is right, and whether either image matches the design, is up to whoever approves the new baseline.

Gantry compares a capture with the design instead. `starboard capture` screenshots every shipped screen at each form factor and records it as Gantry evidence with its provenance, in Git LFS; `gantry fidelity` scores each capture against its Starboard comp as a gate, and can file a defect against the ruling the drift breaks. A defect's class says what closing it owes (an assertion, a primer line, an amendment or a gate check), and lint holds the project to it. When the build is right to differ, an amendment to the ruling says so, with the evidence.

**Keep a screenshot diff** to catch unintended change between builds. **Add Gantry** to check the build against the design and to keep the decisions and their proof in the repository.

## Using them together

- Design in Figma, export comps for Starboard's screens, and let Gantry score the build against them.
- Keep Style Dictionary for an output Airframe does not emit, and Airframe for the rules the tokens must keep.
- Run a visual regression suite on every pull request, and a Gantry fidelity pass on a schedule.

Start with the [end-to-end walkthrough](/walkthroughs/end-to-end/), or read the [llms.txt](/llms.txt) summary of all three tools.

## Sources

Checked December 2026. Products change; follow these links for their current details.

- [Style Dictionary: Design Tokens Community Group format](https://styledictionary.com/info/dtcg/)
- [Tokens Studio: token format (DTCG)](https://docs.tokens.studio/manage-settings/token-format)
- [Tokens Studio: plans and pricing](https://tokens.studio/pricing)
- [Figma: Dev Mode](https://www.figma.com/dev-mode/)
- [Figma MCP server: rate limits and access](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)
- [Playwright: visual comparisons](https://playwright.dev/docs/test-snapshots)
- [W3C Design Tokens Format Module 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/)
