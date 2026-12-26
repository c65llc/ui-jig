---
title: Review and close a defect
description: Reproduce a broken cart link, file it against the existing ruling, and close it with a gate that proves the fix.
order: 6
cover:
  image: /walkthroughs/checkout/gantry-defect-filed.webp
  tools: [gantry]
  alt: Gantry’s defects board with the cart-loop defect open
---

## Reproduce the regression

Use a clean copy of the [checkout example](/checkout-example.tar.gz). In `web/index.html`, change only the Continue link’s `href` from `./review/` to `./`. To see it in a browser, serve the example from its root and open the listed local address.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

<figure class="shot">
  <a href="/walkthroughs/checkout/web-review.webp"><img src="/walkthroughs/checkout/web-review.webp" width="900" height="620" alt="The order review page the Continue link should open." loading="lazy" decoding="async"></a>
  <figcaption>Where <strong>Continue to review</strong> should land. After the edit, the link reopens the cart instead.</figcaption>
</figure>

Selecting **Continue to review** now returns to the cart. The Starboard flow still points to the registered review screen, and Airframe’s generated CSS still supplies the right token. Run the checks in a second terminal.

```sh
starboard lint --strict
airframe lint --strict
gantry lint --strict
gantry sweep --gate checkout
```

The three lints pass. The sweep fails with `gate-failed`, identifies `web/index.html`, and reports a finding for `review-destination`. A team can run both Gantry commands in CI to check the records and the implementation.

## File the defect against the ruling

**Choose one filing method.** Use the command below or the Gantry form. Doing both creates a duplicate. Keep the ID Gantry returns for the closing step.

The example has a `regression` class for something that worked until a change broke it, and requires a gate check before closing one.

```sh
gantry new defect --title 'Cart loops back to itself' \
  --class regression --severity blocking --ruling checkout-action --platform web \
  --body 'Choosing Continue to review on @screen:checkout.cart#continue reopens the cart. It should open @screen:checkout.review.'
```

`--body` says what happened and where. The two references are checked like any other, and they are links in the app.

In the Gantry app, open **Defects** and choose **New defect**. Fill in the same title, say what is wrong, pick the class and severity, tick the `checkout-action` ruling and the web platform, and check the preview of the file it will write.

<figure class="shot">
  <a href="/walkthroughs/checkout/gantry-new-defect.webp"><img src="/walkthroughs/checkout/gantry-new-defect.webp" width="1400" height="880" alt="Gantry’s New defect dialog with the title Cart loops back to itself, class regression, severity blocking, and the checkout-action ruling ticked." loading="lazy" decoding="async"></a>
  <figcaption>The dialog writes the same <code>D-0001.md</code> as the command, and refreshes the generated files with it.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/checkout/gantry-defect-filed.webp"><img src="/walkthroughs/checkout/gantry-defect-filed.webp" width="1400" height="880" alt="Gantry’s defects board with D-0001 Cart loops back to itself in the Open column." loading="lazy" decoding="async"></a>
  <figcaption><strong>File defect</strong> puts D-0001 on the board, open and blocking, citing the ruling.</figcaption>
</figure>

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

In the Gantry app, **Close** on the defect’s card does the same: pick the **checkout** gate and its **review-destination** check, choose **Add proof**, then **Close defect**.

The defect is `closed`, cites `checkout-action`, and records `checkout#review-destination` as its owe. The generated defect log records the decision trail for the next person who sees the same symptom.
