import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { jsonLd, robotsTxt, suiteStructuredData, toolStructuredData } from '../packages/site-kit/src/discovery.ts';
import { audit, pinnedVersions, readmeProblems, repoProblems } from './suite-audit.mjs';

const LATEST = { airframe: 'v0.25.0', starboard: 'v0.13.0', gantry: 'v0.17.0' };
const TOPICS = {
  'c65llc/ui-jig': ['uijig', 'design-systems'],
  'c65llc/airframe': ['uijig', 'design-systems', 'mcp-server', 'ai-coding-agents', 'go-cli', 'design-tokens', 'dtcg'],
  'c65llc/starboard': ['uijig', 'design-systems', 'mcp-server', 'ai-coding-agents', 'go-cli', 'wireframes'],
  'c65llc/gantry': ['uijig', 'design-systems', 'mcp-server', 'ai-coding-agents', 'go-cli'],
};

/** A world where every site, redirect and repository is right, with `change(routes)` applied. */
function world(change = () => {}) {
  const routes = new Map();
  const site = (id, url, graph, extra = '') => {
    routes.set(url, `<html><head><link rel="alternate" type="text/plain" href="/llms.txt"><script type="application/ld+json">${jsonLd(graph)}</script></head><body>${extra}<footer><a href="/llms.txt">llms.txt</a></footer></body></html>`);
    routes.set(`${url}llms.txt`, `# ${id}\n`);
    routes.set(`${url}robots.txt`, robotsTxt(id));
    routes.set(`${url}sitemap-index.xml`, `<sitemapindex><sitemap><loc>${url}sitemap-0.xml</loc></sitemap></sitemapindex>`);
    routes.set(`${url}sitemap-0.xml`, `<urlset><url><loc>${url}</loc></url><url><loc>${url}llms.txt</loc></url></urlset>`);
  };
  site('uijig', 'https://uijig.com/', suiteStructuredData());
  routes.set('https://api.github.com/repos/c65llc/ui-jig', { full_name: 'c65llc/ui-jig', homepage: 'https://uijig.com', topics: TOPICS['c65llc/ui-jig'] });
  for (const id of ['airframe', 'starboard', 'gantry']) {
    const url = `https://${id}.uijig.com/`;
    site(id, url, toolStructuredData(id), `<code>go install github.com/c65llc/${id}/cmd/${id}@${LATEST[id]}</code>`);
    routes.set(`https://${id}.c65llc.com/llms.txt?from=audit`, { redirect: 301, location: `${url}llms.txt?from=audit` });
    routes.set(`https://api.github.com/repos/c65llc/${id}/releases/latest`, { tag_name: LATEST[id] });
    routes.set(`https://api.github.com/repos/c65llc/${id}`, { full_name: `c65llc/${id}`, homepage: `https://${id}.uijig.com`, topics: TOPICS[`c65llc/${id}`] });
    routes.set(`https://api.github.com/repos/c65llc/${id}/readme`, {
      encoding: 'base64',
      content: Buffer.from(`# ${id}\n\nPart of [UI Jig](https://uijig.com/).\n\n\`go install github.com/c65llc/${id}/cmd/${id}@latest\`\n`).toString('base64'),
    });
  }
  change(routes);
  return async (url) => {
    const found = routes.get(url);
    if (found === undefined) return new Response('not found', { status: 404 });
    if (typeof found === 'string') return new Response(found, { status: 200 });
    if (found.redirect) return new Response(null, { status: found.redirect, headers: { location: found.location } });
    return new Response(JSON.stringify(found), { status: 200, headers: { 'content-type': 'application/json' } });
  };
}

describe('suite audit', () => {
  it('should find nothing when every site, redirect and repository is right', async () => {
    assert.deepEqual(await audit({ fetchImpl: world(), token: '' }), []);
  });

  it('should report a site that shows an old release, and one that lost its llms.txt head link', async () => {
    const fetchImpl = world((routes) => {
      routes.set('https://gantry.uijig.com/', routes.get('https://gantry.uijig.com/').replace('@v0.17.0', '@v0.11.0'));
      routes.set('https://starboard.uijig.com/', routes.get('https://starboard.uijig.com/').replace(/<link[^>]*>/, ''));
    });
    assert.deepEqual(await audit({ fetchImpl, token: '' }), [
      'https://starboard.uijig.com/ index.html: no <link rel="alternate" type="text/plain" href="/llms.txt"> in <head>',
      'https://gantry.uijig.com/: the home page does not install the latest release v0.17.0 (shows v0.11.0); publish the site',
      'https://gantry.uijig.com/: the home page pins v0.11.0, not the latest release v0.17.0',
    ]);
  });

  it('should accept a site that shows the latest release only in its download links, and report stale ones', async () => {
    const download = (v) => `<a class="button download-button" href="https://github.com/c65llc/airframe/releases/download/${v}/Airframe_${v.slice(1)}_aarch64.dmg" download>Download for macOS</a> <a href="https://github.com/c65llc/airframe/releases/tag/${v}">Checksums</a>`;
    const page = (routes) => routes.get('https://airframe.uijig.com/').replace(/<code>.*?<\/code>/, '');
    const fresh = world((routes) => routes.set('https://airframe.uijig.com/', page(routes).replace('<footer>', `${download('v0.25.0')}<footer>`)));
    assert.deepEqual(await audit({ fetchImpl: fresh, token: '' }), []);
    const stale = world((routes) => routes.set('https://airframe.uijig.com/', page(routes).replace('<footer>', `${download('v0.22.1')}<footer>`)));
    assert.deepEqual(await audit({ fetchImpl: stale, token: '' }), [
      'https://airframe.uijig.com/: the home page does not install the latest release v0.25.0 (shows v0.22.1); publish the site',
      'https://airframe.uijig.com/: the home page pins v0.22.1, not the latest release v0.25.0',
    ]);
  });

  it('should report a temporary or path-dropping legacy redirect and a missing sitemap', async () => {
    const fetchImpl = world((routes) => {
      routes.set('https://airframe.c65llc.com/llms.txt?from=audit', { redirect: 302, location: 'https://airframe.uijig.com/llms.txt?from=audit' });
      routes.set('https://gantry.c65llc.com/llms.txt?from=audit', { redirect: 301, location: 'https://gantry.uijig.com/' });
      routes.delete('https://uijig.com/sitemap-index.xml');
    });
    assert.deepEqual(await audit({ fetchImpl, token: '' }), [
      'https://uijig.com/sitemap-index.xml: HTTP 404',
      'https://airframe.c65llc.com/llms.txt?from=audit: HTTP 302, not a permanent redirect (301) to https://airframe.uijig.com/llms.txt?from=audit',
      'https://gantry.c65llc.com/llms.txt?from=audit: redirects to https://gantry.uijig.com/, not https://gantry.uijig.com/llms.txt?from=audit (keep the path and query)',
    ]);
  });

  it('should report a GitHub API failure without stopping the rest', async () => {
    const fetchImpl = world((routes) => routes.delete('https://api.github.com/repos/c65llc/starboard/releases/latest'));
    assert.deepEqual(await audit({ fetchImpl, token: 't' }), ['c65llc/starboard latest release: GitHub repos/c65llc/starboard/releases/latest: HTTP 404']);
  });
});

describe('repository and README checks', () => {
  it('should report the About website and missing topics', () => {
    assert.deepEqual(repoProblems({ full_name: 'c65llc/gantry', homepage: '', topics: ['uijig'] }, 'https://gantry.uijig.com/', ['uijig', 'go-cli']), [
      'c65llc/gantry: About website is empty, not https://gantry.uijig.com',
      'c65llc/gantry: About topics lack go-cli',
    ]);
    assert.deepEqual(repoProblems({ full_name: 'x', homepage: 'https://gantry.uijig.com/', topics: [] }, 'https://gantry.uijig.com/', []), []);
  });

  it('should want the hub link near the top and no stale pins', () => {
    const body = `# Starboard\n${'\n'.repeat(20)}See https://uijig.com/\n\`go install github.com/c65llc/starboard/cmd/starboard@v0.4.0\`\n- uses: c65llc/starboard@v0\n  with:\n    version: v0.4.0\n`;
    assert.deepEqual(readmeProblems(body, 'c65llc/starboard', 'starboard', 'v0.13.0'), [
      'c65llc/starboard: README does not link https://uijig.com/ in its first 15 lines',
      'c65llc/starboard: README pins v0.4.0 in an install or Action snippet, not the latest release v0.13.0; use @latest or the release badge',
    ]);
  });

  it('should read go install and Action pins, but not a sibling tool or a since-version note', () => {
    const body = 'go install github.com/c65llc/gantry/cmd/gantry@v0.10.1\ngo install github.com/c65llc/airframe/cmd/airframe@v0.22.0\n(since v0.3.0)\n- uses: c65llc/gantry@v0\n  with: { version: v0.9.0 }';
    assert.deepEqual(pinnedVersions(body, 'gantry'), ['v0.10.1', 'v0.9.0']);
  });
});
