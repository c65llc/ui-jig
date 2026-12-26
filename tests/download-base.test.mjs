import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { parse } from 'yaml';

for (const project of ['calendar', 'todo']) {
  test(project + ' downloads can resolve the same base outside Git', t => {
    const stage = mkdtempSync(join(tmpdir(), 'almanac-'));
    t.after(() => rmSync(stage, { recursive: true, force: true }));
    for (const tool of ['airframe', 'starboard', 'gantry']) {
      const source = join('examples', project, tool);
      const target = join(stage, tool);
      for (const suffix of ['.yaml', '.lock.json']) copyFileSync(source + suffix, target + suffix);
      execFileSync(process.execPath, ['scripts/download-base.mjs', target]);
      for (const suffix of ['.yaml', '.lock.json']) {
        const expected = parse(readFileSync(source + suffix, 'utf8'));
        assert.equal(expected.extends.repo, '.');
        expected.extends.repo = 'https://github.com/c65llc/ui-jig.git';
        assert.deepEqual(parse(readFileSync(target + suffix, 'utf8')), expected);
      }
    }
  });
}
