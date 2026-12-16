// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// Draws the header graphic and link card of every walkthrough and news post
// on uijig.com (ruling site-content-art) with the site kit's content art,
// from each entry's `cover` front matter, into public/art/.
//
//   node scripts/content-art.mjs          # draw what changed (needs Playwright's Chromium)
//   node scripts/content-art.mjs --check  # fail if any art is missing or stale (no browser)
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { renderContentArt } from '@uijig/site-kit/art';

import { readEntries } from './agent-markdown.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

/** The collections that carry art, and the label each one's art shows. */
export const COLLECTIONS = [
  { collection: 'walkthroughs', kind: 'Walkthrough' },
  { collection: 'news', kind: 'News' },
];

/** Every piece with art, as the kit's renderer takes them. */
export function pieces(contentDir = join(root, 'content')) {
  return COLLECTIONS.flatMap(({ collection, kind }) =>
    readEntries(join(contentDir, collection)).map(({ id, data }) => ({
      collection,
      slug: id,
      title: data.title,
      kind,
      site: 'uijig.com',
      cover: data.cover,
    })),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  try {
    const stale = await renderContentArt(pieces(), { publicDir: join(root, 'public'), check });
    for (const key of stale) console.error(`content art is missing or stale: ${key} (run node scripts/content-art.mjs)`);
    process.exit(stale.length ? 1 : 0);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
