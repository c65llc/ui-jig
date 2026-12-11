// Hoardstone: a small hash-routed shop. Each screen in the Starboard
// registry is one module in views/; sheets and dialogs open over the page
// from ?sheet= and ?dialog= in the hash, so every state has a URL.
import * as home from "./views/home.js";
import * as browse from "./views/browse.js";
import * as filters from "./views/filters.js";
import * as model from "./views/model.js";
import * as viewer from "./views/viewer.js";
import * as licence from "./views/licence.js";
import * as creator from "./views/creator.js";
import * as bundle from "./views/bundle.js";
import * as bag from "./views/bag.js";
import * as checkout from "./views/checkout.js";
import * as done from "./views/done.js";
import * as library from "./views/library.js";
import * as download from "./views/download.js";
import * as signin from "./views/signin.js";
import { byId, creators, models } from "./data/catalog.js";
import { withoutOverlay } from "./ui.js";

const KEY = "hoardstone";
const fresh = () => ({ bag: [], owned: [], bundle: [], following: [], signedIn: false,
  theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", collection: "tabletop" });
let state = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };

// Starting states for demos and tours: index.html?seed=bag&theme=dark
const seeds = {
  empty: () => ({ ...fresh(), theme: state.theme }),
  bag: (s) => ({ ...s, bag: [{ id: "drowned-knight", licence: "personal" }, { id: "barrel-pack", licence: "personal" }, { bundle: ["reef-horror", "forge-priest", "innkeeper", "barnacle-pillars", "market-stalls"] }] }),
  owned: (s) => ({ ...s, signedIn: true, owned: ["drowned-knight", "sunken-crypt", "tavern-kit", "dice-tower"] }),
  bundle: (s) => ({ ...s, bundle: ["reef-horror", "forge-priest", "innkeeper"] }),
};
const search = new URLSearchParams(location.search);
if (search.has("seed")) for (const s of search.get("seed").split(",")) state = seeds[s]?.(state) ?? state;
if (search.has("theme")) state.theme = search.get("theme");
if (search.has("collection")) state.collection = search.get("collection");

const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); };

const routes = [
  [/^\/$/, home, "store.home"],
  [/^\/browse$/, browse, "catalog.browse"],
  [/^\/model\/([\w-]+)$/, model, "model.detail", ["id"]],
  [/^\/creator\/([\w-]+)$/, creator, "creator.profile", ["id"]],
  [/^\/bundle$/, bundle, "bundle.builder"],
  [/^\/checkout$/, checkout, "checkout.pay"],
  [/^\/done$/, done, "checkout.done"],
  [/^\/library$/, library, "account.library"],
];
const sheets = { filters: [filters, "catalog.filters"], viewer: [viewer, "model.viewer"], bag: [bag, "cart.bag"] };
const dialogs = { licence: [licence, "model.licence"], download: [download, "account.download"], signin: [signin, "auth.sign-in"] };

function parse() {
  const [path, qs = ""] = (location.hash.slice(1) || "/").split("?");
  const query = new URLSearchParams(qs);
  for (const [re, view, screen, names = []] of routes) {
    const m = path.match(re);
    if (m) return { view, screen, query, params: Object.fromEntries(names.map((n, i) => [n, m[i + 1]])) };
  }
  return { view: home, screen: "store.home", query, params: {} };
}

const page = document.getElementById("page");
const layer = document.getElementById("layer");
let lastPath = "";
// What opened the overlay, so focus can go back to it when it closes. The
// page is redrawn, so it is found again by its link or action.
let opener = null;
const keyOf = (el) => el?.closest?.("a[href], button[data-act]") && (el.getAttribute("href") ? `[href="${CSS.escape(el.getAttribute("href"))}"]` : `[data-act="${CSS.escape(el.dataset.act)}"]${el.dataset.id ? `[data-id="${CSS.escape(el.dataset.id)}"]` : ""}`);

function draw() {
  const focused = keyOf(document.activeElement); // before the redraw replaces it
  const route = parse();
  const asked = route.query.get("collection");
  if (asked && asked !== state.collection && ["tabletop", "print"].includes(asked)) { state.collection = asked; save(); }
  const ctx = { state, ...route };
  const root = document.documentElement;
  root.dataset.theme = state.theme;
  root.dataset.collection = state.collection;
  const path = location.hash.split("?")[0];
  page.innerHTML = ctx.view.render(ctx);
  page.dataset.screen = ctx.screen;
  ctx.view.wire?.(page, ctx);
  const sheet = sheets[ctx.query.get("sheet")];
  const dialog = dialogs[ctx.query.get("dialog")];
  const over = sheet || dialog;
  const wasOpen = !layer.hidden;
  if (over && !wasOpen) opener = focused;
  layer.hidden = !over;
  page.inert = !!over; // the page behind a sheet or dialog takes no focus or clicks
  layer.className = sheet ? "layer layer--sheet" : "layer layer--dialog";
  if (over) {
    layer.innerHTML = `<a class="layer__scrim" href="${withoutOverlay()}" aria-label="Close"></a><div class="${sheet ? "sheet" : "dialog"}" role="dialog" aria-modal="true" tabindex="-1" data-screen="${over[1]}">${over[0].render(ctx)}</div>`;
    over[0].wire?.(layer, ctx);
    layer.querySelector("[role=dialog]").focus({ preventScroll: true });
  }
  if (!over && wasOpen && opener) { page.querySelector(opener)?.focus({ preventScroll: true }); opener = null; }
  document.body.classList.toggle("has-layer", !!over);
  if (path !== lastPath) { window.scrollTo(0, 0); lastPath = path; }
  document.title = `${(over ? over[1] : ctx.screen).split(".").pop().replace(/-/g, " ")} · Hoardstone`;
}

const go = (hash) => { if (location.hash === hash) draw(); else location.hash = hash; };
const setQuery = (key, value) => {
  const [path, qs = ""] = location.hash.slice(1).split("?");
  const q = new URLSearchParams(qs);
  if (value === "" || value == null) q.delete(key); else q.set(key, value);
  const s = q.toString();
  history.replaceState(null, "", `#${path}${s ? `?${s}` : ""}`);
  draw();
};

const actions = {
  theme: () => { state.theme = state.theme === "dark" ? "light" : "dark"; },
  collection: (el) => {
    state.collection = el.dataset.value;
    // A link that chose a collection (?collection=print) must not undo the switch.
    const [path, qs = ""] = location.hash.slice(1).split("?");
    const q = new URLSearchParams(qs);
    if (q.has("collection")) { q.delete("collection"); history.replaceState(null, "", `#${path}${q.size ? `?${q}` : ""}`); }
  },
  add: (el) => {
    const { id, licence } = el.dataset;
    if (state.owned.includes(id)) return; // owned already: the page offers the download instead
    if (state.bag.some((l) => (l.bundle || []).includes(id))) return () => go(`${location.hash.split("?")[0]}?sheet=bag`); // in a bundle already
    const line = state.bag.find((l) => l.id === id);
    if (line) line.licence = licence; // adding again with the other licence changes it
    else state.bag.push({ id, licence });
    // Keep the page's own query (the chosen licence, the open tab) under the bag.
    const keep = new URLSearchParams(location.hash.split("?")[1] || "");
    for (const k of ["sheet", "dialog", "id", "follow"]) keep.delete(k);
    return () => go(`${location.hash.split("?")[0]}?sheet=bag${keep.size ? `&${keep}` : ""}`);
  },
  remove: (el) => { state.bag.splice(Number(el.dataset.index), 1); },
  pick: (el) => {
    const id = el.dataset.id;
    if (state.bundle.includes(id)) state.bundle = state.bundle.filter((x) => x !== id);
    else if (state.bundle.length < bundle.BUNDLE_SIZE && !bundle.taken(state, id)) state.bundle.push(id);
  },
  "add-bundle": () => {
    // Models bought or bagged since they were picked drop out; a short bundle waits for more picks.
    state.bundle = state.bundle.filter((id) => !bundle.taken(state, id));
    if (state.bundle.length < bundle.BUNDLE_SIZE) return;
    state.bag.push({ bundle: state.bundle }); state.bundle = []; return () => go("#/bundle?sheet=bag");
  },
  follow: (el) => {
    if (!state.signedIn) return () => go(`${location.hash.split("?")[0]}?dialog=signin&follow=${encodeURIComponent(el.dataset.id)}`);
    const id = el.dataset.id;
    state.following = state.following.includes(id) ? state.following.filter((x) => x !== id) : [...state.following, id];
  },
  unfilter: (el) => () => setQuery(el.dataset.key, ""),
  "view-mode": (el) => () => setQuery("mode", el.dataset.value),
  rotate: () => () => layer.dispatchEvent(new Event("viewer:rotate")),
  zoom: () => () => layer.dispatchEvent(new Event("viewer:zoom")),
  download: () => () => { const b = layer.querySelector("[data-act=download]"); b.textContent = "Downloading…"; b.disabled = true; },
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-act]");
  if (!el || el.disabled) return;
  const after = actions[el.dataset.act]?.(el);
  save();
  if (typeof after === "function") after(); else draw();
});

document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.matches("[data-act=sort]")) setQuery("sort", el.value);
  if (el.matches("[data-act=filter]")) setQuery(el.name, el.type === "checkbox" ? (el.checked ? "1" : "") : (el.name === "max" && el.value === "40" ? "" : el.value));
});
document.addEventListener("input", (e) => {
  if (e.target.matches("input[type=range][data-act=filter]")) e.target.previousElementSibling.textContent = `$${e.target.value}`;
});

document.addEventListener("submit", (e) => {
  const form = e.target.closest("form[data-act]");
  if (!form) return;
  e.preventDefault();
  const act = form.dataset.act;
  if (act === "search") return go(`#/browse?q=${encodeURIComponent(new FormData(form).get("q"))}`);
  if (act === "signin") {
    state.signedIn = true;
    // Finish the follow that asked for sign-in, as follow-a-sculptor promises.
    const pending = new URLSearchParams(location.hash.split("?")[1] || "").get("follow");
    if (creators[pending] && !state.following.includes(pending)) state.following.push(pending);
    save();
    return go(withoutOverlay());
  }
  if (act === "pay") {
    if ([...form.querySelectorAll("input")].some((i) => !i.value.trim())) { form.querySelector("[data-error]").hidden = false; return; }
    const ids = state.bag.flatMap((l) => l.bundle || [l.id]);
    state.owned = [...new Set([...ids, ...state.owned])];
    state.bag = []; state.signedIn = true; save();
    return go("#/done");
  }
});

document.addEventListener("keydown", (e) => {
  if (layer.hidden) return;
  if (e.key === "Escape") return go(withoutOverlay());
  if (e.key !== "Tab") return;
  // Keep Tab inside the overlay: wrap from its last control to its first.
  const stops = [...layer.querySelectorAll("a[href], button:not([disabled]), input, select, summary")].filter((el) => !el.closest("[hidden]"));
  const first = stops[0], last = stops[stops.length - 1];
  if (e.shiftKey && (document.activeElement === first || !layer.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (document.activeElement === last || !layer.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
});
addEventListener("hashchange", draw);

// For tours and tests: window.hoardstone.seed("bag"), .reset()
window.hoardstone = {
  seed: (...names) => { for (const n of names) state = seeds[n](state); save(); draw(); },
  reset: () => { state = fresh(); save(); draw(); },
  get state() { return state; },
  models, byId,
};
draw();
