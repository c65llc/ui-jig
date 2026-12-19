// Traces Lull's motion for Gantry. Each test opens the app in a known state,
// runs one interaction through traceMotion (from gantry-motion.mjs, written
// by `gantry motion-helper`), and writes the trace of every animation it
// started. `gantry motion` then holds each animation to the Airframe
// transition token named by the nearest data-motion-token.
//
//   node checks/trace-motion.mjs [--out DIR] [--clips] [--pass ID]
//
// --out    where to write the traces (default .gantry/motion)
// --clips  also record GIF clips of the sheet, the breath and the reveal
//          (needs ffmpeg on the PATH to turn Playwright's WebM into GIF)
// --pass   record everything as Gantry evidence in that pass
//
// Needs Playwright, installed beside the example (`npm i playwright` here)
// or globally (`npm i -g playwright`).
import { createServer } from "node:http";
import { mkdirSync, readFileSync, existsSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { execFileSync, execSync } from "node:child_process";
import { traceMotion } from "./gantry-motion.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
const out = resolve(root, flag("--out") ?? ".gantry/motion");
const pass = flag("--pass");
const wantClips = args.includes("--clips");

const playwright = () => {
  try {
    return createRequire(join(root, "package.json"))("playwright");
  } catch {
    const global = execSync("npm root -g", { encoding: "utf8" }).trim();
    return createRequire(join(global, "noop.js"))("playwright");
  }
};
const { chromium } = playwright();

// Serve web/ on a free port.
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = join(root, "web", path === "/" ? "index.html" : path);
  if (!file.startsWith(join(root, "web")) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/index.html`;

// The tests. Each returns [file name, trace] pairs. Their names are the
// symbols the rulings' ui-test assertions cite.
const tests = [];
const test = (name, run) => tests.push([name, run]);

test("sheet rises and sinks", async (page) => {
  await page.goto(`${base}?seed=practised#/`);
  const enter = await traceMotion(page, () => page.click(".session-card--box .session-card__main"), { screen: "session.setup" });
  await page.waitForTimeout(400);
  const exit = await traceMotion(page, () => page.click(".sheet [data-act=dismiss]"), { screen: "session.setup" });
  return [["sheet-enter", enter], ["sheet-exit", exit]];
});
test("orb paces the breath", async (page) => {
  await page.goto(`${base}?seed=practised&freeze=1#/breathe?pattern=box&minutes=1&state=paused`);
  await page.waitForTimeout(300);
  const inhale = await traceMotion(page, () => page.click("[data-act=resume]"), { screen: "session.breathe", state: "inhale" });
  const exhale = await traceMotion(page, () => page.evaluate(() => location.replace("#/breathe?pattern=box&minutes=1&state=exhale")), { screen: "session.breathe", state: "exhale" });
  return [["breath-in", inhale], ["breath-out", exhale]];
});
test("welcome cards step", async (page) => {
  await page.goto(`${base}?seed=new#/welcome?step=breathe`);
  await page.waitForTimeout(300);
  return [["step", await traceMotion(page, () => page.click("[data-act=next]"), { screen: "welcome.intro", state: "focus" })]];
});
test("pages push and fade", async (page) => {
  await page.goto(`${base}?seed=practised#/`);
  await page.waitForTimeout(300);
  const push = await traceMotion(page, () => page.click("a[href='#/history']"), { screen: "history.list", state: "filled" });
  await page.waitForTimeout(400);
  const fade = await traceMotion(page, () => page.click(".page-head__back"), { screen: "today.home", state: "practised" });
  await page.waitForTimeout(400);
  const dialog = await traceMotion(page, () => page.click(".session-card--box .session-card__more"), { screen: "session.menu" });
  return [["push-in", push], ["fade", fade], ["menu", dialog]];
});
test("row reveals delete", async (page) => {
  await page.goto(`${base}?seed=practised#/history`);
  await page.waitForTimeout(300);
  return [["reveal", await traceMotion(page, () => page.click(".entry [data-act=options]"), { screen: "history.list", state: "filled" })]];
});
test("toast pops after saving", async (page) => {
  await page.goto(`${base}?seed=practised&freeze=1#/done?pattern=box&minutes=3&breaths=22`);
  await page.waitForTimeout(300);
  return [["toast-in", await traceMotion(page, () => page.click("[data-act=save]"), { screen: "session.done", state: "saved" })]];
});
test("reduced motion fades", async (page) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${base}?seed=practised#/`);
  await page.waitForTimeout(300);
  const sheet = await traceMotion(page, () => page.click(".session-card--box .session-card__main"), { screen: "session.setup" });
  await page.goto(`${base}?seed=practised&freeze=1#/done?pattern=box&minutes=3&breaths=22`);
  await page.waitForTimeout(300);
  const toast = await traceMotion(page, () => page.click("[data-act=save]"), { screen: "session.done", state: "saved" });
  return [["reduced-sheet-enter", sheet], ["reduced-toast-in", toast]];
});

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const written = [];
let failed = 0;
for (const [name, run] of tests) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    for (const [file, trace] of await run(page)) {
      if (!trace.animations.length) throw new Error(`${file}: the interaction started no animation`);
      const path = join(out, `${file}.trace.json`);
      writeFileSync(path, JSON.stringify(trace, null, 2) + "\n");
      written.push(path);
    }
    console.log(`ok   ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL ${name}: ${error.message}`);
  } finally {
    await page.close();
  }
}

// Clips: a recording of each transition for people to watch in review.
const clips = [];
if (wantClips) {
  const record = async (file, script) => {
    const dir = join(out, "video");
    rmSync(dir, { recursive: true, force: true });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, recordVideo: { dir, size: { width: 390, height: 844 } } });
    const page = await context.newPage();
    await script(page);
    await context.close();
    const webm = join(dir, readdirSync(dir)[0]);
    const gif = join(out, `${file}.gif`);
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", webm, "-vf", "fps=10,scale=200:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=24:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle", gif]);
    rmSync(dir, { recursive: true, force: true });
    clips.push(gif);
  };
  await record("sheet", async (page) => {
    await page.goto(`${base}?seed=practised#/`);
    await page.waitForTimeout(600);
    await page.click(".session-card--box .session-card__main");
    await page.waitForTimeout(900);
    await page.click(".sheet [data-act=dismiss]");
    await page.waitForTimeout(700);
  });
  await record("breath", async (page) => {
    await page.goto(`${base}?seed=practised#/breathe?pattern=box&minutes=1`);
    await page.waitForTimeout(8600);
  });
  await record("reveal", async (page) => {
    await page.goto(`${base}?seed=practised#/history`);
    await page.waitForTimeout(600);
    await page.click(".entry [data-act=options]");
    await page.waitForTimeout(900);
  });
}
await browser.close();
server.close();

if (pass) {
  const gantry = (more) => execFileSync("gantry", ["evidence", "add", "--pass", pass, "--platform", "web", "--appearance", "light", ...more], { cwd: root, stdio: "inherit" });
  if (written.length) gantry(["--kind", "trace", ...written]);
  if (clips.length) gantry(["--kind", "clip", ...clips]);
}
console.log(`${written.length} traces${clips.length ? `, ${clips.length} clips` : ""} in ${out}`);
process.exit(failed ? 1 : 0);
