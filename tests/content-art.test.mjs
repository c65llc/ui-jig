// The content art (scripts/content-art.mjs, the site kit's art module):
// its palette is the site-design tokens, every walkthrough and news post
// has a valid cover, and code blocks get their captions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { PALETTE, artHtml, artPaths, resolveCover } from '@uijig/site-kit/art';
import { pieces } from '../scripts/content-art.mjs';
import { caption, fenceTitle } from '../scripts/shiki-titles.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicDir = `${root}public`;
const primitives = JSON.parse(readFileSync(`${root}site-design/design-system/tokens/primitive.tokens.json`, 'utf8'));
const hex = (ref) => ref.split('.').reduce((o, k) => o[k], primitives).$value.hex.toLowerCase();

test('the art palette is the site-design primitives', () => {
  assert.equal(PALETTE.ground, hex('midnight.900'));
  assert.equal(PALETTE.grid, hex('midnight.800'));
  assert.equal(PALETTE.frame, hex('midnight.700'));
  assert.equal(PALETTE.muted, hex('mist.200'));
  assert.deepEqual(PALETTE.accents.airframe, { base: hex('ember.dark-base'), low: hex('ember.dark-low') });
  assert.deepEqual(PALETTE.accents.starboard, { base: hex('sea.dark-base'), low: hex('lagoon.dark-low') });
  assert.deepEqual(PALETTE.accents.gantry, { base: hex('signal.dark-base'), low: hex('signal.dark-low') });
  assert.deepEqual(PALETTE.accents.uijig, { base: hex('jig.dark-base'), low: hex('jig.dark-low') });
});

test('every walkthrough and news post has a cover whose pictures exist', () => {
  const all = pieces();
  assert.ok(all.length >= 11);
  for (const piece of all) assert.doesNotThrow(() => resolveCover(piece, publicDir), `${piece.collection}/${piece.slug}`);
});

test('a cover with a missing picture, unknown tool or no alt names the piece and the field', () => {
  const piece = { collection: 'walkthroughs', slug: 'x', title: 'X', kind: 'Walkthrough', site: 'uijig.com' };
  assert.throws(() => resolveCover({ ...piece }, publicDir), /walkthroughs\/x has no cover/);
  assert.throws(() => resolveCover({ ...piece, cover: { image: '/nope.webp', tools: ['gantry'], alt: 'a' } }, publicDir), /\/nope\.webp is not in public/);
  assert.throws(() => resolveCover({ ...piece, cover: { image: '/social-card.png', tools: ['figma'], alt: 'a' } }, publicDir), /unknown tool "figma"/);
  assert.throws(() => resolveCover({ ...piece, cover: { image: '/social-card.png', tools: ['gantry'] } }, publicDir), /needs cover\.alt/);
});

test('the card shows the title escaped; the header shows no title', () => {
  const piece = { collection: 'news', slug: 'x', title: 'Tokens <and> rulings', kind: 'News', site: 'uijig.com', cover: { image: '/social-card.png', tools: ['uijig'], alt: 'a' } };
  assert.match(artHtml(piece, 'card', publicDir), /Tokens &lt;and&gt; rulings/);
  assert.doesNotMatch(artHtml(piece, 'header', publicDir), /Tokens/);
  assert.deepEqual(artPaths('news', 'x'), { header: '/art/news/x/header.webp', thumb: '/art/news/x/thumb.webp', card: '/art/news/x/card.jpg' });
});

test('code blocks are captioned with their title, else their language', () => {
  assert.equal(fenceTitle('title="docs/flows/screens.yaml"'), 'docs/flows/screens.yaml');
  assert.equal(fenceTitle("other title='a b'"), 'a b');
  assert.equal(fenceTitle('subtitle="x"'), undefined);
  assert.deepEqual(caption('title="web/tokens.css"', 'css'), { text: 'web/tokens.css', kind: 'title' });
  assert.deepEqual(caption('', 'sh'), { text: 'Shell', kind: 'language' });
  assert.equal(caption('', 'plaintext'), undefined);
});
