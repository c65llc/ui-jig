#!/usr/bin/env node
// Ninefold's capture command, run by `starboard capture` (see starboard.yaml).
// Starboard writes a plan of the screenshots it wants; this serves web/,
// opens each web shot's screen in Chromium at the planned size and writes
// the PNG. Each screen maps to a URL below: a ?view= and, for a screen that
// needs a game, a ?scenario= so the board always shows the same puzzle.
// A scenario also keeps the page from reading or writing a saved game.
//
// The iOS and Android shots come from each app's UI tests on a Mac or an
// emulator, not from here: run `starboard capture --platform web` to plan
// only the web shots. Needs Playwright (`npm i -D playwright`).
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize, resolve } from "node:path";

const routes = {
  "home.start": "?view=home&scenario=midgame",
  "home.stats": "?view=stats&scenario=fresh",
  "play.board": "?view=game&scenario=midgame",
  "play.pause": "?view=game&scenario=paused&sheet=pause",
  "play.solved": "?view=game&scenario=solved&sheet=solved",
  "settings.main": "?view=settings&scenario=fresh",
  "help.how-to": "?view=how-to&scenario=fresh",
};

const planPath = process.env.STARBOARD_CAPTURE_PLAN;
if (!planPath) {
  console.error("capture.mjs is run by `starboard capture`, which sets STARBOARD_CAPTURE_PLAN.");
  process.exit(2);
}
const plan = JSON.parse(readFileSync(planPath, "utf8"));
const projectRoot = resolve(dirname(planPath), ...plan.dir.split("/").map(() => ".."));
const web = join(projectRoot, "web");

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  let file = join(web, path || "index.html");
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!file.startsWith(web) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/index.html`;

const require = createRequire(join(process.cwd(), "noop.js"));
const { chromium } = require("playwright");
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let skipped = 0;
for (const shot of plan.shots) {
  if (shot.platform !== "web") {
    skipped++;
    continue;
  }
  const route = routes[shot.screen];
  if (!route) {
    console.error(`no route for ${shot.screen}: add it to routes in scripts/capture.mjs`);
    continue;
  }
  const page = await browser.newPage({
    viewport: { width: shot.width, height: shot.height },
    colorScheme: plan.appearance === "dark" ? "dark" : "light",
    reducedMotion: "reduce",
  });
  await page.goto(`${base}${route}&theme=${plan.appearance ?? "light"}`);
  await page.waitForSelector("html[data-ready]");
  await page.waitForTimeout(300);
  const out = join(projectRoot, shot.file);
  mkdirSync(dirname(out), { recursive: true });
  await page.screenshot({ path: out });
  console.error(`captured ${shot.screen} at ${shot.formFactor}`);
  await page.close();
}
await browser.close();
server.close();
if (skipped) console.error(`left ${skipped} native shots to the iOS and Android UI tests`);
