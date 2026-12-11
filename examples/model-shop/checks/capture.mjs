// capture.command for the shop: screenshots each shot in the plan that
// `starboard capture` writes, from the static app in web/, so the frames can
// be recorded as Gantry evidence (`starboard capture --pass 001`).
// Needs Playwright, installed beside the example (`npm i playwright` here)
// or globally (`npm i -g playwright`).
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const web = join(root, 'web');
// Playwright from the example's own node_modules, else from npm's global
// folder, which require does not search by itself.
const playwright = () => {
  try {
    return createRequire(join(root, 'package.json'))('playwright');
  } catch {
    const global = execSync('npm root -g', { encoding: 'utf8' }).trim();
    return createRequire(join(global, 'noop.js'))('playwright');
  }
};
const { chromium } = playwright();

const planFile = process.env.STARBOARD_CAPTURE_PLAN;
if (!planFile) throw new Error('run me through starboard capture: STARBOARD_CAPTURE_PLAN is not set');
const plan = JSON.parse(readFileSync(planFile, 'utf8'));

// Where each screen is: a seed for the demo state and a hash route; sheets
// and dialogs open over a page from the route's query.
const routes = {
  'store.home': ['', '#/'],
  'catalog.browse': ['', '#/browse?category=terrain'],
  'catalog.filters': ['', '#/browse?scale=32+mm&sheet=filters'],
  'model.detail': ['', '#/model/drowned-knight'],
  'model.viewer': ['', '#/model/drowned-knight?sheet=viewer&mode=supports'],
  'model.licence': ['', '#/model/drowned-knight?dialog=licence'],
  'creator.profile': ['', '#/creator/saltmarsh'],
  'bundle.builder': ['bundle', '#/bundle'],
  'cart.bag': ['bag', '#/?sheet=bag'],
  'checkout.pay': ['bag', '#/checkout'],
  'checkout.done': ['owned', '#/done'],
  'account.library': ['owned', '#/library'],
  'account.download': ['owned', '#/library?dialog=download&id=drowned-knight'],
  'auth.sign-in': ['', '#/?dialog=signin'],
};

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer((req, res) => {
  const path = join(web, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!path.startsWith(web) || !existsSync(path)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }).end(readFileSync(path));
}).listen(0);
const base = `http://localhost:${server.address().port}/index.html`;

const browser = await chromium.launch();
let failed = 0;
try {
  for (const shot of plan.shots) {
    const route = routes[shot.screen];
    if (!route) { console.error(`no route for ${shot.screen}`); failed++; continue; }
    const theme = plan.appearance === 'dark' ? 'dark' : 'light';
    const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } });
    await page.goto(`${base}?seed=empty${route[0] ? `,${route[0]}` : ''}&theme=${theme}${route[1]}`);
    await page.locator('#page main, #page .page').first().waitFor();
    mkdirSync(dirname(join(root, shot.file)), { recursive: true });
    await page.screenshot({ path: join(root, shot.file) });
    await page.close();
    console.log(`captured ${shot.file}`);
  }
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
