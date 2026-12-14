// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import { checkDiscovery } from './discovery.ts';
import { jsonLd, robotsTxt, suiteStructuredData, toolStructuredData } from '../discovery.ts';

const roots = [];
after(() => roots.forEach((r) => rmSync(r, { recursive: true, force: true })));

/** A built site that keeps every promise, with `change` applied to its files. */
function site(id, change = (files) => files) {
  const url = id === 'uijig' ? 'https://uijig.com/' : `https://${id}.uijig.com/`;
  const graph = id === 'uijig' ? suiteStructuredData() : toolStructuredData(id, { version: 'v1.2.3' });
  const files = change({
    'index.html': `<!doctype html><html><head><title>x</title><link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt"><script type="application/ld+json">${jsonLd(graph)}</script></head><body><main></main><footer><a href="/llms.txt">llms.txt</a></footer></body></html>`,
    'llms.txt': `# ${id}\n`,
    'robots.txt': robotsTxt(id),
    'sitemap-index.xml': `<sitemapindex><sitemap><loc>${url}sitemap-0.xml</loc></sitemap></sitemapindex>`,
    'sitemap-0.xml': `<urlset><url><loc>${url}</loc></url><url><loc>${url}llms.txt</loc></url></urlset>`,
  });
  const dist = mkdtempSync(join(tmpdir(), 'discovery-'));
  roots.push(dist);
  for (const [name, text] of Object.entries(files)) {
    if (text === undefined) continue;
    mkdirSync(join(dist, name, '..'), { recursive: true });
    writeFileSync(join(dist, name), text);
  }
  return dist;
}

const edit = (name, from, to) => (files) => ({ ...files, [name]: files[name].replace(from, to) });

describe('checkDiscovery', () => {
  for (const id of ['uijig', 'airframe', 'starboard', 'gantry']) {
    it(`should pass a ${id} site that keeps every promise`, () => {
      assert.deepEqual(checkDiscovery(site(id), id), []);
    });
  }

  it('should report a missing head link to llms.txt', () => {
    const problems = checkDiscovery(site('starboard', edit('index.html', /<link rel="alternate"[^>]*>/, '')), 'starboard');
    assert.match(problems.join('\n'), /no <link rel="alternate" type="text\/plain" href="\/llms.txt">/);
  });

  it('should accept the absolute llms.txt address in head and footer', () => {
    const dist = site('gantry', (f) => ({ ...f, 'index.html': f['index.html'].replaceAll('"/llms.txt"', '"https://gantry.uijig.com/llms.txt"') }));
    assert.deepEqual(checkDiscovery(dist, 'gantry'), []);
  });

  it('should report a footer without the llms.txt link', () => {
    const problems = checkDiscovery(site('airframe', edit('index.html', '<footer><a href="/llms.txt">llms.txt</a></footer>', '<footer></footer><a href="/llms.txt">x</a>')), 'airframe');
    assert.deepEqual(problems, ['index.html: the footer does not link /llms.txt']);
  });

  it('should report llms.txt missing from the sitemap and a robots.txt without the sitemap', () => {
    const dist = site('uijig', (f) => ({ ...f, 'sitemap-0.xml': '<urlset><url><loc>https://uijig.com/</loc></url></urlset>', 'robots.txt': 'User-agent: *\n' }));
    assert.deepEqual(checkDiscovery(dist, 'uijig'), [
      'sitemap: does not list https://uijig.com/llms.txt',
      'robots.txt: missing "Sitemap: https://uijig.com/sitemap-index.xml"',
    ]);
  });

  it('should report a missing llms.txt, sitemap and home page', () => {
    const dist = site('gantry', (f) => ({ ...f, 'llms.txt': undefined, 'sitemap-index.xml': undefined, 'index.html': undefined }));
    assert.deepEqual(checkDiscovery(dist, 'gantry'), ['llms.txt: not built, or empty', 'index.html: not built', 'sitemap-index.xml: not built']);
  });

  it('should report a tool page without its isPartOf back-reference', () => {
    const graph = toolStructuredData('starboard');
    delete graph.isPartOf;
    const dist = site('starboard', (f) => ({ ...f, 'index.html': f['index.html'].replace(/<script type="application\/ld\+json">.*?<\/script>/, `<script type="application/ld+json">${jsonLd(graph)}</script>`) }));
    assert.deepEqual(checkDiscovery(dist, 'starboard'), ['index.html: https://starboard.uijig.com/#software has no isPartOf https://uijig.com/#software']);
  });

  it('should report a tool page with no graph, or one that is not JSON', () => {
    assert.deepEqual(checkDiscovery(site('airframe', edit('index.html', /<script.*?<\/script>/, '')), 'airframe'), ['index.html: no JSON-LD node with @id https://airframe.uijig.com/#software']);
    const broken = checkDiscovery(site('airframe', edit('index.html', /(<script type="application\/ld\+json">)/, '$1{')), 'airframe');
    assert.match(broken[0], /a JSON-LD script is not JSON/);
  });

  it('should report a suite graph whose parts drift from the tools', () => {
    const graph = suiteStructuredData();
    graph.hasPart = graph.hasPart.filter((p) => !p['@id'].includes('gantry'));
    graph.hasPart[0].url = 'https://airframe.c65llc.com/';
    graph.hasPart[1].sameAs = [];
    graph.hasPart.push({ '@id': 'https://example.com/#software' });
    graph.url = 'https://uijig.com';
    graph.sameAs = [];
    const dist = site('uijig', (f) => ({ ...f, 'index.html': f['index.html'].replace(/<script type="application\/ld\+json">.*?<\/script>/, `<script type="application/ld+json">${jsonLd({ '@graph': [graph] })}</script>`) }));
    assert.deepEqual(checkDiscovery(dist, 'uijig'), [
      'index.html: https://uijig.com/#software has url https://uijig.com, not https://uijig.com/',
      'index.html: https://uijig.com/#software sameAs lacks https://github.com/c65llc/ui-jig',
      'index.html: hasPart Airframe has url https://airframe.c65llc.com/, not https://airframe.uijig.com/',
      'index.html: hasPart Starboard sameAs lacks https://github.com/c65llc/starboard',
      'index.html: hasPart lacks Gantry (@id https://gantry.uijig.com/#software)',
      'index.html: hasPart names https://example.com/#software, which is not a uijig tool',
      'index.html: names the retired host airframe.c65llc.com; use its *.uijig.com address',
    ]);
  });

  it('should report a tool graph with the wrong type, url and repository', () => {
    const graph = { ...toolStructuredData('gantry'), '@type': 'WebSite', url: 'https://gantry.uijig.com/docs/', sameAs: [] };
    const dist = site('gantry', (f) => ({ ...f, 'index.html': f['index.html'].replace(/<script type="application\/ld\+json">.*?<\/script>/, `<script type="application/ld+json">${jsonLd([graph])}</script>`) }));
    assert.deepEqual(checkDiscovery(dist, 'gantry'), [
      'index.html: https://gantry.uijig.com/#software is not a SoftwareApplication',
      'index.html: https://gantry.uijig.com/#software has url https://gantry.uijig.com/docs/, not https://gantry.uijig.com/',
      'index.html: https://gantry.uijig.com/#software sameAs lacks https://github.com/c65llc/gantry',
    ]);
  });

  it('should report retired *.c65llc.com hosts in any text file, but not c65llc.com itself', () => {
    const dist = site('gantry', (f) => ({ ...f, 'rules/x/index.html': '<a href="https://gantry.c65llc.com/rules/x/">x</a> <a href="https://c65llc.com">C65</a>', 'app/main.js': 'gantry.c65llc.com' }));
    assert.deepEqual(checkDiscovery(dist, 'gantry'), ['rules/x/index.html: names the retired host gantry.c65llc.com; use its *.uijig.com address']);
  });
});

describe('structured data', () => {
  it('should give each tool the same @id on both sides of the graph', () => {
    const suite = suiteStructuredData();
    for (const id of ['airframe', 'starboard', 'gantry']) {
      const own = toolStructuredData(id, { version: 'v0.13.0' });
      assert.ok(suite.hasPart.some((p) => p['@id'] === own['@id'] && p.url === own.url));
      assert.equal(own.isPartOf['@id'], suite['@id']);
      assert.equal(own.softwareVersion, '0.13.0');
    }
    assert.equal(toolStructuredData('gantry', { version: 'dev' }).softwareVersion, undefined);
  });

  it('should let uijig.com describe each tool and escape < in the script body', () => {
    const suite = suiteStructuredData({ description: 'd', describe: (id) => (id === 'gantry' ? { description: '</script>', category: 'Rulings' } : {}) });
    const gantry = suite.hasPart.find((p) => p.name === 'Gantry');
    assert.equal(gantry.applicationSubCategory, 'Rulings');
    assert.ok(!jsonLd(suite).includes('</script>'));
  });
});
