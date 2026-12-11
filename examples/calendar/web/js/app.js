// Almanac Calendar: one calendar drawn as the macOS, iOS, Android and
// Windows apps would draw it, from the same Almanac tokens (../tokens.css).
// Every screen carries data-screen with its Starboard screen ID and every
// control data-region with its region, so the walkthroughs can point at
// the same names the design docs use. State lives in the address
// (#/<platform>/<view>/<date>?…), so any screen can be linked and replayed.

import { CALENDARS, NOW, TAGS, seedEvents } from "./data.js";
import { renderShell } from "./shell.js";

const PLATFORMS = ["macos", "ios", "android", "windows"];
const VIEWS = ["year", "month", "week", "day", "search", "calendars", "settings"];
const DESKTOP = new Set(["macos", "windows"]);

export const store = {
  events: seedEvents(),
  calendars: CALENDARS.map((c) => ({ ...c, on: true })),
  weekStart: 1, // Monday
  defaultCal: "work",
  timeZones: false,
  draft: null,
};

// ---- dates -------------------------------------------------------------

export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseISO = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export function startOfWeek(d) {
  const back = (d.getDay() - store.weekStart + 7) % 7;
  return addDays(startOfDay(d), -back);
}
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const weekdayOrder = () => Array.from({ length: 7 }, (_, i) => (store.weekStart + i) % 7);
export function time(d, platform) {
  const h = d.getHours(), m = d.getMinutes();
  if (platform === "android" || platform === "windows") return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
export const hourLabel = (h) => (h === 12 ? "Noon" : `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`);

// ---- events ------------------------------------------------------------

export const calendarOf = (e) => store.calendars.find((c) => c.id === e.cal) ?? store.calendars[0];
export const tagOf = (e) => calendarOf(e).tag;
const visible = (e) => calendarOf(e).on;

/** eventsOn is every shown event that touches day, all-day ones first, then by start. */
export function eventsOn(day) {
  const s = startOfDay(day).getTime(), e = addDays(day, 1).getTime();
  return store.events
    .filter((ev) => visible(ev) && (ev.allDay ? startOfDay(ev.start).getTime() <= s && startOfDay(ev.end).getTime() >= s : ev.start.getTime() < e && ev.end.getTime() > s))
    .sort((a, b) => (b.allDay - a.allDay) || a.start - b.start || a.title.localeCompare(b.title));
}
export const findEvent = (id) => store.events.find((e) => e.id === id) ?? null;

// ---- state in the address ----------------------------------------------

/** state is parsed from location.hash: #/<platform>/<view>/<yyyy-mm-dd>?event=&sheet=&q= */
export function readState() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [p, v, day] = path.split("/");
  const q = new URLSearchParams(query);
  const coarse = matchMedia("(max-width: 700px)").matches;
  return {
    platform: PLATFORMS.includes(p) ? p : coarse ? "ios" : "macos",
    view: VIEWS.includes(v) ? v : "month",
    date: parseISO(day) ?? startOfDay(NOW),
    event: q.get("event"),
    sheet: q.get("sheet"),
    q: q.get("q") ?? "",
    pane: q.get("pane") ?? "general",
  };
}

export function href(patch = {}, base = state) {
  const s = { ...base, ...patch };
  const q = new URLSearchParams();
  if (s.event) q.set("event", s.event);
  if (s.sheet) q.set("sheet", s.sheet);
  if (s.q) q.set("q", s.q);
  if (s.view === "settings" && s.pane && s.pane !== "general") q.set("pane", s.pane);
  const qs = q.toString();
  return `#/${s.platform}/${s.view}/${iso(s.date)}${qs ? `?${qs}` : ""}`;
}

export function go(patch) {
  const next = href(patch);
  if (next === location.hash) render();
  else location.hash = next;
}

export let state = readState();
export const isDesktop = () => DESKTOP.has(state.platform);

// ---- appearance --------------------------------------------------------

const root = document.documentElement;
const prefs = {
  theme: () => root.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  contrast: () => root.dataset.contrast ?? (matchMedia("(prefers-contrast: more)").matches ? "high" : "standard"),
  density: () => root.dataset.density ?? "standard",
};
function applySearchPrefs() {
  const q = new URLSearchParams(location.search);
  for (const k of ["theme", "contrast", "density"]) {
    const v = q.get(k);
    if (v) root.dataset[k] = v;
  }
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
  if (k === "platform") {
    go({ platform: b.dataset.value, view: !DESKTOP.has(b.dataset.value) || !["calendars"].includes(state.view) ? state.view : "month" });
  } else {
    root.dataset[k] = b.dataset.value;
    syncControls();
  }
});

// ---- actions -----------------------------------------------------------

/** Actions are named by data-action on any control; data-* attributes are their arguments. */
const actions = {
  view: (el) => go({ view: el.dataset.view, event: null, sheet: null }),
  date: (el) => go({ date: parseISO(el.dataset.date), view: el.dataset.view ?? state.view, event: null, sheet: null }),
  today: () => go({ date: startOfDay(NOW), event: null, sheet: null }),
  prev: () => go({ date: step(-1), event: null }),
  next: () => go({ date: step(1), event: null }),
  open: (el) => {
    const ev = findEvent(el.dataset.event);
    if (!ev) return;
    go({ event: ev.id, sheet: null, date: state.view === "year" ? startOfDay(ev.start) : state.date });
  },
  close: () => go({ event: null, sheet: null }),
  back: () => go(state.sheet ? { sheet: null } : state.event ? { event: null } : { view: "month" }),
  new: () => {
    store.draft = null;
    go({ sheet: "edit", event: null });
  },
  edit: () => {
    store.draft = null;
    go({ sheet: "edit" });
  },
  save: () => saveDraft(),
  "ask-delete": () => {
    const ev = findEvent(state.event);
    if (!ev) return;
    go({ sheet: "delete" });
  },
  delete: (el) => {
    const ev = findEvent(state.event);
    if (!ev) return go({ sheet: null });
    if (el.dataset.scope === "future" && ev.series) {
      store.events = store.events.filter((x) => x.series !== ev.series || x.start < ev.start);
      go({ sheet: null, event: null, view: "month" });
    } else {
      store.events = store.events.filter((x) => x.id !== ev.id);
      go({ sheet: null, event: null, view: el.dataset.scope === "this" ? "day" : state.view, date: startOfDay(ev.start) });
    }
  },
  toggle: (el) => {
    const c = store.calendars.find((x) => x.id === el.dataset.cal);
    if (c) c.on = !c.on;
    render();
  },
  "new-calendar": () => go({ sheet: "new-calendar" }),
  "make-calendar": () => {
    const name = document.querySelector("[data-region='name'] input")?.value.trim() || "Untitled";
    const tag = document.querySelector("[data-region='colour'] [aria-checked='true']")?.dataset.tag ?? "violet";
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${store.calendars.length}`;
    store.calendars.push({ id, name, tag, account: "Personal", on: true });
    go({ sheet: null, view: isDesktop() ? state.view : "calendars" });
  },
  pick: (el) => {
    for (const s of el.parentElement.querySelectorAll("[data-action='pick']")) s.setAttribute("aria-checked", String(s === el));
  },
  settings: () => (isDesktop() ? go({ sheet: "settings" }) : go({ view: "settings", event: null, sheet: null })),
  pane: (el) => go({ pane: el.dataset.pane }),
  "week-start": (el) => {
    store.weekStart = Number(el.value);
    render();
  },
  "default-calendar": (el) => {
    store.defaultCal = el.value;
  },
  density: (el) => {
    root.dataset.density = el.value;
    syncControls();
  },
  search: () => go({ view: "search", event: null, sheet: null }),
};

function step(dir) {
  const d = state.date;
  switch (state.view) {
    case "year": return new Date(d.getFullYear() + dir, d.getMonth(), 1);
    case "month": return new Date(d.getFullYear(), d.getMonth() + dir, 1);
    case "week": return addDays(d, 7 * dir);
    default: return addDays(d, dir);
  }
}

function saveDraft() {
  const f = document.querySelector("form[data-screen='event.edit']");
  if (!f) return;
  const data = new FormData(f);
  const day = parseISO(String(data.get("date"))) ?? state.date;
  const [sh, sm] = String(data.get("starts") || "09:00").split(":").map(Number);
  const [eh, em] = String(data.get("ends") || "10:00").split(":").map(Number);
  const allDay = data.get("all-day") === "on";
  // The editor has no end date, so a multi-day event keeps its span.
  const existing = findEvent(state.event);
  const span = existing ? Math.round((startOfDay(existing.end) - startOfDay(existing.start)) / 86400000) : 0;
  const endDay = addDays(day, span);
  const fields = {
    title: String(data.get("title") || "").trim() || "New event",
    cal: String(data.get("calendar") || store.defaultCal),
    place: String(data.get("place") || ""),
    notes: String(data.get("notes") || ""),
    allDay,
    start: allDay ? day : new Date(day.getFullYear(), day.getMonth(), day.getDate(), sh, sm),
    end: allDay ? endDay
      : new Date(endDay.getFullYear(), endDay.getMonth(), endDay.getDate(), eh, em),
  };
  if (!allDay && fields.end <= fields.start) {
    const ends = f.querySelector("input[name='ends']");
    ends.setCustomValidity("Ends must be after Starts.");
    ends.reportValidity();
    ends.addEventListener("input", () => ends.setCustomValidity(""), { once: true });
    return;
  }
  fields.alert = Number(data.get("alert") ?? 10);
  let ev = existing;
  if (ev) Object.assign(ev, fields);
  else {
    ev = { id: `new-${Date.now().toString(36)}`, invitees: [], ...fields };
    store.events.push(ev);
  }
  go({ sheet: null, event: ev.id, date: startOfDay(ev.start) });
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el || !document.getElementById("stage").contains(el)) return;
  const fn = actions[el.dataset.action];
  if (!fn || el.tagName === "SELECT") return;
  e.preventDefault();
  fn(el);
});
document.addEventListener("change", (e) => {
  if (e.target.matches("input[data-setting='time-zones']")) {
    store.timeZones = e.target.checked;
    return;
  }
  const el = e.target.closest("select[data-action]");
  if (el) actions[el.dataset.action]?.(el);
});
document.addEventListener("input", (e) => {
  const el = e.target.closest("input[data-search]");
  if (!el) return;
  state.q = el.value;
  history.replaceState(null, "", href({ q: el.value }));
  const list = document.querySelector("[data-region='results']");
  if (list) list.outerHTML = renderShell.results(state);
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.matches("form[data-screen='event.edit']")) saveDraft();
});
document.addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea, select")) {
    if (e.key === "Escape") actions.back();
    return;
  }
  const mod = e.metaKey || e.ctrlKey;
  const views = { 1: "day", 2: "week", 3: "month", 4: "year" };
  if (mod && views[e.key]) {
    e.preventDefault();
    go({ view: views[e.key], event: null, sheet: null });
  } else if (mod && e.key.toLowerCase() === "n") {
    e.preventDefault();
    actions.new();
  } else if (mod && e.key.toLowerCase() === "t") {
    e.preventDefault();
    actions.today();
  } else if (e.key === "Escape") actions.back();
  else if (e.key === "ArrowLeft") actions.prev();
  else if (e.key === "ArrowRight") actions.next();
});

// ---- render ------------------------------------------------------------

export function render() {
  state = readState();
  if (DESKTOP.has(state.platform) && state.view === "calendars") state.view = "month";
  const stage = document.getElementById("stage");
  stage.innerHTML = renderShell(state);
  syncControls();
  const scroller = stage.querySelector("[data-scroll-to]");
  if (scroller) scroller.scrollTop = Number(scroller.dataset.scrollTo);
  stage.querySelector("[autofocus]")?.focus({ preventScroll: true });
}

applySearchPrefs();
addEventListener("hashchange", render);
render();

export { TAGS };
