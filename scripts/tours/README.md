# Walkthrough tours

A walkthrough's screenshots are replayed, not hand-made. Next to each
article, `content/walkthroughs/<article>/tour.yaml` says which example the
pictures come from and how to get each one: which app, which view, what to
click. `capture.mjs` replays every step in Chromium and writes
`public/walkthroughs/<article>/<id>.webp`, which the article shows as
`/walkthroughs/<article>/<id>.webp`. A tour with an `assetFolder` writes
into that shared folder instead. When a tool's UI or an example
changes, run it again and the pictures follow.

The runner is the site kit's `@uijig/site-kit/tours`, which the tool
sites also use for their tutorials; `capture.mjs` only says where
uijig.com keeps its tours and pictures. A tour's `project` may also be
`{repo, commit, path}`: a folder of another public repository, pinned at
a full commit SHA and downloaded once into `.tours/projects/`.

## Run it

```sh
sh scripts/tours/build-apps.sh                       # build the 3 tools' web apps (latest releases) into .tours/apps
node scripts/tours/capture.mjs                       # every tour
node scripts/tours/capture.mjs --tour calendar       # one article
node scripts/tours/capture.mjs --tour calendar --shot month-light
node scripts/tours/capture.mjs --list                # what would be shot
```

`build-apps.sh` takes `REF_STARBOARD`, `REF_GANTRY` or `REF_AIRFRAME` to
build another tag, branch or commit. To use apps you built yourself, set
`STARBOARD_APP`, `GANTRY_APP` and `AIRFRAME_APP` to their `web/app/dist`
folders. `CHROMIUM_PATH` picks a Chromium other than Playwright's own.

A shot that is the same as the committed file is left alone, so a run
changes only the pictures whose screens changed. Version strings
(`v1.2.3`) are shown as `vX.Y.Z`, so a release alone changes nothing.

The **Recapture walkthroughs** workflow (`.github/workflows/recapture.yml`,
run by hand from the Actions tab) builds the apps, replays every tour and
opens a pull request with the pictures that changed.

The `end-to-end` tour uses Greenhouse, the same project as the homepage
workflow. Run `node scripts/tours/capture.mjs --tour end-to-end` for the
screens available in a fresh project. Recreate the pass and open defect in
one disposable project copy and the failing contrast in another, using the
article's steps. Use `--fixture` to take an individual staged screenshot:

```sh
node scripts/tours/capture.mjs --tour end-to-end --shot gantry-ledger --fixture /tmp/greenhouse
```

## tour.yaml

```yaml
project: examples/calendar        # the example the tools' apps open
assetFolder: calendar             # optional override of the article's asset folder
viewport: {width: 1600, height: 1000}
scale: 1                          # device pixel ratio (default 1)
now: 2027-03-10T09:30:00-06:00    # optional fixed clock, so "today" never moves
timezone: America/Chicago         # default America/Chicago
shots:
  - id: starboard-month           # the file name: public/walkthroughs/<article>/<id>.webp
    app: starboard                # starboard | gantry | airframe | example
    scheme: dark                  # light (default) | dark: the browser's colour scheme
    route: "#/screens/calendar.month"   # a tool app's hash route; for example, a path under the example's web/
    staged: false               # true requires --fixture with a prepared project
    viewport: {width: 390, height: 844} # optional, this shot only
    steps:                        # optional, in order; selectors are Playwright's
      - click: "role=button[name='Wireframe theme']"
      - fill: {selector: "input[type=search]", value: "dentist"}
      - select: {selector: "select[name=appearance]", value: dark}
      - press: Escape
      - hover: ".event"
      - dblclick: ".day"
      - check: "input[name=done]"
      - scroll: "#footer"
      - goto: "#/map"             # change the hash route
      - eval: "document.documentElement.dataset.platform = 'ios'"
      - wait: ".wireframe svg"    # a selector to appear, or a number of ms
    clip: ".canvas"               # optional: crop to this element
    fullPage: false
    alt: Starboard's screen editor showing the month view   # for the article's author
```

Each shot starts from a fresh copy of the project, so a GUI walkthrough
whose shots build on each other replays the earlier steps. Name a step
list with a YAML anchor and nest it; nested lists are flattened in order:

```yaml
shots:
  - id: new-screen
    steps: &new-screen
      - click: "role=button[name=/^Screen: /]"
      - click: "role=button[name='New screen…']"
  - id: regions
    steps: [*new-screen, {click: "role=treeitem[name=/^header/]"}, {press: Enter}]
```

Tool shots open the project through the app's test hook
(`window.__starboardE2E`, `__gantryE2E`, `__airframeE2E`), which the apps
install under browser automation, so a tour needs no file picker. An
`example` shot loads the example's own `web/` app, served at
`/example/<name>/` as the site serves it.

## Live demos

`scripts/package-example.sh` (run by `pnpm build`) also writes each
example as one JSON document, `dist/demos/<name>.json`, which the tools'
web apps open when their address has `?demo=<name>`. An article can put a
tool, or the example's own app, on the page:

```html
<figure class="demo">
  <iframe class="demo-frame" src="https://starboard.uijig.com/app/?demo=calendar#/gallery" title="Starboard with the calendar example open" loading="lazy"></iframe>
  <figcaption>Starboard, with the calendar example open. Edits stay in this tab.</figcaption>
</figure>
```

Use `class="demo-frame phone"` for a phone-sized frame.
