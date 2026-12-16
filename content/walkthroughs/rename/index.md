---
title: Rename a token safely
description: Change an Airframe token, see the stale citation Gantry catches, and verify the updated design records together.
order: 4
cover:
  image: /walkthroughs/suite/airframe-tokens.webp
  tools: [airframe, gantry]
  alt: Airframe's token table
---

## Preview the token rename

Start from a fresh copy of the [checkout example](/checkout-example.tar.gz). The team wants a clearer token name while keeping the same value and behavior.

```sh
airframe rename --dry-run \
  --path checkout.continue.target-height \
  checkout-continue-min-height checkout-continue-target-height
```

The preview lists the token declaration, component inventory entry, and CSS consumer. The `--path` option supplies the full new DTCG path explicitly.

## Make the change and check the handoff

```sh
airframe rename \
  --path checkout.continue.target-height \
  checkout-continue-min-height checkout-continue-target-height

airframe lint --strict
gantry lint --strict
```

Airframe updates the files it manages and rebuilds `web/tokens.css`. Airframe lint passes. Gantry reports `ref-unresolved` in `docs/design/rulings/checkout-action.md` because the ruling body still cites `@token:checkout-continue-min-height`.

In the ruling body, replace that citation with `@token:checkout-continue-target-height`. The wording of the ruling and the value of the token stay the same.

```sh
airframe usages checkout-continue-target-height
airframe build --check
starboard lint --strict
gantry lint --strict
gantry sweep --gate checkout
```

Airframe lists the renamed CSS read, Gantry resolves the new token citation, and the gate still finds a working route to the review page.

## Try the same check with a screen region

In `docs/flows/screens.yaml`, change the cart’s region ID from `continue` to `review-action`. Run `starboard lint --strict` and `gantry lint --strict`. Both report stale references, each in its own records.

Update `@checkout.cart#continue` in the Starboard flow’s diagram and steps and `@screen:checkout.cart#continue` in the Gantry ruling. The web link still points to the same screen and uses the same CSS.

```sh
starboard fmt
starboard generate
starboard lint --strict
gantry lint --strict
gantry sweep --gate checkout
```

Run these checks from the directory containing all three configs. If a sibling config is absent, Gantry reports `sibling-unchecked` for those references. A clean lint exit alone does not confirm that cross-tool references were checked.
