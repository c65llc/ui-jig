import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { z } from 'astro/zod';

import { artSchema, docsArtPaths, docsArtPieces, docsPageId, withArtHead } from './docs-art.mjs';

test('pages with art become pieces, kinds by section unless named', () => {
  const dir = mkdtempSync(join(tmpdir(), 'docs-art-'));
  try {
    mkdirSync(join(dir, 'tutorials/colour-picker'), { recursive: true });
    mkdirSync(join(dir, 'guides'), { recursive: true });
    writeFileSync(join(dir, 'tutorials/colour-picker/index.md'), '---\ntitle: Edit a colour\nart:\n  image: /t/p.webp\n  tools: [airframe]\n  alt: The picker\n---\nBody\n');
    writeFileSync(join(dir, 'guides/app.mdx'), '---\ntitle: The app\nart: {image: /g.webp, tools: [airframe], alt: App, kind: GUI guide}\n---\n');
    writeFileSync(join(dir, 'guides/plain.md'), '---\ntitle: No art\n---\n');
    const pieces = docsArtPieces({ contentDir: dir, site: 'airframe.uijig.com' });
    assert.deepEqual(
      pieces.map((p) => [p.slug, p.kind, p.title]),
      [
        ['guides/app', 'GUI guide', 'The app'],
        ['tutorials/colour-picker', 'Tutorial', 'Edit a colour'],
      ],
    );
    assert.equal(pieces[0].collection, 'docs');
    writeFileSync(join(dir, 'guides/bad.md'), '---\nart: {image: /g.webp, tools: [airframe], alt: A}\n---\n');
    assert.throws(() => docsArtPieces({ contentDir: dir, site: 'x' }), /guides\/bad.md has art but no title/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('page ids follow the docs collection', () => {
  assert.equal(docsPageId('/c', '/c/tutorials/index.md'), 'tutorials');
  assert.equal(docsPageId('/c', '/c/Guides/App.mdx'), 'guides/app');
  assert.deepEqual(docsArtPaths('guides/app'), {
    header: '/art/docs/guides/app/header.webp',
    thumb: '/art/docs/guides/app/thumb.webp',
    card: '/art/docs/guides/app/card.jpg',
  });
});

test('the page card replaces the site social card only on pages with art', () => {
  const head = () => [
    { tag: 'meta', attrs: { property: 'og:image', content: 'https://x.test/social-card.png' } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://x.test/social-card.png' } },
  ];
  const plain = { entry: { id: 'guides/plain', data: {} }, head: head() };
  withArtHead(plain, 'https://x.test');
  assert.deepEqual(plain.head, head());

  const route = { entry: { id: 'guides/app', data: { art: { alt: 'The app' } } }, head: head() };
  withArtHead(route, 'https://x.test');
  const meta = Object.fromEntries(route.head.map((t) => [t.attrs.property ?? t.attrs.name, t.attrs.content]));
  assert.equal(meta['og:image'], 'https://x.test/art/docs/guides/app/card.jpg');
  assert.equal(meta['twitter:image'], 'https://x.test/art/docs/guides/app/card.jpg');
  assert.equal(meta['og:image:alt'], 'The app');
  assert.equal(route.head.filter((t) => t.attrs.property === 'og:image').length, 1);
});

test('the art schema takes the same fields as uijig.com covers', () => {
  const schema = artSchema(z);
  assert.ok(schema.safeParse({ image: '/a.webp', tools: ['gantry'], alt: 'A' }).success);
  assert.ok(!schema.safeParse({ image: 'a.webp', tools: ['gantry'], alt: 'A' }).success);
  assert.ok(!schema.safeParse({ image: '/a.webp', tools: [], alt: 'A' }).success);
  assert.ok(!schema.safeParse({ image: '/a.webp', tools: ['figma'], alt: 'A' }).success);
});
