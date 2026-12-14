// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// Unit tests for releases.mjs, over fixtures/releases.json (shaped like the
// GitHub releases API).

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

import { cleanNotes, normalize, releaseHistory } from './releases.mjs';

const fixture = fileURLToPath(new URL('./fixtures/releases.json', import.meta.url));
const api = JSON.parse(readFileSync(fixture, 'utf8'));

describe('normalize', () => {
  it('leaves drafts out and puts the rest newest first', () => {
    assert.deepEqual(normalize(api).map((r) => r.tag), ['v0.2.0', 'v0.2.0-rc.1', 'v0.1.0']);
  });

  it('keeps the GitHub URL, date and pre-release flag, and falls back to the tag for an empty name', () => {
    const [v020, rc, v010] = normalize(api);
    assert.equal(v020.url, 'https://github.com/c65llc/starboard/releases/tag/v0.2.0');
    assert.equal(v020.date.toISOString(), '2026-12-02T09:00:00.000Z');
    assert.equal(rc.prerelease, true);
    assert.equal(v010.name, 'v0.1.0');
    assert.equal(v010.notes, '');
  });
});

describe('cleanNotes', () => {
  it('drops class, id, style and data-* attributes and moves headings down one level', () => {
    assert.equal(
      cleanNotes(
        '<h2 class="x" id="y">Changes</h2><a class="issue-link" data-id="1" href="https://example.com/">#2</a><br/><p style="color:red">x</p>',
      ),
      '<h3>Changes</h3><a href="https://example.com/">#2</a><br /><p>x</p>',
    );
    assert.equal(cleanNotes('<h5>a</h5><h6>b</h6>'), '<h6>a</h6><h6>b</h6>');
  });
});

describe('releaseHistory', () => {
  it('gives the repository and its releases page', () => {
    const history = releaseHistory({ repo: 'c65llc/gantry', title: 'Gantry' });
    assert.equal(history.REPO, 'c65llc/gantry');
    assert.equal(history.RELEASES_URL, 'https://github.com/c65llc/gantry/releases');
  });

  it('reads RELEASES_JSON instead of the network, once per build', async () => {
    const history = releaseHistory({ repo: 'c65llc/starboard', title: 'Starboard' });
    const list = await history.releases({ RELEASES_JSON: fixture });
    assert.equal(list.length, 3);
    assert.equal(await history.releases({ RELEASES_JSON: '/does/not/exist.json' }), list);
  });

  it('names the tool in the markdown for agents', () => {
    const history = releaseHistory({ repo: 'c65llc/airframe', title: 'Airframe' });
    const markdown = history.releasesMarkdown(normalize(api));
    assert.match(markdown, /^description: "Every Airframe release, newest first/m);
    assert.match(markdown, /^Every published release of Airframe, newest first\./m);
    assert.match(markdown, /^## v0\.2\.0$/m);
    assert.match(history.releasesMarkdown([]), /could not be loaded for this build\. See https:\/\/github\.com\/c65llc\/airframe\/releases\./);
  });

  it('rejects a repo that is not owner/name', () => {
    assert.throws(() => releaseHistory({ repo: 'starboard', title: 'Starboard' }), /owner\/name/);
  });
});
