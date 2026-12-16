// SPDX-License-Identifier: AGPL-3.0-only
// Copyright 2026 C65 LLC
//
// Content art: the header graphic and the link card every walkthrough,
// guide and post on the four uijig sites carries (ruling site-content-art,
// ui-jig site-design). One design for all four sites, drawn from the
// site-design palette and the suite marks:
//
//   header.webp  1600 x 600, no text. Shown above the article's title.
//   thumb.webp   960 x 480, no text: the thumbnail on listing pages.
//   card.jpg     1200 x 630, with the kind and title. The page's og:image /
//                twitter:image, so inbound links (other sites, feeds, chat
//                previews) show it.
//
// Each piece names its picture in front matter:
//
//   cover:
//     image: /walkthroughs/model-shop/starboard-gallery.webp   # a file under public/
//     second: /walkthroughs/model-shop/shop-home-phone.webp    # optional, drawn as a phone
//     tools: [airframe, starboard, gantry]                     # marks shown, first sets the accent
//     alt: Starboard's gallery of the shop's screens
//     kind: GUI walkthrough                                     # optional, else the collection's kind
//
// The art is rendered with a browser (node <site>/scripts/content-art.mjs)
// and committed. `--check` needs no browser: it compares each piece's source
// (its HTML with fonts, marks and pictures inlined) with the hash recorded
// in art/sources.json when it was rendered, so a changed title, picture or
// design fails the build until the art is redrawn.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadChromium } from '../browser.mjs';

const here = dirname(fileURLToPath(import.meta.url));

/**
 * The site-design primitives the art uses (ui-jig
 * site-design/design-system/tokens/primitive.tokens.json); ui-jig's
 * tests/content-art.test.mjs fails if they drift from the tokens.
 */
export const PALETTE = {
  ground: '#101e30', // midnight.900
  grid: '#17283c', // midnight.800
  frame: '#2c4258', // midnight.700
  text: '#ffffff', // white
  muted: '#c9d3dc', // mist.200
  accents: {
    airframe: { base: '#dd8554', low: '#3b2419' }, // ember.dark-base, ember.dark-low
    starboard: { base: '#68dbc6', low: '#0f3a3b' }, // sea.dark-base, lagoon.dark-low
    gantry: { base: '#a9cbff', low: '#1c3556' }, // signal.dark-base, signal.dark-low
    uijig: { base: '#f77b53', low: '#3d2219' }, // jig.dark-base, jig.dark-low
  },
};

export const SIZES = { header: { width: 1600, height: 600 }, thumb: { width: 960, height: 480 }, card: { width: 1200, height: 630 } };

const TOOL_ORDER = ['airframe', 'starboard', 'gantry'];
const MARKS = { airframe: 'airframe-mark', starboard: 'starboard-mark', gantry: 'gantry-mark', uijig: 'ui-jig-mark' };
const NAMES = { airframe: 'Airframe', starboard: 'Starboard', gantry: 'Gantry', uijig: 'UI Jig' };
const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml' };

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function dataUri(file) {
  const ext = file.split('.').pop().toLowerCase();
  const type = MIME[ext];
  if (!type) throw new Error(`content art: ${file} is not a picture (webp, png, jpg or svg)`);
  return `data:${type};base64,${readFileSync(file).toString('base64')}`;
}

const markUri = (id) => dataUri(join(here, '..', 'marks', `${MARKS[id]}.svg`));

/**
 * Validates one piece's cover and resolves its pictures against the site's
 * public/ directory. Throws a message naming the piece and the field to fix.
 */
export function resolveCover(piece, publicDir) {
  const where = `${piece.collection}/${piece.slug}`;
  const cover = piece.cover;
  if (!cover || typeof cover !== 'object') throw new Error(`content art: ${where} has no cover in its front matter (cover.image, cover.tools, cover.alt)`);
  const tools = cover.tools ?? [];
  if (!Array.isArray(tools) || tools.length === 0) throw new Error(`content art: ${where} cover.tools must list at least one of airframe, starboard, gantry, uijig`);
  for (const id of tools) if (!MARKS[id]) throw new Error(`content art: ${where} cover.tools has unknown tool "${id}"`);
  if (typeof cover.alt !== 'string' || !cover.alt.trim()) throw new Error(`content art: ${where} needs cover.alt, a sentence describing the picture`);
  const pictures = [cover.image, cover.second].filter(Boolean).map((src) => {
    if (typeof src !== 'string' || !src.startsWith('/')) throw new Error(`content art: ${where} cover picture "${src}" must be a site path starting with /`);
    const file = join(publicDir, src);
    if (!existsSync(file)) throw new Error(`content art: ${where} cover picture ${src} is not in public/`);
    return file;
  });
  if (cover.kind !== undefined && (typeof cover.kind !== 'string' || !cover.kind.trim())) throw new Error(`content art: ${where} cover.kind must be a short label such as "GUI walkthrough"`);
  if (pictures.length === 0) throw new Error(`content art: ${where} needs cover.image`);
  return { tools, pictures };
}

/** The HTML one variant of one piece is rendered from (also what --check hashes). */
export function artHtml(piece, variant, publicDir) {
  const { tools, pictures } = resolveCover(piece, publicDir);
  const { width, height } = SIZES[variant];
  const suite = tools.length > 1 || tools[0] === 'uijig';
  const lead = suite ? 'uijig' : tools[0];
  const accent = PALETTE.accents[lead];
  const font = readFileSync(join(here, 'inter.woff2')).toString('base64');
  // A suite piece's rule is the three tool accents in the suite's order.
  const ruleTools = suite ? TOOL_ORDER.filter((id) => tools.includes(id) || tools.includes('uijig')) : [lead];
  const rule = ruleTools.map((id) => `<span style="background:${PALETTE.accents[id].base}"></span>`).join('');
  // The suite mark is drawn for light grounds, so a suite piece shows the three tool marks instead.
  const markTools = tools.includes('uijig') ? TOOL_ORDER : tools;
  const marks = markTools.map((id) => `<img class="mark" src="${markUri(id)}" alt="">`).join('');
  const names = tools.includes('uijig') ? NAMES.uijig : tools.map((id) => NAMES[id]).join(' · ');
  const [main, second] = pictures;
  const kind = piece.cover.kind ?? piece.kind;
  const isCard = variant === 'card';
  const text = isCard
    ? `<div class="copy"><div class="marks">${marks}</div><p class="kind">${escapeHtml(kind)}</p><h1>${escapeHtml(piece.title)}</h1><p class="site">${escapeHtml(piece.site)}</p></div>`
    : `<div class="badge"><div class="marks">${marks}</div><p class="kind">${escapeHtml(kind)}<span>${escapeHtml(names)}</span></p></div>`;
  const stage = {
    card: { left: 560, top: 96, w: 760, phoneW: 200, phoneLeft: 470, phoneTop: 230 },
    header: { left: 610, top: 70, w: 1040, phoneW: 230, phoneLeft: 520, phoneTop: 170 },
    thumb: { left: 300, top: 58, w: 720, phoneW: 170, phoneLeft: 230, phoneTop: 150 },
  }[variant];
  const isThumb = variant === 'thumb';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:${width}px;height:${height}px;background:${PALETTE.ground};color:${PALETTE.text};font-family:Inter,sans-serif;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(${PALETTE.grid} 1px,transparent 1px),linear-gradient(90deg,${PALETTE.grid} 1px,transparent 1px);background-size:48px 48px;opacity:.75}
.glow{position:absolute;width:${Math.round(width * 0.9)}px;height:${Math.round(width * 0.9)}px;left:${Math.round(width * 0.35)}px;top:${Math.round(height * 0.05)}px;border-radius:50%;background:radial-gradient(closest-side,${accent.low} 0%,${accent.low}00 100%);opacity:.95}
.rule{position:absolute;left:0;top:0;width:100%;height:10px;display:flex;z-index:3}
.rule span{flex:1}
.stage{position:absolute;inset:0;perspective:2200px}
.window{position:absolute;left:${stage.left}px;top:${stage.top}px;width:${stage.w}px;border:1px solid ${PALETTE.frame};border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 30px 70px #030a14d9,0 0 0 6px #ffffff0a;transform:rotateY(-13deg) rotateX(5deg) rotateZ(-1deg);transform-origin:left center}
.window img{display:block;width:100%;height:auto}
.phone{position:absolute;left:${stage.phoneLeft}px;top:${stage.phoneTop}px;width:${stage.phoneW}px;border-radius:28px;padding:7px;background:#05080d;box-shadow:0 26px 60px #030a14e6;transform:rotateZ(-2deg)}
.phone img{display:block;width:100%;height:auto;border-radius:22px}
.marks{display:flex;gap:12px}
.mark{width:56px;height:56px}
.kind{font-size:18px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${accent.base}}
.copy{position:absolute;left:64px;top:84px;bottom:56px;width:${second ? 440 : 470}px;display:flex;flex-direction:column;z-index:2}
.copy .kind{margin-top:34px}
h1{margin-top:16px;font-size:${piece.title.length > 44 ? 46 : 54}px;line-height:1.06;font-weight:760;letter-spacing:-.04em;text-wrap:balance}
.site{margin-top:auto;font-size:22px;font-weight:650;color:${PALETTE.muted}}
.badge{position:absolute;left:64px;bottom:64px;display:flex;flex-direction:column;gap:20px;z-index:2}
.badge .mark{width:${isThumb ? 52 : 72}px;height:${isThumb ? 52 : 72}px}
${isThumb ? '.badge{left:40px;bottom:40px;gap:0}.badge .kind{display:none}' : ''}
.badge .kind{font-size:20px}
.badge .kind span{display:block;margin-top:8px;font-size:22px;letter-spacing:0;text-transform:none;font-weight:620;color:${PALETTE.muted}}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,${PALETTE.ground} 0%,${PALETTE.ground}f2 ${isCard ? 38 : isThumb ? 18 : 30}%,${PALETTE.ground}00 ${isCard ? 52 : isThumb ? 34 : 44}%);z-index:1;pointer-events:none}
</style></head><body><div class="grid"></div><div class="glow"></div>
<div class="stage"><div class="window"><img src="${dataUri(main)}" alt=""></div>${second ? `<div class="phone"><img src="${dataUri(second)}" alt=""></div>` : ''}</div>
<div class="shade"></div><div class="rule">${rule}</div>${text}</body></html>`;
}

const sha = (s) => createHash('sha256').update(s).digest('hex');
const outputs = (piece) => ({
  header: `art/${piece.collection}/${piece.slug}/header.webp`,
  thumb: `art/${piece.collection}/${piece.slug}/thumb.webp`,
  card: `art/${piece.collection}/${piece.slug}/card.jpg`,
});

/** The site paths of a piece's header, thumbnail and card, for pages to link. */
export function artPaths(collection, slug) {
  const o = outputs({ collection, slug });
  return { header: `/${o.header}`, thumb: `/${o.thumb}`, card: `/${o.card}` };
}

/**
 * Renders (or, with check, verifies) every piece's art into publicDir/art/.
 * pieces: [{collection, slug, title, kind, site, cover}]. Returns the list
 * of stale or missing pieces when checking; throws on an invalid cover.
 */
export async function renderContentArt(pieces, { publicDir, check = false, chromiumPath = process.env.CHROMIUM_PATH, log = console.log } = {}) {
  const lockPath = join(publicDir, 'art', 'sources.json');
  const lock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, 'utf8')) : {};
  const jobs = pieces.flatMap((piece) =>
    Object.keys(SIZES).map((variant) => ({ piece, variant, key: `${piece.collection}/${piece.slug}/${variant}`, out: join(publicDir, outputs(piece)[variant]) })),
  );
  const withSource = jobs.map((job) => ({ ...job, hash: sha(artHtml(job.piece, job.variant, publicDir)) }));
  if (check) {
    const stale = withSource.filter((job) => lock[job.key] !== job.hash || !existsSync(job.out));
    const expected = new Set(withSource.map((job) => job.key));
    const orphans = Object.keys(lock).filter((key) => !expected.has(key));
    return [...stale.map((job) => job.key), ...orphans.map((key) => `${key} (no longer a piece; remove it from art/sources.json)`)];
  }
  const chromium = await loadChromium();
  const browser = await chromium.launch(chromiumPath ? { executablePath: chromiumPath } : {});
  const next = {};
  try {
    for (const job of withSource) {
      next[job.key] = job.hash;
      if (lock[job.key] === job.hash && existsSync(job.out)) continue;
      const page = await browser.newPage({ viewport: SIZES[job.variant], deviceScaleFactor: 1 });
      await page.setContent(artHtml(job.piece, job.variant, publicDir), { waitUntil: 'load' });
      const png = await page.screenshot({ type: 'png' });
      await page.close();
      mkdirSync(dirname(job.out), { recursive: true });
      // The header is shown on the site (WebP); the card is read by link
      // previews, which all take JPEG and not all take WebP.
      const sharp = (await import('sharp')).default;
      const image = sharp(png);
      writeFileSync(job.out, await (job.out.endsWith('.webp') ? image.webp({ quality: 84 }) : image.jpeg({ quality: 86, mozjpeg: true })).toBuffer());
      log(`content art: wrote ${job.out}`);
    }
  } finally {
    await browser.close();
  }
  mkdirSync(dirname(lockPath), { recursive: true });
  writeFileSync(lockPath, `${JSON.stringify(next, null, 2)}\n`);
  return [];
}
