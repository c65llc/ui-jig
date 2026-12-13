// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('merge queue requests run the required CI gate', () => {
  const events = workflow.split('\non:')[1].split('\npermissions:')[0];
  assert.match(events, /^  merge_group:\n    types: \[checks_requested\]/m);
  assert.ok(workflow.includes('name: CI Gate'));
});

test('synthetic commits do not require an invented PR review', () => {
  const review = workflow.split('- name: Require current-head automated review')[1];
  const condition = review.split('if:')[1].split('\n')[0];
  assert.ok(condition.includes("github.event_name != 'merge_group'"));
  assert.ok(condition.includes("github.event_name == 'pull_request'"));
  assert.ok(review.includes('github.event.pull_request.head.sha'));
});
