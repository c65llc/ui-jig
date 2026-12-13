// Renders the uijig sites' social cards (1200 x 630 Open Graph images) from
// site-design's tokens and the suite marks, one per site, into
// site-design/marketing/social/<site>.png, and copies each into
// packages/site-kit/src/social/ for the sites to import. The layout is the
// social-card widget in site-design/screens.yaml: the mark, the name, the
// tagline and the address, on midnight, with the site's accent.
//
//   node scripts/social-cards.mjs        # regenerate
//   node scripts/social-cards.mjs --check  # fail if any card is stale
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';


const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root));
const prim = JSON.parse(read('site-design/design-system/tokens/primitive.tokens.json'));
const accents = JSON.parse(read('site-design/site-accents.json'));
const hex = (ref) => ref.split('.').reduce((o, k) => o[k], prim).$value.hex;
const font = read('public/assets/inter.woff2').toString('base64');

const sites = [
  { id: 'uijig', name: 'UI Jig', url: 'uijig.com', mark: 'ui-jig-mark', tagline: 'Design tokens, screens and rulings in your repository, checked in CI.' },
  { id: 'airframe', name: 'Airframe', url: 'airframe.uijig.com', mark: 'airframe-mark', tagline: 'Design tokens with structure, defined, checked and built from a typed source.' },
  { id: 'starboard', name: 'Starboard', url: 'starboard.uijig.com', mark: 'starboard-mark', tagline: 'One reference for every platform: screens and flows as plain text, checked in CI.' },
  { id: 'gantry', name: 'Gantry', url: 'gantry.uijig.com', mark: 'gantry-mark', tagline: 'Design rulings, defects and evidence in Git, enforced in CI.' },
];

function html(site) {
  const accent = hex(accents[site.id].dark[1]);
  const text = hex(accents[site.id].dark[3]);
  const mark = read(`packages/site-kit/src/marks/${site.mark}.svg`).toString('base64');
  return `<!doctype html><html><head><style>
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:${hex('midnight.900')};color:#fff;font-family:Inter,sans-serif;position:relative;overflow:hidden}
.rule{position:absolute;left:0;top:0;width:100%;height:10px;background:${accent}}
.grid{position:absolute;inset:0;background-image:linear-gradient(${hex('midnight.800')} 1px,transparent 1px),linear-gradient(90deg,${hex('midnight.800')} 1px,transparent 1px);background-size:48px 48px;opacity:.7}
.card{position:absolute;inset:0;padding:96px 96px 80px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:32px}
.brand img{width:132px;height:132px}
h1{font-size:104px;font-weight:760;letter-spacing:-.05em;line-height:1}
p{margin-top:56px;max-width:22ch;font-size:46px;line-height:1.22;font-weight:560;letter-spacing:-.02em;color:${hex('mist.200')}}
.url{margin-top:auto;font-size:30px;font-weight:650;color:${text};letter-spacing:.01em}
</style></head><body><div class="grid"></div><div class="rule"></div><div class="card">
<div class="brand"><img src="data:image/svg+xml;base64,${mark}" alt=""><h1>${site.name}</h1></div>
<p>${site.tagline}</p><div class="url">${site.url}</div></div></body></html>`;
}

// --check compares each card's source (its HTML, fonts and mark inlined)
// with the hash recorded when it was rendered, so it needs no browser and
// does not depend on how one rasterises.
const check = process.argv.includes('--check');
const lockPath = new URL('site-design/marketing/social/sources.json', root);
const lock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, 'utf8')) : {};
const sha = (s) => createHash('sha256').update(s).digest('hex');
if (check) {
  const stale = sites.filter((site) => lock[site.id] !== sha(html(site)));
  for (const site of stale) console.error(`stale social card: ${site.id} (run node scripts/social-cards.mjs)`);
  process.exit(stale.length ? 1 : 0);
}
const { chromium } = await import('playwright');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const kit = new URL('packages/site-kit/src/social/', root);
mkdirSync(kit, { recursive: true });
for (const site of sites) {
  const source = html(site);
  await page.setContent(source, { waitUntil: 'load' });
  const png = await page.screenshot({ type: 'png' });
  for (const target of [new URL(`site-design/marketing/social/${site.id}.png`, root), new URL(`${site.id}.png`, kit)]) {
    writeFileSync(target, png);
    console.log(`wrote ${target.pathname}`);
  }
  lock[site.id] = sha(source);
}
await browser.close();
writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
