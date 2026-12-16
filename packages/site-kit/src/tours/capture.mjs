// Replays screenshot tours and writes their pictures, for any uijig site.
//
// A tour is <toursDir>/<article>/tour.yaml: the project it opens and the shots
// the article shows. Each shot opens one of the three tools' web apps (or the
// project's own runnable web/ app), opens the project in it, follows the steps
// and saves <outDir>/<asset-folder>/<id>.webp. When a tool's UI or a project
// changes, running the tours again brings every article's pictures up to date.
//
// The project is a folder of the site's repository (`project: examples/checkout`)
// or a folder of another public GitHub repository pinned at one commit, so a
// tool site can photograph a uijig.com example without copying it:
//
//   project: {repo: c65llc/ui-jig, commit: <40-hex SHA>, path: examples/greenhouse}
//
// Pinned projects are downloaded from codeload.github.com once into cacheDir.
//
// The tools' apps are built web/app/dist folders, named by STARBOARD_APP,
// GANTRY_APP and AIRFRAME_APP, by the `apps` option, or found in appsDir/<tool>.

import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";

import { parse } from "yaml";

import { loadChromium } from "../browser.mjs";

export const TOOLS = ["starboard", "gantry", "airframe"];
const HOOKS = { starboard: "__starboardE2E", gantry: "__gantryE2E", airframe: "__airframeE2E" };
export const STEP_KINDS = ["click", "dblclick", "fill", "press", "hover", "select", "check", "eval", "wait", "goto", "scroll"];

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
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const COMMIT = /^[0-9a-f]{40}$/;
const SAFE_PATH = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9_./-]+$/;

/**
 * parseToursArgs reads the command line every site's tour script takes.
 * @param {string[]} argv arguments after the script name
 * @returns {{tour: string|null, shot: string|null, fixture: string|null, list: boolean}}
 * @throws {Error} on an unknown argument or a --fixture without --tour and --shot
 */
export function parseToursArgs(argv) {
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

/**
 * loadTours reads every <toursDir>/<article>/tour.yaml and checks it.
 * @param {{root: string, toursDir: string, only?: string|null}} options root is the repository, toursDir relative to it
 * @returns {object[]} checked tours, each with article, assetFolder and viewport filled in
 * @throws {Error} naming the file and the field when a tour is malformed
 */
export function loadTours({ root, toursDir, only = null }) {
  const base = join(root, toursDir);
  const tours = [];
  for (const article of readdirSync(base).sort()) {
    const file = join(base, article, "tour.yaml");
    if (!existsSync(file) || (only && article !== only)) continue;
    tours.push(checkTour(root, article, parse(readFileSync(file, "utf8")), file));
  }
  if (only && tours.length === 0) throw new Error(`No tour ${toursDir}/${only}/tour.yaml. Check the article's folder name.`);
  return tours;
}

function checkTour(root, article, tour, file) {
  const where = relative(root, file);
  const fail = (msg) => {
    throw new Error(`${where}: ${msg}`);
  };
  if (!tour || typeof tour !== "object") fail("is empty; it needs project and shots.");
  if (typeof tour.project === "string") {
    if (!existsSync(join(root, tour.project))) fail(`project ${tour.project} is not a folder of this repository.`);
  } else if (tour.project && typeof tour.project === "object") {
    const { repo, commit, path } = tour.project;
    if (!REPO.test(repo ?? "")) fail("project.repo must be owner/name.");
    if (!COMMIT.test(commit ?? "")) fail("project.commit must be a full 40-character commit SHA.");
    if (!SAFE_PATH.test(path ?? "")) fail("project.path must be a relative folder inside that repository.");
  } else fail("project must be a folder of this repository or {repo, commit, path}.");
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

/**
 * projectName is the name the apps show for a tour's project: its last folder.
 * @param {string|{path: string}} project
 * @returns {string}
 */
export function projectName(project) {
  return (typeof project === "string" ? project : project.path).replace(/\/+$/, "").split("/").pop();
}

/**
 * resolveProject returns the folder a tour's project is in, downloading a pinned
 * GitHub project into cacheDir the first time.
 * @param {string|{repo: string, commit: string, path: string}} project
 * @param {{root: string, cacheDir: string, download?: (url: string, dest: string) => void}} options
 * @returns {string} absolute folder
 * @throws {Error} when the download fails or the path is not in the archive
 */
export function resolveProject(project, { root, cacheDir, download = downloadTarball }) {
  if (typeof project === "string") return join(root, project);
  const checkout = join(cacheDir, project.repo.replace("/", "__"), project.commit);
  if (!existsSync(join(checkout, ".complete"))) {
    rmSync(checkout, { recursive: true, force: true });
    const partial = `${checkout}.partial`;
    rmSync(partial, { recursive: true, force: true });
    mkdirSync(partial, { recursive: true });
    download(`https://codeload.github.com/${project.repo}/tar.gz/${project.commit}`, partial);
    writeFileSync(join(partial, ".complete"), project.commit);
    renameSync(partial, checkout);
  }
  const dir = join(checkout, project.path);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    throw new Error(`${project.repo} at ${project.commit.slice(0, 12)} has no folder ${project.path}. Check the tour's project.path.`);
  }
  return dir;
}

function downloadTarball(url, dest) {
  // curl and tar honour the proxy and CA settings CI and agent containers give them.
  try {
    const archive = execFileSync("curl", ["-fsSL", "--retry", "3", url], { maxBuffer: 512 * 1024 * 1024 });
    execFileSync("tar", ["-xzf", "-", "--strip-components=1", "-C", dest], { input: archive });
  } catch (err) {
    throw new Error(`Could not download ${url}: ${err.message.split("\n")[0]}. Check the network, the repository and the commit.`, { cause: err });
  }
}

/**
 * projectFiles reads a project folder as the apps' memory hosts take it: text files, and binary ones as blobs.
 * @param {string} dir absolute folder
 * @returns {{files: Record<string, string>, blobs: Record<string, number[]>}}
 */
export function projectFiles(dir) {
  const files = {};
  const blobs = {};
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      if (name === ".git" || name === "node_modules" || name === ".DS_Store" || name === ".complete") continue;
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

function appDir(tool, { root, apps, appsDir, hint }) {
  const fromEnv = process.env[`${tool.toUpperCase()}_APP`];
  const dir = fromEnv ? resolve(fromEnv) : apps?.[tool] ? resolve(root, apps[tool]) : join(root, appsDir, tool);
  if (!existsSync(join(dir, "index.html"))) {
    throw new Error(`No built ${tool} app at ${dir}. Set ${tool.toUpperCase()}_APP to its web/app/dist folder${hint ? `, or ${hint}` : ""}.`);
  }
  return dir;
}

/** serve answers each mount's prefix from its folder; spa mounts answer unknown paths with index.html. */
function serve(mounts) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    const path = decodeURIComponent(url.pathname);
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

async function shoot({ browser, sharp, base, tour, shot, project, outFile, root }) {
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
    const name = projectName(tour.project);
    if (shot.app === "example") {
      await page.goto(`${base}/example/${name}/${shot.route ?? ""}`);
    } else {
      const hook = HOOKS[shot.app];
      await page.goto(`${base}/app/`);
      await page.waitForFunction((h) => globalThis[h] !== undefined, hook, { timeout: 30_000 });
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
    mkdirSync(dirname(outFile), { recursive: true });
    const webp = await sharp(png).webp({ quality: 88, effort: 6 }).toBuffer();
    const meta = await sharp(png).metadata();
    const before = existsSync(outFile) ? readFileSync(outFile) : null;
    const changed = !before || !before.equals(webp);
    if (changed) writeFileSync(outFile, webp);
    return { out: relative(root, outFile), width: meta.width, height: meta.height, changed, errors };
  } finally {
    await context.close();
  }
}

/**
 * captureTours replays tours and writes their screenshots.
 * @param {object} options
 * @param {string} options.root the repository root
 * @param {string} options.toursDir folder (relative to root) whose article folders hold tour.yaml
 * @param {string} options.outDir folder (relative to root) the pictures go in, as <assetFolder>/<id>.webp
 * @param {string} [options.appsDir] folder (relative to root) holding built apps as <tool>/
 * @param {Partial<Record<"starboard"|"gantry"|"airframe", string>>} [options.apps] a built app folder per tool, relative to root
 * @param {string} [options.cacheDir] where pinned GitHub projects are kept (default <root>/.tours/projects)
 * @param {string} [options.appsHint] what to tell a person who has no built app
 * @param {{tour?: string|null, shot?: string|null, fixture?: string|null, list?: boolean}} [options.args] parsed command line
 * @param {(line: string) => void} [options.log]
 * @returns {Promise<{failures: number}>}
 * @example
 * await captureTours({ root, toursDir: "docs/tutorials", outDir: "website/public/tutorials", apps: { starboard: "web/app/dist" } });
 */
export async function captureTours({ root, toursDir, outDir, appsDir = ".tours/apps", apps, cacheDir, appsHint, args = {}, log = console.log }) {
  const { tour: only = null, shot: onlyShot = null, fixture = null, list = false } = args;
  const tours = loadTours({ root, toursDir, only });
  if (list) {
    for (const t of tours) for (const s of t.shots) log(`${t.article}/${s.id}\t${s.app}\t${s.route ?? ""}${s.staged ? "\tRequires --fixture" : ""}`);
    return { failures: 0 };
  }
  for (const tour of tours) {
    tour.shots = tour.shots.filter((shot) => !onlyShot || onlyShot === shot.id);
    if (onlyShot && !fixture && tour.shots.some((shot) => shot.staged)) {
      throw new Error(`${tour.article}/${onlyShot} requires --fixture pointing to the project with the walkthrough's changes.`);
    }
    if (fixture && !tour.shots.some((shot) => shot.staged)) {
      throw new Error("Use --fixture only with a staged screenshot. Use --list to see which shots need a fixture.");
    }
    tour.shots = tour.shots.filter((shot) => fixture || !shot.staged);
  }
  const needed = new Set(tours.flatMap((tour) => tour.shots.map((shot) => shot.app)));
  if (needed.size === 0) throw new Error("No matching screenshots. Use --list to see available tours and shots.");

  const chromium = await loadChromium();
  const { default: sharp } = await import("sharp");
  const cache = cacheDir ? resolve(root, cacheDir) : join(root, ".tours/projects");
  const folders = new Map(tours.map((t) => [t.article, fixture ? resolve(fixture) : resolveProject(t.project, { root, cacheDir: cache })]));

  // The apps are built for /app/, so each tool gets a server (an origin) of its
  // own whose /app/ is its dist: their storage and base paths stay apart.
  const servers = {};
  for (const tool of TOOLS.filter((t) => needed.has(t))) servers[tool] = await serve([{ prefix: "/app/", dir: appDir(tool, { root, apps, appsDir, hint: appsHint }), spa: true }]);
  // Each project's runnable app is its web/ folder, served at /example/<name>/.
  const exampleMounts = [];
  for (const t of tours) {
    const web = join(folders.get(t.article), "web");
    const prefix = `/example/${projectName(t.project)}/`;
    if (existsSync(web) && !exampleMounts.some((m) => m.prefix === prefix)) exampleMounts.push({ prefix, dir: web, spa: false });
  }
  const exampleServer = await serve(exampleMounts);
  const origin = (s) => `http://127.0.0.1:${s.address().port}`;

  const launch = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};
  const browser = await chromium.launch(launch);
  let failures = 0;
  try {
    for (const tour of tours) {
      const project = projectFiles(folders.get(tour.article));
      for (const shot of tour.shots) {
        const base = shot.app === "example" ? origin(exampleServer) : origin(servers[shot.app]);
        const outFile = join(root, outDir, tour.assetFolder, `${shot.id}.webp`);
        try {
          const result = await shoot({ browser, sharp, base, tour, shot, project, outFile, root });
          log(`${result.changed ? "wrote " : "same  "} ${result.out} (${result.width}×${result.height})${result.errors.length ? `  page errors: ${result.errors.join(" | ")}` : ""}`);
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
  if (failures) console.error(`${failures} shot(s) failed. Fix the tour's steps or the app, then run again with --tour and --shot.`);
  return { failures };
}

/**
 * runToursCli is a site's whole tour script: it parses process.argv, captures,
 * and exits non-zero when a shot fails.
 * @param {Omit<Parameters<typeof captureTours>[0], "args">} options as captureTours
 */
export async function runToursCli(options) {
  try {
    const { failures } = await captureTours({ ...options, args: parseToursArgs(process.argv.slice(2)) });
    if (failures) process.exit(1);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
