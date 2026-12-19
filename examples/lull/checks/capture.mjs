// capture.command for Lull: screenshots each shot in the plan that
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

// Where each screen is, in the state it opens in: a seed for the demo
// state and a hash route. ?freeze=1 keeps the breathing and saving timers
// still, so the picture shows the state the screen opens in.
const routes = {
  'welcome.intro': ['new', '#/welcome?step=breathe'],
  'today.home': ['welcomed', '#/'],
  'session.menu': ['practised', '#/?dialog=menu&pattern=box'],
  'session.setup': ['practised', '#/?sheet=setup&pattern=box'],
  'session.breathe': ['practised', '#/breathe?pattern=box&minutes=3&state=inhale'],
  'session.done': ['practised', '#/done?pattern=box&minutes=3&breaths=22'],
  'history.list': ['practised', '#/history'],
  'settings.main': ['practised', '#/settings'],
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
    await page.goto(`${base}?seed=${route[0]}&theme=${theme}&freeze=1${route[1]}`);
    await page.locator('#page > div').first().waitFor();
    await page.waitForTimeout(500);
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
