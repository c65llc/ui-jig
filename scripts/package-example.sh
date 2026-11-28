#!/bin/sh
set -eu

mkdir -p dist/example/checkout
cp -R examples/checkout/web/. dist/example/checkout/
cp examples/checkout/docs/flows/generated/wireframes/checkout.cart.web-narrow.svg dist/example/checkout/cart-wireframe.svg
COPYFILE_DISABLE=1 tar -czf dist/checkout-example.tar.gz -C examples checkout
