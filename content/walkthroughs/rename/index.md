---
title: Rename a token safely
description: Change an Airframe token, see the stale citation Gantry catches, and verify the updated design records together.
order: 7
cover:
  image: /walkthroughs/checkout/airframe-token.webp
  tools: [airframe, gantry]
  alt: Airframe’s inspector for the checkout button token
---

## Preview the token rename

Start from a fresh copy of the [checkout example](/checkout-example.tar.gz). The team wants a clearer token name while keeping the same value and behavior.

```sh
airframe rename --dry-run \
  --path checkout.continue.target-height \
  checkout-continue-min-height checkout-continue-target-height
```

The preview lists the token declaration, component inventory entry, and CSS consumer. The `--path` option supplies the full new DTCG path explicitly.

<figure class="shot">
  <a href="/walkthroughs/checkout/airframe-token.webp"><img src="/walkthroughs/checkout/airframe-token.webp" width="1400" height="880" alt="Airframe’s token list with checkout-continue-min-height selected, showing its component, mode value and emitted CSS name." loading="lazy" decoding="async"></a>
  <figcaption>Before the rename, in the Airframe app: <strong>Tokens</strong>, then the token. The inspector shows the component that owns it and the CSS name Airframe emits.</figcaption>
</figure>

<figure class="shot">
  <a href="/walkthroughs/checkout/airframe-usages.webp"><img src="/walkthroughs/checkout/airframe-usages.webp" width="1400" height="880" alt="Airframe’s usages page for checkout-continue-min-height: one read in web/checkout.css." loading="lazy" decoding="async"></a>
  <figcaption><strong>Usages</strong> lists every file that reads the token. These are the reads the rename updates.</figcaption>
</figure>

In the Airframe app, select the token and choose **Rename…** in the Inspector to do the same there. It starts from the token’s present name and place in the token file; change both. The dialog says how many edits it will make, **Where it changes** lists each file and line, and it names the Gantry ruling that keeps the old name. Choose **Rename** when it is right.

<figure class="shot">
  <a href="/walkthroughs/checkout/airframe-rename.webp"><img src="/walkthroughs/checkout/airframe-rename.webp" width="1400" height="880" alt="Airframe’s Rename dialog for checkout-continue-min-height with the new name filled in, a summary of what the rename changes, and the Gantry ruling it does not update." loading="lazy" decoding="async"></a>
  <figcaption>The ruling that cites the token is listed with a link, to amend in Gantry after the rename.</figcaption>
</figure>

## Make the change and check the handoff

Do it in the app, or run:

```sh
airframe rename \
  --path checkout.continue.target-height \
  checkout-continue-min-height checkout-continue-target-height

airframe lint --strict
gantry lint --strict
```

Airframe updates the files it manages and rebuilds `web/tokens.css`. Airframe lint passes. Gantry reports `ref-unresolved` in `docs/design/rulings/checkout-action.md` because the ruling body still cites `@token:checkout-continue-min-height`.

In the ruling body, replace that citation with `@token:checkout-continue-target-height`. The wording of the ruling and the value of the token stay the same.

<figure class="shot">
  <a href="/walkthroughs/checkout/gantry-ruling.webp"><img src="/walkthroughs/checkout/gantry-ruling.webp" width="1400" height="880" alt="Gantry’s checkout-action ruling, whose current answer cites the token by name." loading="lazy" decoding="async"></a>
  <figcaption>The citation to fix is in the ruling’s current answer. Choose <strong>Amend this ruling</strong> in the Gantry app to record the change with a reason, or edit the file.</figcaption>
</figure>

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

The Starboard app does this for you: change the region’s **Name** in the Inspector and it updates every flow that names it, then says how many Gantry rulings still use the old one. By hand, update `@checkout.cart#continue` in the Starboard flow’s diagram and steps and `@screen:checkout.cart#continue` in the Gantry ruling. The web link still points to the same screen and uses the same CSS.

```sh
starboard fmt
starboard generate
starboard lint --strict
gantry lint --strict
gantry sweep --gate checkout
```

Run these checks from the directory containing all three configs. If a sibling config is absent, Gantry reports `sibling-unchecked` for those references. A clean lint exit alone does not confirm that cross-tool references were checked.
