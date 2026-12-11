// Almanac Tasks: one to-do app with many lists, drawn as the macOS, iOS,
// Android and Windows apps would draw it, from the same Almanac tokens as
// Almanac Calendar (../tokens.css). Screens carry data-screen with their
// Starboard screen ID and controls data-region with their region. State
// lives in the address (#/<platform>/<view>/<list>?task=&sheet=&q=), so
// any screen can be linked and replayed.

import { LISTS, NOW, SMART, seedTasks } from "./data.js";
import { renderShell } from "./shell.js";

const PLATFORMS = ["macos", "ios", "android", "windows"];
const VIEWS = ["lists", "list", "search", "settings"];
const DESKTOP = new Set(["macos", "windows"]);

export const store = {
  tasks: seedTasks(),
  lists: LISTS.map((l) => ({ ...l })),
  showCompleted: new Set(["groceries", "launch"]),
  addOnTop: true,
  sound: true,
  toast: null,
};

export const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const isSmart = (id) => SMART.some((s) => s.id === id);
export const listOf = (id) => store.lists.find((l) => l.id === id) ?? null;
export const findTask = (id) => store.tasks.find((t) => t.id === id) ?? null;

/** tasksIn is a list's tasks, open first in their order, then completed. */
export function tasksIn(id) {
  const rule = {
    "my-day": (t) => t.myDay,
    important: (t) => t.important,
    planned: (t) => Boolean(t.due),
    all: () => true,
  }[id] ?? ((t) => t.list === id);
  const all = store.tasks.filter(rule);
  if (id === "planned") all.sort((a, b) => a.due - b.due);
  return { open: all.filter((t) => !t.done), done: all.filter((t) => t.done) };
}

export function readState() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [p, v, list] = path.split("/");
  const q = new URLSearchParams(query);
  const coarse = matchMedia("(max-width: 700px)").matches;
  const platform = PLATFORMS.includes(p) ? p : coarse ? "ios" : "macos";
  let view = VIEWS.includes(v) ? v : DESKTOP.has(platform) ? "list" : "lists";
  if (DESKTOP.has(platform) && view === "lists") view = "list";
  return {
    platform,
    view,
    list: list && (isSmart(list) || listOf(list)) ? list : "my-day",
    task: q.get("task"),
    sheet: q.get("sheet"),
    q: q.get("q") ?? "",
    pane: q.get("pane") ?? "general",
  };
}

export function href(patch = {}, base = state) {
  const s = { ...base, ...patch };
  const q = new URLSearchParams();
  if (s.task) q.set("task", s.task);
  if (s.sheet) q.set("sheet", s.sheet);
  if (s.q) q.set("q", s.q);
  if (s.view === "settings" && s.pane && s.pane !== "general") q.set("pane", s.pane);
  const qs = q.toString();
  return `#/${s.platform}/${s.view}/${s.list}${qs ? `?${qs}` : ""}`;
}

export function go(patch) {
  const next = href(patch);
  if (next === location.hash) render();
  else location.hash = next;
}

export let state = readState();
export const isDesktop = () => DESKTOP.has(state.platform);
export { NOW };

// ---- appearance (the demo's own controls) ------------------------------

const root = document.documentElement;
const prefs = {
  theme: () => root.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  contrast: () => root.dataset.contrast ?? (matchMedia("(prefers-contrast: more)").matches ? "high" : "standard"),
  density: () => root.dataset.density ?? "standard",
};
for (const k of ["theme", "contrast", "density"]) {
  const v = new URLSearchParams(location.search).get(k);
  if (v) root.dataset[k] = v;
}
function syncControls() {
  for (const group of document.querySelectorAll("[data-control]")) {
    const k = group.dataset.control;
    const value = k === "platform" ? state.platform : prefs[k]();
    for (const b of group.querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.value === value));
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-control] button");
  if (!b) return;
  const k = b.closest("[data-control]").dataset.control;
  if (k === "platform") go({ platform: b.dataset.value, view: DESKTOP.has(b.dataset.value) && state.view === "lists" ? "list" : state.view });
  else {
    root.dataset[k] = b.dataset.value;
    syncControls();
  }
});

// ---- actions -----------------------------------------------------------

let toastTimer = 0;
function toast(text, undo) {
  store.toast = { text, undo };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    store.toast = null;
    // Remove only the toast, so text being typed elsewhere is kept.
    document.querySelector("#stage .toast")?.remove();
  }, 4000);
}

const actions = {
  list: (el) => go({ view: "list", list: el.dataset.list, task: null, sheet: null }),
  home: () => go({ view: "lists", task: null, sheet: null }),
  open: (el) => go({ task: el.dataset.task, sheet: null }),
  close: () => go({ task: null, sheet: null }),
  back: () => go(state.sheet ? { sheet: null } : state.task ? { task: null } : { view: isDesktop() ? "list" : "lists" }),
  check: (el) => {
    const t = findTask(el.dataset.task);
    if (!t) return;
    t.done = !t.done;
    if (t.done) toast(`Completed “${t.title}”`, t.id);
    render();
  },
  undo: () => {
    const d = store.deleted;
    if (store.toast?.undo === "deleted" && d) {
      store.tasks.splice(d.at, 0, d.t);
      store.deleted = null;
    } else {
      const t = findTask(store.toast?.undo);
      if (t) t.done = false;
    }
    store.toast = null;
    render();
  },
  star: (el) => {
    const t = findTask(el.dataset.task);
    if (t) t.important = !t.important;
    render();
  },
  "my-day": () => {
    const t = findTask(state.task);
    if (t) t.myDay = !t.myDay;
    render();
  },
  step: (el) => {
    const t = findTask(state.task);
    const s = t?.steps[Number(el.dataset.step)];
    if (s) s.done = !s.done;
    render();
  },
  completed: () => {
    const id = state.list;
    if (store.showCompleted.has(id)) store.showCompleted.delete(id);
    else store.showCompleted.add(id);
    render();
  },
  "ask-delete": () => {
    const t = findTask(state.task);
    if (!t) return;
    if (t.steps.length || t.notes) go({ sheet: "delete" });
    else actions.delete();
  },
  delete: () => {
    const t = findTask(state.task);
    if (!t) return go({ sheet: null });
    const at = store.tasks.indexOf(t);
    store.tasks.splice(at, 1);
    store.deleted = { t, at };
    toast(`Deleted “${t.title}”`, "deleted");
    go({ sheet: null, task: null });
  },
  sound: (el) => {
    store.sound = el.checked;
  },
  "new-list": () => go({ sheet: "new-list" }),
  rename: () => go({ sheet: "rename" }),
  pick: (el) => {
    for (const s of el.parentElement.querySelectorAll("[data-action='pick']")) s.setAttribute("aria-checked", String(s === el));
  },
  "make-list": () => {
    const name = document.querySelector("[data-region='name'] input")?.value.trim() || "Untitled list";
    const tag = document.querySelector("[data-region='colour'] [aria-checked='true']")?.dataset.tag ?? "teal";
    if (state.sheet === "rename" && listOf(state.list)) {
      Object.assign(listOf(state.list), { name, tag });
      return go({ sheet: null });
    }
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "list"}-${store.lists.length}`;
    store.lists.push({ id, name, tag, group: "" });
    go({ sheet: null, view: "list", list: id, task: null });
  },
  settings: () => (isDesktop() ? go({ sheet: "settings" }) : go({ view: "settings", task: null, sheet: null })),
  pane: (el) => go({ pane: el.dataset.pane }),
  search: () => go({ view: "search", task: null, sheet: null }),
  density: (el) => {
    root.dataset.density = el.value;
    syncControls();
  },
  "add-on-top": (el) => {
    store.addOnTop = el.checked;
  },
  "hide-completed": (el) => {
    store.showCompleted = el.checked ? new Set() : new Set(store.lists.map((l) => l.id).concat(["my-day", "important", "planned", "all"]));
    render();
  },
};

function addTask(form) {
  const input = form.querySelector("input");
  const title = input.value.trim();
  if (!title) return;
  const smart = isSmart(state.list);
  const task = {
    id: `new-${Date.now().toString(36)}`, title, list: smart ? "groceries" : state.list, done: false,
    important: state.list === "important", myDay: state.list === "my-day", due: state.list === "planned" ? new Date(NOW) : null,
    remind: null, steps: [], notes: "", created: new Date(NOW),
  };
  if (store.addOnTop) store.tasks.unshift(task);
  else store.tasks.push(task);
  render();
  document.querySelector("[data-region='add'] input")?.focus();
}

function addStep(form) {
  const t = findTask(state.task);
  const input = form.querySelector("input");
  if (!t || !input.value.trim()) return;
  t.steps.push({ t: input.value.trim(), done: false });
  render();
  document.querySelector("[data-region='steps'] input")?.focus();
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el || !document.getElementById("stage").contains(el) || el.tagName === "SELECT" || el.type === "checkbox") return;
  const fn = actions[el.dataset.action];
  if (!fn) return;
  e.preventDefault();
  fn(el);
});
document.addEventListener("change", (e) => {
  const el = e.target.closest("select[data-action], input[type='checkbox'][data-action]");
  if (el) actions[el.dataset.action]?.(el);
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.matches("[data-form='add']")) addTask(e.target);
  if (e.target.matches("[data-form='step']")) addStep(e.target);
});
document.addEventListener("input", (e) => {
  if (e.target.matches("textarea[data-notes]")) {
    const t = findTask(state.task);
    if (t) t.notes = e.target.value;
    return;
  }
  const el = e.target.closest("input[data-search]");
  if (!el) return;
  state.q = el.value;
  history.replaceState(null, "", href({ q: el.value }));
  const list = document.querySelector("[data-region='results']");
  if (list) list.outerHTML = renderShell.results(state);
});
document.addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea, select")) {
    if (e.key === "Escape") e.target.blur();
    return;
  }
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === "n") {
    e.preventDefault();
    document.querySelector("[data-region='add'] input")?.focus();
  } else if (mod && e.key === "Enter" && state.task) {
    actions.check({ dataset: { task: state.task } });
  } else if (e.key === "Escape") actions.back();
});

export function render() {
  state = readState();
  const stage = document.getElementById("stage");
  stage.innerHTML = renderShell(state);
  syncControls();
  stage.querySelector("[autofocus]")?.focus({ preventScroll: true });
}

addEventListener("hashchange", render);
render();
