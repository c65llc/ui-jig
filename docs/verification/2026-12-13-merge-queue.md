# Merge queue verification

Tracked in https://github.com/c65llc/ui-jig/issues/26.

- Tests first reproduced missing queue event/review boundary.
- Node workflow tests: 2 PASS, using existing project tooling; no new package dependencies.
- actionlint: PASS for the changed CI workflow.
- Full locked install, tests, Sagegrouse check and production build: PASS.

Not yet verified: active queue ruleset, live merge_group check execution, actual
queued merge. Enable the queue only after this compatible workflow lands; record
the settings and resulting check/merge URLs in the tracking issue.
