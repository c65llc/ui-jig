// Unit tests for feeds.mjs over saved responses in scripts/fixtures/:
// node --test scripts/feeds.test.mjs (pnpm test).

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { parseRss, releasesFromRss, repoOf, toolPosts, toolReleases, xmlText } from './feeds.mjs';

const env = { FEEDS_FIXTURES: fileURLToPath(new URL('./fixtures/', import.meta.url)) };
const tools = ['airframe', 'starboard', 'gantry'].map((id) => ({
  id,
  title: id[0].toUpperCase() + id.slice(1),
  website: `https://${id}.uijig.com`,
  repository: `https://github.com/c65llc/${id}`,
}));

test('xmlText unwraps CDATA and decodes entities', () => {
  assert.equal(xmlText('<![CDATA[a <b> & c]]>'), 'a <b> & c');
  assert.equal(xmlText('Keep your product&apos;s &amp; &#x2019; &#8217;'), 'Keep your product\'s & ’ ’');
});

test('parseRss keeps items with a title, an https link and a date, newest kept in order', () => {
  const xml = `<rss><channel><link>https://x/</link>
    <item><title>A &amp; B</title><link>https://x/a/</link><pubDate>Thu, 10 Dec 2026 00:00:00 GMT</pubDate><description>&lt;p&gt;Hi  there&lt;/p&gt;</description></item>
    <item><title>No link</title><pubDate>Thu, 10 Dec 2026 00:00:00 GMT</pubDate></item>
    <item><title>Bad date</title><link>https://x/c/</link><pubDate>soon</pubDate></item>
  </channel></rss>`;
  const items = parseRss(xml);
  assert.equal(items.length, 1);
  assert.deepEqual({ ...items[0], date: items[0].date.toISOString() }, {
    title: 'A & B',
    link: 'https://x/a/',
    date: '2026-12-10T00:00:00.000Z',
    description: 'Hi there',
  });
});

test("toolPosts reads each tool site's blog feed, skips a tool whose feed is missing, newest first", async () => {
  const posts = await toolPosts(tools, env);
  assert.ok(posts.length >= 2);
  assert.deepEqual([...new Set(posts.map((p) => p.tool))].sort(), ['airframe', 'starboard']);
  for (const p of posts) assert.match(p.link, new RegExp(`^https://${p.tool}\\.uijig\\.com/blog/`));
  assert.deepEqual(posts.map((p) => p.date.getTime()), posts.map((p) => p.date.getTime()).sort((a, b) => b - a));
});

test('toolReleases drops drafts, falls back to the tag for an empty name, and links to GitHub', async () => {
  const releases = await toolReleases(tools, env);
  assert.deepEqual(releases.map((r) => `${r.tool} ${r.name}${r.prerelease ? ' pre' : ''}`), [
    'starboard v0.2.0',
    'airframe v0.5.0-rc.1 pre',
    'starboard v0.1.0',
  ]);
  for (const r of releases) assert.match(r.link, /^https:\/\/github\.com\/c65llc\/[a-z]+\/releases\/tag\//);
});

test("releasesFromRss reads a tool site's release feed", () => {
  const xml = '<rss><channel><item><title>Gantry v0.4.0</title><link>https://github.com/c65llc/gantry/releases/tag/v0.4.0</link><pubDate>Tue, 01 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>';
  const [r] = releasesFromRss(tools[2], xml);
  assert.equal(r.tag, 'v0.4.0');
  assert.equal(r.toolName, 'Gantry');
  assert.equal(r.prerelease, false);
});

test('repoOf reads owner/repo from a GitHub URL and refuses anything else', () => {
  assert.equal(repoOf(tools[0]), 'c65llc/airframe');
  assert.throws(() => repoOf({ id: 'x', repository: 'https://example.com/x' }), /not a GitHub repository URL/);
});

test('toolReleases reads every page of the GitHub API', async () => {
  const realFetch = globalThis.fetch;
  const pages = [];
  globalThis.fetch = async (url) => {
    const page = Number(new URL(url).searchParams.get('page'));
    pages.push(page);
    const count = page === 1 ? 100 : 1;
    const body = Array.from({ length: count }, (_, i) => ({
      tag_name: `v0.${page}.${i}`,
      name: '',
      html_url: `https://github.com/c65llc/gantry/releases/tag/v0.${page}.${i}`,
      draft: false,
      prerelease: false,
      published_at: new Date(Date.UTC(2026, 0, page, 0, i)).toISOString(),
    }));
    return new Response(JSON.stringify(body), { status: 200 });
  };
  try {
    const releases = await toolReleases([tools[2]], {});
    assert.equal(releases.length, 101);
    assert.deepEqual(pages, [1, 2]);
  } finally {
    globalThis.fetch = realFetch;
  }
});
