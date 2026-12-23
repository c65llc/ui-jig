---
title: Follow a change with an agent
description: Ask a coding agent to add a watering history screen to Greenhouse. Watch it reuse or add a token in Airframe, propose and build the screen in Starboard, and record the decision in Gantry, with lint catching its mistakes at every step.
order: 15
cover:
  image: /walkthroughs/agents/session.webp
  second: /walkthroughs/agents/history-light.webp
  tools: [uijig, airframe, starboard, gantry]
  alt: "A terminal where the agent's starboard lint fails on a shipped flow that still references a proposed region, then passes, followed by gantry close and a clean gantry sweep; beside it, the finished watering history screen with one late watering in clay red."
  kind: Agent walkthrough
---

This walkthrough makes one real change to Greenhouse with a coding agent doing the work: a **watering history** screen, reached from a plant's page, where a watering that came late is marked. The change touches all three tools. Airframe needs a colour for "late", Starboard needs the new screen and the flow that reaches it, and Gantry needs a ruling for how a late watering looks, with screenshots to prove it.

Each section gives the request you type, what the agent does, the files it writes and what the tools report. Every command and output is from a real run on the Greenhouse example, so it is what you will see with your own agent, including the agent's mistakes and how the tools catch them.

You need the set-up from [Set up your coding agent](/walkthroughs/agents-setup/): the three commands on your `PATH`, the skills installed, and ideally the MCP servers and the Claude Code hooks. The requests below are for Claude Code; the same words work with any agent that has the skills.

[Download Greenhouse](/greenhouse-example.tar.gz), unpack it, set up the agent in it, and commit, so each step below shows up as a diff you can read.

<ol class="steps-strip">
  <li><strong>1. Airframe</strong>A colour for late waterings</li>
  <li><strong>2. Starboard</strong>Propose, review and build the screen</li>
  <li><strong>3. Gantry</strong>Rule on it, with evidence</li>
</ol>

## 1. A colour for late waterings

Start with the look, because the screen will need it:

> In the watering history, a watering that came late should stand out in a warm colour. Add what the design system needs for that, light and dark, and make sure it's readable.

The agent loads the `airframe-add-token` skill. Its first step is to check that the token does not already exist, because a token that exists under another name should be reused, not duplicated:

```sh
airframe find late watering
```

```text
airframe find: no token matches "late watering"
```

Nothing matches "late watering". Searching for the wider word turns up something close:

```sh
airframe find water
```

```text
due  semantic  color  var(--clay-600)  — Marks a plant that needs water today.
```

`due` is the clay colour already used for plants that need water today. The agent reads it with `airframe show due` and decides, as the skill asks, whether it is the same role. It is not: "needs water today" and "was watered late" mean different things, and could change separately. So it adds a new **semantic** token over the same clay ramp, which keeps the palette small and gives the role its own name. With the MCP server connected it does this with `airframe_token_set`, previewing first; without, it edits the token file:

```json
"late": {
  "$type": "color",
  "$value": "{clay.600}",
  "$description": "Text for a watering that came later than planned, in the watering history.",
  "$extensions": {
    "com.c65llc.airframe": {
      "tier": "semantic"
    }
  }
}
```

It gives the dark appearance its own value in `design-system/themes/dark.tokens.json`, a lighter step of the same ramp:

```json
"late": {
  "$value": "{clay.300}"
}
```

You asked for it to be readable, so it adds a contrast invariant to `design-system/invariants.yaml`, next to the ones Greenhouse already has. Lint will now fail if anyone ever makes the colour too faint against the page:

```yaml
- {id: late-on-surface, kind: contrast, fg: late, bg: surface, min: 4.5, forEach: [appearance]}
```

Then it formats, builds and checks:

```sh
airframe fmt
airframe build
airframe lint
airframe contrast
```

```text
wrote design-system/generated/json/tokens.json
wrote web/tokens.css
```

`build` wrote the new `--late` custom property into `web/tokens.css`, with its dark value under the dark selectors, and into the JSON contract Starboard draws its wireframes from. Lint is clean, and the contrast matrix has the new pair:

```text
late-on-surface: late on surface (min 4.5:1)
  appearance:light  5.64:1   pass
  appearance:dark   10.82:1  pass

12 cells, 0 failing
```

The agent stops and tells you what it added and why it did not reuse `due`. Look at the diff: three small hand edits and two generated files.

## 2. Propose the screen

Now ask for the screen. Planning it first, before any code, means you can review it as a few lines of text:

> Propose a watering history screen for a plant: reached from the plant screen, newest first, with late waterings marked. Write the flow.

This matches `starboard-propose`. The agent reads `starboard.yaml`, the plant screen in `docs/flows/screens.yaml` and the flows that use it, then adds the change as `proposed` items. On the plant screen it adds a region that leads to the new screen:

```yaml
      - region: all-history
        kind: action
        label: See every watering
        to: plants.history
        status: proposed
```

and registers the new screen, with a layout of regions rather than final copy:

```yaml
  plants.history:
    title: Watering history
    area: plants
    purpose: Every time one plant was watered, newest first, with late waterings marked.
    presentation: push
    status: proposed
    layout:
      - region: app-bar
        kind: bar
        children:
          - {region: back, kind: action, label: Monstera, to: plants.detail}
          - {region: title, kind: header, label: Watering history}
      - region: waterings
        kind: list
        item: {kind: text, label: Date · on time or late · fed}
        empty:
          label: Not watered yet
```

It writes the flow as `docs/flows/flows/check-watering-history.md`, in three parts split by `---` lines: what the flow is for, the path through the screens, and the steps. Path and steps point at the regions:

````markdown
---
id: check-watering-history
title: Check watering history
status: proposed
actors: [plant owner]
entry: plants.list
---

**Goal:** see whether a plant has been watered on schedule.

---

```starboard-flow
@plants.list
  #due-plant -> @plants.detail

@plants.detail
  #all-history -> @plants.history

@plants.history
  #back -> @plants.detail
```

---

1. On @plants.list, open a plant with @plants.list#due-plant.
2. On @plants.detail, choose @plants.detail#all-history.
3. Read @plants.history#waterings: late waterings are marked.
4. Go back with @plants.history#back.
````

Then the checks. Lint first says the generated pages are behind, so the agent regenerates them and lints again:

```sh
starboard fmt
starboard generate
starboard lint
```

```text
docs/flows/screens.yaml
wrote docs/flows/generated/app-map.md
wrote docs/flows/generated/flows.md
wrote docs/flows/generated/flows/check-watering-history.svg
wrote docs/flows/generated/screens.md
wrote docs/flows/generated/wireframes/plants.detail.web-narrow.svg
wrote docs/flows/generated/wireframes/plants.detail.web-wide.svg
wrote docs/flows/generated/wireframes/plants.history.web-narrow.svg
wrote docs/flows/generated/wireframes/plants.history.web-wide.svg
0 errors, 0 warnings
```

`fmt` rewrote the registry into its canonical form, and `generate` drew the new flow and the new screen. The flow’s picture shows in `docs/flows/generated/flows.md`, so a reviewer on GitHub sees the path without opening the app. Because Greenhouse links its Starboard project to its Airframe design system, the wireframe is drawn in Greenhouse's own tokens.

<figure class="shot">
  <a href="/walkthroughs/agents/history-wireframe.webp"><img src="/walkthroughs/agents/history-wireframe.webp" width="1168" height="640" alt="The proposed watering history wireframe at web-narrow: an app bar with Monstera and Watering history, and a list of waterings, each labelled date, on time or late, fed." loading="lazy" decoding="async"></a>
  <figcaption>The proposal's wireframe, <code>plants.history.web-narrow.svg</code>, in Greenhouse's sand palette.</figcaption>
</figure>

The agent ends with a summary for review: one new screen and one new region, both proposed on web, the new flow, the wireframes to look at, and a question for you, such as whether "fed" belongs in the list. This is the time to push back, in plain words. When it is right, commit it or open a pull request.

## 3. Build it on web

> Implement the watering history on web.

This matches `starboard-implement`. Before it writes any UI, the `gantry` skill has the agent read the rulings that cover what it is about to build (`gantry_ruling_for_platform`, or `gantry show`). The plant card and due badge have rulings; a late watering has none yet. It notes that for later and builds the page, reading the new token rather than a hex value:

```css
/* web/styles/history.css */
.history .late {
  color: var(--late);
  font-weight: var(--text-strong);
}
```

```html
<!-- web/history/index.html, the list -->
<ul class="history" data-region="waterings">
  <li>3 December · on time</li>
  <li class="late">26 November · 2 days late</li>
  <li>17 November · on time · fed</li>
</ul>
```

The late watering says how late it was in words too, so colour is not the only signal. It adds the **See every watering** link to the plant page, then records the build in Starboard, in the same change as the code: `files.web` for the new screen, the `proposed` status removed from the screen and the region, and the flow marked `shipped`. It regenerates the pages, and checks:

```sh
starboard generate
starboard lint
```

```text
wrote docs/flows/generated/wireframes/plants.detail.web-narrow.svg
wrote docs/flows/generated/wireframes/plants.detail.web-wide.svg
docs/flows/flows/check-watering-history.md:18: error shipped-flow-proposed-ref: shipped flow references @plants.detail#all-history, which is proposed on web
docs/flows/flows/check-watering-history.md:27: error shipped-flow-proposed-ref: shipped flow references @plants.detail#all-history, which is proposed on web
2 errors, 0 warnings
```

A real slip: the agent marked the flow shipped but missed the `status: proposed` on the plant screen's new region, which `fmt` had moved onto its own line. Lint names the rule, the flow and both lines that cite the region, one in the path and one in the steps. The agent removes the status, regenerates and checks again, this time strictly, as CI will:

```sh
starboard fmt
starboard generate
starboard lint --strict
airframe lint --strict
```

```text
docs/flows/screens.yaml
wrote docs/flows/generated/wireframes/plants.detail.web-narrow.svg
wrote docs/flows/generated/wireframes/plants.detail.web-wide.svg
0 errors, 0 warnings
```

`airframe lint` passing matters too: it checks that the new CSS reads only tokens that app code is allowed to read. Had the agent written `var(--clay-600)`, the primitive, lint would have flagged it.

<figure class="shot">
  <a href="/walkthroughs/agents/history-light.webp"><img src="/walkthroughs/agents/history-light.webp" width="840" height="1280" alt="The finished watering history page in the light appearance: three waterings, with 26 November, 2 days late, in bold clay red." loading="lazy" decoding="async"></a>
  <figcaption>The built screen, light appearance.</figcaption>
</figure>

## 4. Rule on it, with evidence

The screen works, but the decision behind it lives only in a diff. Gantry is where it gets written down, so the next person (or agent) to touch a late watering knows the rule:

> Run a design pass on the watering history and file anything that isn't covered by a ruling.

This is `gantry-pass`. The agent opens a pass and records screenshots of the screen in both appearances as evidence. The frames go into Gantry's content-addressed store, kept in Git LFS:

```sh
gantry new pass watering-history --title "Watering history"
gantry evidence add shots/history-light.png --platform web --appearance light --pass 001 --label 001-web-history-light
gantry evidence add shots/history-dark.png --platform web --appearance dark --pass 001 --label 001-web-history-dark
```

```text
wrote docs/design/passes/001-watering-history/pass.md
added 001-web-history-light (32b9a497699c, 420x640)
added 001-web-history-dark (acab04ed6aca, 420x640)
```

It reads each frame against the rulings (with the MCP server, `gantry_evidence_get` shows it the image). Nothing rules on how a late watering looks, so, following `gantry-file`, it files an **unruled** defect. That class needs a stub ruling to hold the question open, which it writes first:

```sh
gantry new ruling late-watering --noun "Late watering"
gantry new defect --title "Late waterings in the history have no ruling" --class unruled --severity polish --ruling late-watering --platform web --frame 001-web-history-light --frame 001-web-history-dark
```

```text
wrote docs/design/rulings/late-watering.md
wrote docs/design/defects/D-001.md
```

It formats, regenerates the ledger and lints, which is clean, and hands back: defect `D-001`, class `unruled`, which will owe an amendment to the new ruling.

### Answer the ruling

What the rule *is* is a design decision, so the agent asks rather than inventing it. Give the answer:

> Rule that late waterings use the late colour and say how late they were, so colour is never the only signal. Enforce it in the Greenhouse gate, then close the defect.

The ruling needs an assertion, something that keeps the answer true. Greenhouse's gate (`checks/greenhouse.mjs`, run by `gantry sweep`) already checks the add link and the button size, so the agent adds a third check, `late-token`: the `.late` rule must read `var(--late)`. Like the gate's other checks, it carries a known-bad and a known-good case, so the gate proves it can still fail. It lists the check in `gantry.yaml`, then writes the ruling's answer:

```markdown
---
id: late-watering
noun: Late watering
status: ruled
owner: system
cells:
  web: A watering that came late is written in the late colour, with how late it was in words, so colour is never the only signal.
assertions:
  - {kind: gate-check, ref: "greenhouse#late-token", platform: web}
---

In @screen:plants.history#waterings, a late watering reads @token:late and
says how many days late it was. An on-time watering stays in the body text
colour.
```

The body cites the Starboard region and the Airframe token, and `gantry lint` checks both exist. Then, following `gantry-amend`, it records the answer as an amendment with the pass and the screenshots behind it, and closes the defect with what it owes:

```sh
gantry amend late-watering --summary "First answer: late waterings use the late token and say how late" --replaces none --change answer --by design --pass 001 --assertion gate-check:web:greenhouse#late-token --evidence 001-web-history-light --evidence 001-web-history-dark
gantry close D-001 --owes amendment:late-watering@2026-12-18
```

(Your amendment carries today's date; the close names that date.) It marks the pass `landed`, with the ruling it read and the defect it filed, and runs everything:

```sh
gantry fmt
gantry generate
gantry lint
gantry sweep
```

```text
0 errors, 0 warnings, 0 infos
gates greenhouse: examined 3, findings 0
0 errors, 0 warnings, 0 infos
```

The ledger now has the ruling, its web answer, the amendment with its two frames, and a closed defect that explains why the ruling exists.

## What you end up with

One commit, or one small pull request per step, that holds:

- **Airframe:** a `late` token with light and dark values, and an invariant that keeps it readable.
- **Starboard:** the `plants.history` screen and the region that reaches it, shipped on web with their file, and a shipped flow.
- **Gantry:** a ruled `late-watering` ruling with an amendment and screenshot evidence, a gate check that enforces it, a landed pass and a closed defect.
- **The app:** a new page and stylesheet that read only the design system's tokens.

Every step was checked by the tools before you saw it: a missing area or a wrong token would have been caught the same way the proposed region was. Run the whole project's checks, as CI would:

```sh
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep
```

## Try more

- Ask the agent to change the late colour's dark value to something that fails contrast, and watch `airframe lint` refuse it.
- Ask it to rename the `waterings` region, and see `starboard lint` and `gantry lint` both point at the references it has to update.
- Use the [agent panels in the apps](https://starboard.uijig.com/guides/agent-panel/) for the same changes without a terminal: each app shows the diff of every change before you apply it.

Each tool's site has its own agent tutorials, from installing to a whole session: [Airframe](https://airframe.uijig.com/agents/get-started/), [Starboard](https://starboard.uijig.com/agents/get-started/) and [Gantry](https://gantry.uijig.com/agents/get-started/).
