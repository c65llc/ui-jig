---
title: Review and close a defect
description: Reproduce a broken cart link, file it against the existing ruling, and close it with a gate that proves the fix.
order: 3
cover:
  image: /walkthroughs/suite/gantry-defects.webp
  tools: [gantry]
  alt: Gantry's defect list
---

## Reproduce the regression

Use a clean copy of the [checkout example](/checkout-example.tar.gz). In `web/index.html`, change only the Continue link’s `href` from `./review/` to `./`. To see it in a browser, serve the example from its root and open the listed local address.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

Selecting **Continue to review** now returns to the cart. The Starboard flow still points to the registered review screen, and Airframe’s generated CSS still supplies the right token. Run the checks in a second terminal.

```sh
starboard lint --strict
airframe lint --strict
gantry lint --strict
gantry sweep --gate checkout
```

The three lints pass. The sweep fails with `gate-failed`, identifies `web/index.html`, and reports a finding for `review-destination`. A team can run both Gantry commands in CI to check the records and the implementation.

## File the defect against the ruling

The fixture uses the `unseen` class for defects missed in review and requires a gate check before closing one.

```sh
gantry new defect --title 'Cart loops back to itself' \
  --class unseen --severity blocking --ruling checkout-action --platform web
```

Open `docs/design/defects/D-0001.md`. Add a short account of what happened and the specific region involved. Paste this after the closing front-matter delimiter.

```text
Choosing Continue to review on @screen:checkout.cart#continue
reopens the cart. It should open @screen:checkout.review.
```

On a project already using Git LFS for Gantry evidence, you can also record a real capture and cite its ID in the defect. This example does not require a screenshot to run the gate or close the defect.

```sh
gantry evidence add cart-loop.png --platform web --label cart-loop
```

Run the evidence command only if you took the screenshot and have a Git commit and Git LFS configured. Then add `frames: [cart-loop]` to the defect’s front matter.

## Fix it and record what prevents a repeat

Restore the link to `href="./review/"`. Run the gate before closing the defect. The quoted owe names both the gate and the check within it.

```sh
gantry sweep --gate checkout
gantry close --owes 'gate:checkout#review-destination' D-0001
gantry fmt
gantry generate
gantry lint --strict
gantry show D-0001
```

The defect is `closed`, cites `checkout-action`, and records `checkout#review-destination` as its owe. The generated defect log records the decision trail for the next person who sees the same symptom.
