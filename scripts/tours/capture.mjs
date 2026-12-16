#!/usr/bin/env node
// Replays the walkthrough tours and writes their screenshots.
//
// A tour is content/walkthroughs/<article>/tour.yaml: the example project it
// opens and the shots the article shows. Each shot opens one of the three
// tools' web apps (or the example's own runnable web app), opens the project
// in it, follows the steps and saves public/walkthroughs/<asset-folder>/<id>.webp.
// So when a tool's UI or an example changes, running this again brings every
// article's pictures up to date. See scripts/tours/README.md.
//
//   node scripts/tours/capture.mjs                    every tour
//   node scripts/tours/capture.mjs --tour calendar    one tour
//   node scripts/tours/capture.mjs --tour calendar --shot month-light
//   node scripts/tours/capture.mjs --list             print the shots, capture nothing
//
// The tools' apps are their built web/app/dist folders, named by
// STARBOARD_APP, GANTRY_APP and AIRFRAME_APP, or found in .tours/apps/<tool>
// (scripts/tours/build-apps.sh builds them there).

import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";
import sharp from "sharp";
import { parse } from "yaml";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const TOOLS = ["starboard", "gantry", "airframe"];
const HOOKS = { starboard: "__starboardE2E", gantry: "__gantryE2E", airframe: "__airframeE2E" };
const STEP_KINDS = ["click", "dblclick", "fill", "press", "hover", "select", "check", "eval", "wait", "goto", "scroll"];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
};
const BINARY = new Set([".png", ".webp", ".jpg", ".jpeg", ".gif", ".ico", ".woff", ".woff2", ".wasm", ".zip", ".gz", ".pdf"]);

function parseArgs(argv) {
  const args = { tour: null, shot: null, fixture: null, list: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--tour") args.tour = argv[++i];
    else if (a === "--shot") args.shot = argv[++i];
    else if (a === "--fixture") args.fixture = argv[++i];
    else if (a === "--list") args.list = true;
    else throw new Error(`Unknown argument ${a}. Use --tour <article>, --shot <id>, --fixture <path> or --list.`);
  }
  if (args.fixture !== null && (!args.fixture || !args.tour || !args.shot || !existsSync(args.fixture) || !statSync(args.fixture).isDirectory())) {
    throw new Error("Use --fixture <existing directory> with --tour and --shot to capture one staged screenshot.");
  }
  return args;
}

/** loadTours reads every content/walkthroughs/<article>/tour.yaml and checks it. */
export function loadTours(only) {
  const base = join(ROOT, "content/walkthroughs");
  const tours = [];
  for (const article of readdirSync(base).sort()) {
    const file = join(base, article, "tour.yaml");
    if (!existsSync(file) || (only && article !== only)) continue;
    tours.push(checkTour(article, parse(readFileSync(file, "utf8")), file));
  }
  if (only && tours.length === 0) throw new Error(`No tour content/walkthroughs/${only}/tour.yaml. Check the article's folder name.`);
  return tours;
}

function checkTour(article, tour, file) {
  const where = relative(ROOT, file);
  const fail = (msg) => {
    throw new Error(`${where}: ${msg}`);
  };
  if (!tour || typeof tour !== "object") fail("is empty; it needs project and shots.");
  if (typeof tour.project !== "string" || !existsSync(join(ROOT, tour.project))) fail(`project ${tour.project} is not a folder of this repository.`);
  const assetFolder = tour.assetFolder ?? article;
  if (typeof assetFolder !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(assetFolder)) {
    fail("assetFolder must be one directory name containing lowercase letters, digits and hyphens.");
  }
  if (!Array.isArray(tour.shots) || tour.shots.length === 0) fail("has no shots.");
  const ids = new Set();
  for (const shot of tour.shots) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(shot.id ?? "")) fail(`shot id ${shot.id} must be lowercase letters, digits and hyphens.`);
    if (ids.has(shot.id)) fail(`shot id ${shot.id} is used twice.`);
    ids.add(shot.id);
    if (![...TOOLS, "example"].includes(shot.app)) fail(`shot ${shot.id}: app must be starboard, gantry, airframe or example.`);
    if (shot.scheme && !["light", "dark"].includes(shot.scheme)) fail(`shot ${shot.id}: scheme must be light or dark.`);
    // A step list may nest lists (YAML anchors), so one shot can replay the steps of the shots before it.
    for (const step of (shot.steps ?? []).flat(Infinity)) {
      const kinds = Object.keys(step);
      if (kinds.length !== 1 || !STEP_KINDS.includes(kinds[0])) fail(`shot ${shot.id}: a step is one of ${STEP_KINDS.join(", ")}; got ${JSON.stringify(step)}.`);
    }
  }
  return { ...tour, article, assetFolder, viewport: tour.viewport ?? { width: 1600, height: 1000 } };
}

/** projectFiles reads a project folder as the apps' memory hosts take it: text files, and binary ones as blobs. */
export function projectFiles(dir) {
  const files = {};
  const blobs = {};
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      if (name === ".git" || name === "node_modules" || name === ".DS_Store") continue;
      const path = join(d, name);
      const rel = relative(dir, path).split(sep).join("/");
      if (statSync(path).isDirectory()) walk(path);
      else if (BINARY.has(extname(name).toLowerCase())) blobs[rel] = [...readFileSync(path)];
      else files[rel] = readFileSync(path, "utf8");
    }
  };
  walk(dir);
  return { files, blobs };
}

function appDir(tool) {
  const fromEnv = process.env[`${tool.toUpperCase()}_APP`];
  const dir = fromEnv ? resolve(fromEnv) : join(ROOT, ".tours/apps", tool);
  if (!existsSync(join(dir, "index.html"))) {
    throw new Error(`No built ${tool} app at ${dir}. Set ${tool.toUpperCase()}_APP to its web/app/dist folder, or run sh scripts/tours/build-apps.sh.`);
  }
  return dir;
}

/** serve answers /app/* from one tool's dist (the apps are built for /app/) and /example/* from examples/. */
function serve(mounts) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    let path = decodeURIComponent(url.pathname);
    const mount = mounts.find((m) => path.startsWith(m.prefix));
    if (!mount) return res.writeHead(404).end();
    let file = join(mount.dir, path.slice(mount.prefix.length));
    if (!file.startsWith(mount.dir)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    // The tools' apps are single-page apps: any unknown path under /app/ is the shell.
    if (!existsSync(file) && mount.spa) file = join(mount.dir, "index.html");
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

async function runStep(page, step) {
  const [kind, arg] = Object.entries(step)[0];
  const opts = { timeout: 15_000 };
  switch (kind) {
    case "click":
      return page.locator(arg).first().click(opts);
    case "dblclick":
      return page.locator(arg).first().dblclick(opts);
    case "hover":
      return page.locator(arg).first().hover(opts);
    case "fill":
      return page.locator(arg.selector).first().fill(String(arg.value), opts);
    case "select":
      return page.locator(arg.selector).first().selectOption(String(arg.value), opts);
    case "check":
      return page.locator(arg).first().check(opts);
    case "press":
      return page.keyboard.press(arg);
    case "scroll":
      return page.locator(arg).first().scrollIntoViewIfNeeded(opts);
    case "eval":
      return page.evaluate(arg);
    case "goto":
      return page.evaluate((hash) => {
        location.hash = hash;
      }, arg);
    case "wait":
      return typeof arg === "number" ? page.waitForTimeout(arg) : page.locator(arg).first().waitFor({ state: "visible", timeout: 20_000 });
  }
}

/** settle waits for the app to stop drawing: fonts, pending wireframes, and two quiet frames. */
async function settle(page) {
  await page.evaluate(() => document.fonts?.ready);
  await page
    .waitForFunction(() => !/Drawing the wireframe|Loading|Opening/.test(document.body?.innerText ?? ""), null, { timeout: 15_000 })
    .catch(() => {});
  await page.waitForTimeout(400);
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
}

/** maskVersions shows every vX.Y.Z on the page as "vX.Y.Z", so a release alone changes no picture. */
function maskVersions(page) {
  return page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (/v\d+\.\d+\.\d+/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/v\d+\.\d+\.\d+(-[\w.]+)?/g, "vX.Y.Z");
    }
  });
}

async function shoot(browser, base, tour, shot, project) {
  const viewport = shot.viewport ?? tour.viewport;
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: shot.scale ?? tour.scale ?? 1,
    colorScheme: shot.scheme ?? "light",
    reducedMotion: "reduce",
    serviceWorkers: "block",
    locale: "en-US",
    timezoneId: tour.timezone ?? "America/Chicago",
  });
  // A fixed clock, so "today" in a calendar or a due date never changes a picture.
  if (tour.now) await context.clock.setFixedTime(new Date(tour.now));
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    if (shot.app === "example") {
      const demo = tour.project.split("/").pop();
      await page.goto(`${base}/example/${demo}/${shot.route ?? ""}`);
    } else {
      const hook = HOOKS[shot.app];
      await page.goto(`${base}/app/`);
      await page.waitForFunction((h) => globalThis[h] !== undefined, hook, { timeout: 30_000 });
      const name = tour.project.split("/").pop();
      await page.evaluate(
        async ({ h, files, blobs, name, tool }) => {
          const api = globalThis[h];
          if (tool === "gantry") await api.open(files, name, blobs);
          else if (tool === "starboard") {
            // Starboard takes text only and only checks that a comp exists:
            // an empty file stands in for each blob (as ?demo= does).
            const withComps = { ...files };
            for (const p of Object.keys(blobs)) withComps[p] ??= "";
            await api.open(withComps, name);
          } else await api.open(files, name);
        },
        { h: hook, files: project.files, blobs: project.blobs, name, tool: shot.app },
      );
      if (shot.route) {
        await page.evaluate((hash) => {
          location.hash = hash;
        }, shot.route);
      }
    }
    await settle(page);
    // A step list may nest lists (YAML anchors), so one shot can replay the steps of the shots before it.
    for (const step of (shot.steps ?? []).flat(Infinity)) {
      await runStep(page, step);
      await page.waitForTimeout(150);
    }
    await settle(page);
    await maskVersions(page);
    const png = shot.clip
      ? await page.locator(shot.clip).first().screenshot({ animations: "disabled" })
      : await page.screenshot({ fullPage: Boolean(shot.fullPage), animations: "disabled" });
    const out = join(ROOT, "public/walkthroughs", tour.assetFolder, `${shot.id}.webp`);
    mkdirSync(dirname(out), { recursive: true });
    const webp = await sharp(png).webp({ quality: 88, effort: 6 }).toBuffer();
    const meta = await sharp(png).metadata();
    const before = existsSync(out) ? readFileSync(out) : null;
    if (!before || !before.equals(webp)) writeFileSync(out, webp);
    return { out: relative(ROOT, out), width: meta.width, height: meta.height, changed: !before || !before.equals(webp), errors };
  } finally {
    await context.close();
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const tours = loadTours(args.tour);
  if (args.list) {
    for (const t of tours) for (const s of t.shots) console.log(`${t.article}/${s.id}\t${s.app}\t${s.route ?? ""}${s.staged ? "\tRequires --fixture" : ""}`);
    return;
  }
  for (const tour of tours) {
    tour.shots = tour.shots.filter((shot) => !args.shot || args.shot === shot.id);
    if (args.shot && !args.fixture && tour.shots.some((shot) => shot.staged)) {
      throw new Error(`${tour.article}/${args.shot} requires --fixture pointing to the project with the walkthrough's changes.`);
    }
    if (args.fixture && !tour.shots.some((shot) => shot.staged)) {
      throw new Error("Use --fixture only with a staged screenshot. Use --list to see which shots need a fixture.");
    }
    tour.shots = tour.shots.filter((shot) => args.fixture || !shot.staged);
  }
  const needed = new Set(tours.flatMap((tour) => tour.shots.map((shot) => shot.app)));
  if (needed.size === 0) throw new Error("No matching screenshots. Use --list to see available tours and shots.");
  // The apps are built for /app/, so each tool gets a server (an origin) of its
  // own whose /app/ is its dist: their storage and base paths stay apart.
  const servers = {};
  for (const tool of TOOLS.filter((t) => needed.has(t))) servers[tool] = await serve([{ prefix: "/app/", dir: appDir(tool), spa: true }]);
  // Each example's runnable app is its web/ folder, served at /example/<demo>/.
  const exampleMounts = readdirSync(join(ROOT, "examples"))
    .filter((name) => existsSync(join(ROOT, "examples", name, "web")))
    .map((name) => ({ prefix: `/example/${name}/`, dir: join(ROOT, "examples", name, "web"), spa: false }));
  const exampleServer = await serve(exampleMounts);
  const origin = (s) => `http://127.0.0.1:${s.address().port}`;

  const launch = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};
  const browser = await chromium.launch(launch);
  let failures = 0;
  try {
    for (const tour of tours) {
      const project = projectFiles(args.fixture ?? join(ROOT, tour.project));
      for (const shot of tour.shots) {
        const base = shot.app === "example" ? origin(exampleServer) : origin(servers[shot.app]);
        try {
          const result = await shoot(browser, base, tour, shot, project);
          console.log(`${result.changed ? "wrote " : "same  "} ${result.out} (${result.width}×${result.height})${result.errors.length ? `  page errors: ${result.errors.join(" | ")}` : ""}`);
        } catch (err) {
          failures++;
          console.error(`FAILED ${tour.article}/${shot.id}: ${err.message.split("\n")[0]}`);
        }
      }
    }
  } finally {
    await browser.close();
    for (const s of [...Object.values(servers), exampleServer]) s.close();
  }
  if (failures) {
    console.error(`${failures} shot(s) failed. Fix the tour's steps or the app, then run again with --tour and --shot.`);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
