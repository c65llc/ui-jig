// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// Content art on the tool sites' docs (Starlight pages): which pages carry
// art, the front matter that names it, and the page head that points link
// previews at it. The drawing itself is content-art.mjs, shared with
// uijig.com.
//
// A docs page opts in with `art:` (not `cover:`, which starlight-blog
// already uses for posts):
//
//   art:
//     image: /tutorials/colour-picker/picker.webp   # a file under public/
//     tools: [airframe]
//     alt: The colour picker open on leaf-600
//     kind: Tutorial                                # optional, else by section
//
// Its art goes to public/art/docs/<page id>/{header.webp,thumb.webp,card.jpg}.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { parse } from 'yaml';

import { artPaths } from './content-art.mjs';

/** The label shown on a piece's art when its front matter names none, by the page's first folder. */
export const DOCS_KINDS = { tutorials: 'Tutorial', guides: 'Guide', blog: 'Blog', 'getting-started': 'Getting started' };

const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/**
 * artSchema is the `art` front matter for a docs collection.
 * @param {typeof import('astro/zod').z} z Astro's zod
 * @returns a zod object schema
 * @example docsSchema({ extend: (c) => blogSchema(c).extend({ art: artSchema(z).optional() }) })
 */
export function artSchema(z) {
  return z.object({
    image: z.string().startsWith('/'),
    second: z.string().startsWith('/').optional(),
    tools: z.array(z.enum(['airframe', 'starboard', 'gantry', 'uijig'])).min(1),
    alt: z.string().min(1),
    kind: z.string().min(1).optional(),
  });
}

/**
 * docsPageId is the id Starlight gives a page file: its path under the
 * content folder, without the extension or a trailing /index, lower-cased.
 * @param {string} contentDir the docs content folder
 * @param {string} file a .md or .mdx file in it
 * @returns {string}
 */
export function docsPageId(contentDir, file) {
  return relative(contentDir, file)
    .split(sep)
    .join('/')
    .replace(/\.mdx?$/, '')
    .replace(/(^|\/)index$/, '')
    .toLowerCase();
}

/**
 * docsArtPieces reads every page under contentDir whose front matter has
 * `art`, as content-art pieces.
 * @param {{contentDir: string, site: string, kinds?: Record<string, string>}} options site is the host shown on the card
 * @returns {{collection: 'docs', slug: string, title: string, kind: string, site: string, cover: object}[]}
 * @throws {Error} naming the file when its front matter is not YAML or has art without a title
 */
export function docsArtPieces({ contentDir, site, kinds = DOCS_KINDS }) {
  const pieces = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.mdx?$/.test(name)) {
        const match = FRONT_MATTER.exec(readFileSync(path, 'utf8'));
        if (!match) continue;
        let data;
        try {
          data = parse(match[1]) ?? {};
        } catch (err) {
          throw new Error(`content art: ${relative(contentDir, path)} front matter is not valid YAML: ${err.message}`, { cause: err });
        }
        if (!data.art) continue;
        if (typeof data.title !== 'string') throw new Error(`content art: ${relative(contentDir, path)} has art but no title`);
        const slug = docsPageId(contentDir, path);
        pieces.push({ collection: 'docs', slug, title: data.title, kind: data.art.kind ?? kinds[slug.split('/')[0]] ?? 'Guide', site, cover: data.art });
      }
    }
  };
  if (existsSync(contentDir)) walk(contentDir);
  return pieces;
}

/**
 * docsArtPaths are the site paths of a docs page's header, thumbnail and card.
 * @param {string} id the page's id (entry.id)
 */
export function docsArtPaths(id) {
  return artPaths('docs', id);
}

/**
 * withArtHead points a Starlight route's og:image and twitter:image at the
 * page's own card when its front matter has art; other pages keep the site's
 * social card. Call it from the site's route middleware.
 * @param {{entry: {id: string, data: {art?: {alt: string}}}, head: {tag: string, attrs?: Record<string, string>}[]}} route Astro.locals.starlightRoute
 * @param {string} site the site's origin, e.g. https://starboard.uijig.com
 * @example
 * export const onRequest = defineRouteMiddleware((ctx) => withArtHead(ctx.locals.starlightRoute, site));
 */
export function withArtHead(route, site) {
  const art = route.entry?.data?.art;
  if (!art) return;
  const card = new URL(docsArtPaths(route.entry.id).card, site).href;
  const set = (key, attr, content) => {
    const tag = route.head.find((t) => t.tag === 'meta' && t.attrs?.[attr] === key);
    if (tag) tag.attrs.content = content;
    else route.head.push({ tag: 'meta', attrs: { [attr]: key, content } });
  };
  set('og:image', 'property', card);
  set('og:image:width', 'property', '1200');
  set('og:image:height', 'property', '630');
  set('og:image:alt', 'property', art.alt);
  set('twitter:image', 'name', card);
  set('twitter:card', 'name', 'summary_large_image');
}
