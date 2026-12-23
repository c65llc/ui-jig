#!/bin/sh
# Lints every example with each tool it is configured for, strictly: the
# walkthroughs start from these projects and say the lints pass. Stale
# generated files count, so a tool's new output is caught here. Needs
# airframe, starboard and gantry on the path.
set -eu

cd "$(dirname "$0")/../examples"
failed=0
for example in */; do
  for tool in airframe starboard gantry; do
    [ -f "$example$tool.yaml" ] || continue
    if (cd "$example" && "$tool" lint --strict >/tmp/lint-example.$$ 2>&1); then
      echo "ok      $example$tool.yaml"
    else
      echo "FAILED  $example$tool.yaml: fix these in examples/$example, or run '$tool $([ "$tool" = airframe ] && echo build || echo generate)' there if files are stale"
      cat "/tmp/lint-example.$$"
      failed=1
    fi
  done
done
rm -f "/tmp/lint-example.$$"
exit "$failed"
