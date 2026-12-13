# Merge queue verification

Tracked in https://github.com/c65llc/ui-jig/issues/26.

- Tests first reproduced missing queue event/review boundary.
- Node workflow tests: 2 PASS, using existing project tooling; no new package dependencies.
- actionlint: PASS for the changed CI workflow.
- Full locked install, tests, Sagegrouse check and production build: PASS.

Not yet verified: active queue ruleset, live merge_group check execution, actual
queued merge. Enable the queue only after this compatible workflow lands; record
the settings and resulting check/merge URLs in the tracking issue.

## Protected queue activated

Compatibility PR #27 merged as 82f55476c6f6ea104f76a7436c63fb180d5b97dd.
The default-branch ruleset now requires the native merge queue: squash method,
ALLGREEN, three concurrent builds and one PR per merge, with a 90-minute check
timeout. CI Gate, resolved threads and the existing PR review restrictions
remain required. Queue validation replaces the requirement to update each PR
branch manually. Auto-merge requests are enabled.

This follow-up deliberately exercises the activated queue. Record its actual
merge-group Actions run and queued merge in issue #26 after they succeed; until
then those runtime checks remain pending.
