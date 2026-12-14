# Discovery links, suite graph and suite audit: verification

What was checked locally on 2026-12-14:

- `pnpm build` (with `FEEDS_FIXTURES`): built; the discovery check ran after
  the build and passed. `dist/sitemap-0.xml` lists 21 addresses including
  `https://uijig.com/llms.txt`; `dist/robots.txt` names
  `https://uijig.com/sitemap-index.xml`; the home page's `<head>` has
  `<link rel="alternate" type="text/plain" href="/llms.txt">` and the same
  JSON-LD graph as before, now built by the kit (`hasPart` each tool with
  `@id` `https://<tool>.uijig.com/#software`, `isPartOf` back).
- `pnpm test`: 57 of 57 pass, including 16 for the discovery check and 7
  for the suite audit (served from fixtures, no network).
- Screenshots at 1280, 768 and 375 px: Compare sits between Tools and News
  in the header; at 375 px the header nav wraps to two lines as its CSS
  already allowed. The footer row reads News feed, Releases feed, Compare,
  llms.txt.
- The Starboard site, re-pinned to this branch's kit, built with
  `discovery('starboard')`: the check passed, the docs pages carry the
  `/llms.txt` head link and footer link, and its home page's JSON-LD has
  `isPartOf` uijig.com and `softwareVersion` from the release tag.

Not verified here:

- The suite audit against the live sites: this environment cannot reach
  `*.uijig.com`. Its first scheduled run will report what is live today:
  the three tool sites lack the new links until each publishes with the
  re-pinned kit, and the `*.c65llc.com` hosts answer 302 rather than 301.
- Google's Rich Results Test: the graph was checked by the discovery check
  and by reading it, not by Google's tool.
