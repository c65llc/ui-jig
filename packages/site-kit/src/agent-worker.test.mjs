// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

import { runWorkerFirst, writeAgentWorker } from './agent-worker.mjs';

const workerModule = fileURLToPath(new URL('./fixtures/agent-worker/worker.js', import.meta.url));

describe('writeAgentWorker', () => {
  it('writes the entry and the worker with only the chunks it reaches', () => {
    const out = join(mkdtempSync(join(tmpdir(), 'agent-worker-')), 'worker');
    const files = writeAgentWorker(out, { workerModule });
    assert.deepEqual(files, ['index.js', 'sagegrouse/chunk-a.js', 'sagegrouse/chunk-b.js', 'sagegrouse/worker.js']);
    assert.match(readFileSync(join(out, 'index.js'), 'utf8'), /serveAgentMarkdown\(request, env\.ASSETS\)/);
  });

  it('serves through the copied worker', async () => {
    const out = join(mkdtempSync(join(tmpdir(), 'agent-worker-')), 'worker');
    writeAgentWorker(out, { workerModule });
    const { default: worker } = await import(join(out, 'index.js'));
    const res = await worker.fetch('req', { ASSETS: { fetch: (r) => `asset for ${r}` } });
    assert.equal(res, 'asset for req');
  });

  it('refuses a directory that exists', () => {
    const out = mkdtempSync(join(tmpdir(), 'agent-worker-'));
    assert.throws(() => writeAgentWorker(out, { workerModule }), /already exists/);
  });
});

describe('runWorkerFirst', () => {
  it('lists every route less the excluded ones', () => {
    const dist = mkdtempSync(join(tmpdir(), 'dist-'));
    mkdirSync(join(dist, '_astro'));
    writeFileSync(join(dist, '_astro', 'a.js'), '');
    assert.deepEqual(runWorkerFirst(dist, ['/_astro/*', '/favicon.svg']), ['/*', '!/_astro/*', '!/favicon.svg']);
  });

  it('refuses an excluded folder holding a markdown copy', () => {
    const dist = mkdtempSync(join(tmpdir(), 'dist-'));
    mkdirSync(join(dist, 'docs'));
    writeFileSync(join(dist, 'docs', 'index.md'), '# Docs');
    assert.throws(() => runWorkerFirst(dist, ['/docs/*']), /\/docs\/index\.md/);
  });
});
