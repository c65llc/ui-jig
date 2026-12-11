# Home workflow verification

Related: https://github.com/c65llc/ui-jig/issues/10

The home page promotes the three visual apps with linked panels, separate icon
assets, screenshot depth and one circular animation pass. CLI and CI remain the
supporting checks underneath. The rest of the home page and walkthroughs remain
available below the hero.

## Local checks

- Node 24; `pnpm install --frozen-lockfile`.
- `pnpm check`: animation lifecycle tests and Sagegrouse content validation.
- `pnpm build`: repeats checks, then builds the static site and packages examples.
- Production preview in Chromium and WebKit, at 320, 390, 768, 1024, 1440 and
  1600 CSS pixels: no horizontal overflow; screenshots and icons load.
- One animation pass on entry, no idle loop, hover replay, active screenshot
  lift, and immediate cancellation when reduced motion is enabled.
- Keyboard activation of all three app links and the workflow call to action.
- Axe accessibility checks on desktop and mobile; no runtime or console errors.

Browser plugin not available; rendered validation uses the existing local
Playwright installation without adding a project dependency. Screenshot evidence
is kept outside the repository. Icon and screenshot refresh instructions are in
the README.

## Not verified locally

- Real navigation within the three external tool sites: link activation and
  destinations are verified with intercepted navigation.
- Physical touch devices, assistive technology, and Firefox.
- Cloudflare production delivery; verify the deployed home page after merge.
