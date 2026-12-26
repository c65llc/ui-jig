#!/bin/sh
# Packages every example in examples/ for the site, after astro build:
#   dist/example/<name>/       the example's runnable app (its web/ folder)
#   dist/<name>-example.tar.gz the whole example, to download
#   dist/demos/<name>.json     the project, as the tools' apps open it with ?demo=<name>
set -eu

mkdir -p dist/example dist/demos
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
for dir in examples/*/; do
  name=$(basename "$dir")
  if [ -d "$dir/web" ]; then
    mkdir -p "dist/example/$name"
    cp -R "$dir/web/." "dist/example/$name/"
  fi
  # In the monorepo the pinned base lives in the current Git history.
  # Standalone downloads have no such history. Change only the archive
  # copy, keeping the same commit, base digest and vendored files.
  root=examples
  case "$name" in
    calendar|todo)
      root=$stage
      cp -R "examples/$name" "$stage/$name"
      for tool in airframe starboard gantry; do
        node scripts/download-base.mjs "$stage/$name/$tool"
      done
      ;;
  esac
  COPYFILE_DISABLE=1 tar -czf "dist/$name-example.tar.gz" -C "$root" "$name"
  node scripts/bundle-demo.mjs "$dir" > "dist/demos/$name.json"
done

cp examples/checkout/docs/flows/generated/wireframes/checkout.cart.web-narrow.svg dist/example/checkout/cart-wireframe.svg
