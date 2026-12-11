#!/bin/sh
# Builds the three tools' web apps into .tours/apps/<tool>, for
# scripts/tours/capture.mjs. Each tool is cloned at its latest release tag,
# or at REF_STARBOARD / REF_GANTRY / REF_AIRFRAME (a tag, branch or commit).
# Needs git, Go (the version each tool's go.mod names), Node.js 24 and pnpm.
set -eu

root=$(cd "$(dirname "$0")/../.." && pwd)
work="$root/.tours"
mkdir -p "$work/src" "$work/apps"

latest_tag() {
  git ls-remote --tags --refs "https://github.com/c65llc/$1" 'v*.*.*' |
    sed 's|.*refs/tags/||' | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1
}

for tool in starboard gantry airframe; do
  var="REF_$(echo "$tool" | tr '[:lower:]' '[:upper:]')"
  eval "ref=\${$var:-}"
  [ -n "$ref" ] || ref=$(latest_tag "$tool")
  src="$work/src/$tool"
  echo "== $tool at $ref"
  if [ ! -d "$src/.git" ]; then
    git clone --quiet --filter=blob:none "https://github.com/c65llc/$tool" "$src"
  fi
  git -C "$src" fetch --quiet --tags --force origin
  # Fetch the ref itself so a branch resolves to the remote's latest commit,
  # not to a stale local branch of the same name. A short commit id can't be
  # fetched by name, so it falls back to the objects already fetched.
  if git -C "$src" fetch --quiet origin "$ref" 2>/dev/null; then
    git -C "$src" checkout --quiet --detach FETCH_HEAD
  else
    git -C "$src" checkout --quiet --detach "$ref"
  fi
  (cd "$src" && make wasm web-install >/dev/null && cd web && pnpm --filter "{./app}..." build >/dev/null)
  rm -rf "$work/apps/$tool"
  cp -R "$src/web/app/dist" "$work/apps/$tool"
  git -C "$src" rev-parse HEAD > "$work/apps/$tool/.ref"
  echo "   built $(cat "$work/apps/$tool/.ref")"
done
