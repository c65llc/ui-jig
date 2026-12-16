---
title: Connect a checkout action
description: Follow one cart-to-review action from Starboard’s screen registry through Airframe’s token to Gantry’s ruling and regression check.
order: 2
cover:
  image: /walkthroughs/suite/starboard-walk.webp
  tools: [airframe, starboard, gantry]
  alt: Starboard walking a flow step by step
---

## Get the example

[Download the checkout example](/checkout-example.tar.gz) or open `examples/checkout` in the [UI Jig repository](https://github.com/c65llc/ui-jig). The example is a two-page web app and runs without a front-end build. [Try the cart](/example/checkout/) and select **Continue to review** to see the behavior before looking at the source.

Put the `airframe`, `starboard`, and `gantry` CLIs and Node.js on your path. The [example README](https://github.com/c65llc/ui-jig/tree/main/examples/checkout#readme) lists the tested source revisions. To work from the download, unpack it and run the commands in the resulting `checkout` directory.

```sh
tar -xzf checkout-example.tar.gz
cd checkout
airframe lint --strict
starboard lint --strict
gantry lint --strict
gantry sweep --gate checkout
```

The baseline passes. Gantry’s sweep reports `gates checkout: examined 1, findings 0`. Keep a clean copy if you want to try the next walkthroughs independently.

## Describe the behavior in Starboard

Open `docs/flows/screens.yaml`. The cart is `checkout.cart`, backed by `web/index.html`. Its primary action is a named region that targets a second registered screen.

```yaml
- {region: continue, kind: primary-action, label: Continue to review, to: checkout.review}
```

The flow in `docs/flows/flows/review-order.md` uses `@checkout.cart#continue` for the region and `@checkout.review` for its destination. Gantry expresses those same addresses as `@screen:checkout.cart#continue` and `@screen:checkout.review` in its ruling.

```sh
starboard generate --check
starboard render --form-factor web-narrow checkout.cart > /tmp/checkout-cart.svg
```

Open the rendered SVG or view the [example wireframe](/example/checkout/cart-wireframe.svg). It shows the cart header and the primary action. Starboard checks the flow, layout, references, and implementation file paths. The gate in the last step checks the actual link destination.

## Wire up the token in Airframe

Open `design-system/components/checkout-button.yaml`. It gives `web/checkout.css` ownership of the component token and points to the Gantry ruling that governs the component.

```yaml
id: checkout-button
noun: Checkout continue button
ruling: "@ruling:checkout-action"
tokens: [checkout-continue-min-height]
owners: [web/checkout.css]
implementations:
  web: web/checkout.css
```

The token’s typed value lives in `design-system/checkout.tokens.json`. Airframe emits `--checkout-continue-min-height: 3rem` into `web/tokens.css`, and the component CSS uses it for the link’s minimum height.

```sh
airframe show checkout-continue-min-height
airframe usages checkout-continue-min-height
airframe build --check
```

Look for `web/checkout.css` in the usages. Airframe also checks whether the named ruling exists and is ruled when `gantry.yaml` is present.

## Connect the decision and run the gate

Open `docs/design/rulings/checkout-action.md`. The ruling names the action and its destination, cites `@component:checkout-button` and `@token:checkout-continue-min-height`, and declares a web assertion for `checkout#review-destination`.

```sh
gantry show checkout-action
gantry lint --strict
gantry sweep --gate checkout
```

Gantry lint resolves the references against both sibling configurations in the same directory. The sweep runs `checks/checkout.mjs`, which reads the cart HTML, checks that the marked link targets the existing review page, and runs its own known-bad and known-good cases. The gate covers the link target, while Airframe checks the CSS token read.
