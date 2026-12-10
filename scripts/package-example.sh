#!/bin/sh
set -eu

mkdir -p dist/example/checkout
cp -R examples/checkout/web/. dist/example/checkout/
cp examples/checkout/docs/flows/generated/wireframes/checkout.cart.web-narrow.svg dist/example/checkout/cart-wireframe.svg
COPYFILE_DISABLE=1 tar -czf dist/checkout-example.tar.gz -C examples checkout

mkdir -p dist/example/greenhouse
cp -R examples/greenhouse/web/. dist/example/greenhouse/
COPYFILE_DISABLE=1 tar -czf dist/greenhouse-example.tar.gz -C examples greenhouse
