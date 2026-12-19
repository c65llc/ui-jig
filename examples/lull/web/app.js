// Lull: a small hash-routed app. Each screen in the Starboard registry is one
// module in views/, and each screen state is part of the URL, so a tour or a
// test can open any state directly: #/breathe?state=hold.
import * as welcome from "./views/welcome.js";
import * as today from "./views/today.js";
import * as menu from "./views/menu.js";
import * as setup from "./views/setup.js";
import * as breathe from "./views/breathe.js";
import * as done from "./views/done.js";
import * as history from "./views/history.js";
import * as settings from "./views/settings.js";
import { nextFrame } from "./ui.js";

const KEY = "lull";
const day = 864e5;
const sample = () => [
  { pattern: "box", minutes: 3, at: Date.now() - 1 * day, breaths: 22 },
  { pattern: "steady", minutes: 5, at: Date.now() - 2 * day, breaths: 26 },
  { pattern: "box", minutes: 1, at: Date.now() - 3 * day, breaths: 8 },
];
const fresh = () => ({ welcomed: false, history: [], motion: "system", theme: "system", pattern: "box", minutes: 3 });
let state = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };

// Starting states for demos, tours and tests:
//   ?seed=new         first run, welcome screen
//   ?seed=practised   three sessions in history
//   ?motion=reduced   reduced motion, as if Settings or the system asked
//   ?theme=dark       dark appearance
//   ?freeze=1         timers stay put, so a breathing state holds still
const search = new URLSearchParams(location.search);
const seeds = {
  new: () => ({ ...fresh() }),
  welcomed: () => ({ ...fresh(), welcomed: true }),
  practised: () => ({ ...fresh(), welcomed: true, history: sample() }),
};
if (search.has("seed")) state = seeds[search.get("seed")]?.() ?? state;
if (search.has("motion")) state.motion = search.get("motion");
if (search.has("theme")) state.theme = search.get("theme");
const frozen = search.has("freeze");

const save = () => localStorage.setItem(KEY, JSON.stringify(state));

// route -> [module, Starboard screen id, presentation]
const routes = {
  "/welcome": [welcome, "welcome.intro", "root"],
  "/": [today, "today.home", "root"],
  "/breathe": [breathe, "session.breathe", "push"],
  "/done": [done, "session.done", "push"],
  "/history": [history, "history.list", "push"],
  "/settings": [settings, "settings.main", "push"],
};
const overlays = { setup: [setup, "session.setup", "sheet"], menu: [menu, "session.menu", "dialog"] };

function parse() {
  const [path, qs = ""] = (location.hash.slice(1) || "/").split("?");
  const query = new URLSearchParams(qs);
  const target = !state.welcomed && path === "/" && !location.hash ? "/welcome" : path;
  const [view, screen, presentation] = routes[target] ?? routes["/"];
  return { path: target, view, screen, presentation, query };
}

const root = document.documentElement;
const page = document.getElementById("page");
const layer = document.getElementById("layer");
let current = { path: null, overlay: null, cleanup: null };

const go = (hash) => { location.hash = hash; };

function applySettings() {
  root.dataset.theme = state.theme === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : state.theme;
  if (state.motion === "reduced") root.dataset.motion = "reduced"; else delete root.dataset.motion;
}

function update(change) { state = { ...state, ...change(state) }; save(); applySettings(); }

function draw() {
  applySettings();
  const route = parse();
  // state is read through a getter so a view that saves while it is torn
  // down (session.done) is seen by the page drawn next.
  const ctx = { get state() { return state; }, query: route.query, update, go, dismiss, frozen, redraw: draw };
  const pageChanged = route.path !== current.path;
  if (pageChanged || !route.view.patch) {
    current.cleanup?.();
    page.innerHTML = route.view.render(ctx);
    page.dataset.screen = route.screen;
    // The page element outlives each view, so a view adds its listeners to it
    // with ctx.signal and they go when the next view mounts.
    const listeners = new AbortController();
    ctx.signal = listeners.signal;
    const unmount = route.view.mount?.(page, ctx);
    current.cleanup = () => { listeners.abort(); unmount?.(); };
    if (pageChanged && current.path !== null) enter(route.presentation);
    current.path = route.path;
  } else route.view.patch(page, ctx);
  drawOverlay(route.query.get("sheet") || route.query.get("dialog"), ctx);
}

// A new page arrives on the transition token for its presentation, as
// starboard.yaml's design.transitions says: push-in for a pushed screen, a
// cross-fade for a root one.
function enter(presentation) {
  const token = presentation === "push" ? "push-in" : "fade";
  page.dataset.motionToken = token;
  page.classList.add("is-entering", `is-entering--${token}`);
  nextFrame(() => page.classList.remove("is-entering", `is-entering--${token}`));
}

function drawOverlay(name, ctx) {
  const entry = overlays[name];
  if (!entry) { if (current.overlay) closeOverlay(); return; }
  if (current.overlay === name) return;
  const [view, screen, presentation] = entry;
  layer.hidden = false;
  layer.className = `layer layer--${presentation}`;
  layer.innerHTML = `<div class="layer__scrim" data-act="dismiss" data-motion-token="fade"></div><section class="${presentation}" role="dialog" aria-modal="true" aria-label="${screen}" data-screen="${screen}" data-motion-token="${presentation === "sheet" ? "sheet-enter" : "fade"}">${view.render(ctx)}</section>`;
  view.mount?.(layer.querySelector(`.${presentation}`), ctx);
  current.overlay = name;
  nextFrame(() => layer.classList.add("is-open"));
  layer.querySelector("button, a, [tabindex]")?.focus({ preventScroll: true });
}

function closeOverlay() {
  const panel = layer.querySelector(".sheet, .dialog");
  current.overlay = null;
  if (panel?.classList.contains("sheet")) panel.dataset.motionToken = "sheet-exit";
  layer.classList.add("is-closing");
  layer.classList.remove("is-open");
  const finish = () => { if (!current.overlay) { layer.hidden = true; layer.innerHTML = ""; layer.className = "layer"; } };
  // The panel's own transition ends the close; with reduced motion a zero
  // duration fires no transitionend, so a timer backs it up.
  panel?.addEventListener("transitionend", finish, { once: true });
  setTimeout(finish, 600);
}

function dismiss() {
  const [path, qs = ""] = (location.hash.slice(1) || "/").split("?");
  const query = new URLSearchParams(qs);
  query.delete("sheet"); query.delete("dialog");
  location.hash = `#${path}${query.size ? `?${query}` : ""}`;
}

layer.addEventListener("click", (e) => { if (e.target.closest("[data-act=dismiss]")) dismiss(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && current.overlay) dismiss(); });
addEventListener("hashchange", draw);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);
draw();
