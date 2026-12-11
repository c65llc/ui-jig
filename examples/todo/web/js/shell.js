// The platform shells and every view of Almanac Tasks, as HTML strings.
// The views are the same everywhere; where a ruling says the platforms
// differ (where a task is added, where its details open, how a delete is
// confirmed), the shell decides.

import { NOW, findTask, href, isDesktop, isSmart, listOf, sameDay, store, tasksIn } from "./app.js";
import { SMART, TAGS } from "./data.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function icon(name) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16.5 16.5L21 21",
    left: "M15 5l-7 7l7 7",
    close: "M6 6l12 12M18 6L6 18",
    gear: "M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
    sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    star: "M12 3.5l2.6 5.3l5.9.9l-4.3 4.1l1 5.8L12 16.9l-5.2 2.7l1-5.8l-4.3-4.1l5.9-.9z",
    calendar: "M5 5h14v15H5zM5 9h14M9 3v4M15 3v4",
    home: "M4 11l8-7l8 7M6 10v10h12V10",
    list: "M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01",
    bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
    note: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
    trash: "M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3",
    pencil: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
    menu: "M4 7h16M4 12h16M4 17h16",
    chevron: "M9 6l6 6l-6 6",
    down: "M6 9l6 6l6-6",
    people: "M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6",
  };
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

function button(label, action, { kind = "quiet", region = "", attrs = "", ic = "" } = {}) {
  return `<button type="button" class="button button--${kind}" data-action="${action}"${region ? ` data-region="${region}"` : ""} ${attrs}>${ic ? icon(ic) : ""}<span class="button__label">${esc(label)}</span></button>`;
}

const tag = (t) => `<span class="color-tag" data-tag="${t}" aria-hidden="true"></span>`;

function listName(id) {
  return SMART.find((s) => s.id === id)?.name ?? listOf(id)?.name ?? "List";
}
function listTag(id) {
  return listOf(id)?.tag ?? (id === "my-day" ? "amber" : id === "important" ? "coral" : id === "planned" ? "teal" : "sky");
}

function dueText(t) {
  if (!t.due) return "";
  if (sameDay(t.due, NOW)) return "Today";
  const tomorrow = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + 1);
  if (sameDay(t.due, tomorrow)) return "Tomorrow";
  return `${DAYS[t.due.getDay()].slice(0, 3)} ${t.due.getDate()} ${MONTHS[t.due.getMonth()]}`;
}
const overdue = (t) => t.due && !t.done && t.due < new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());

// ---- pieces ------------------------------------------------------------

function taskRow(t, s, { showList = false } = {}) {
  const meta = [
    showList || isSmart(s.list) ? listOf(t.list)?.name : "",
    t.myDay && s.list !== "my-day" ? "My Day" : "",
    t.steps.length ? `${t.steps.filter((x) => x.done).length} of ${t.steps.length}` : "",
    dueText(t),
    t.notes ? "Note" : "",
  ].filter(Boolean);
  return `<div class="task-row" data-widget="task-row" data-task-row="${t.id}" aria-current="${s.task === t.id}"${t.done ? ' data-done="true"' : ""}>`
    + `<button type="button" class="checkbox" role="checkbox" aria-checked="${t.done}" data-action="check" data-task="${t.id}" data-region="check" aria-label="Complete ${esc(t.title)}"></button>`
    + `<button type="button" class="task-row__body" data-action="open" data-task="${t.id}"><span class="task-row__title" data-region="title">${esc(t.title)}</span>`
    + (meta.length ? `<span class="task-row__meta" data-region="meta"${overdue(t) ? ' data-overdue="true"' : ""}>${meta.map(esc).join(" · ")}</span>` : "") + `</button>`
    + `<button type="button" class="star" data-action="star" data-task="${t.id}" data-region="star" aria-pressed="${t.important}" aria-label="Important">${icon("star")}</button></div>`;
}

function listRow(id, s, { region = id } = {}) {
  const smart = SMART.find((x) => x.id === id);
  const l = listOf(id);
  const count = tasksIn(id).open.length;
  return `<button type="button" class="sidebar-row" data-action="list" data-list="${id}" data-region="${region}" data-widget="list-row" aria-current="${s.view === "list" && s.list === id}">`
    + (smart ? `<span class="sidebar-row__glyph" data-tag="${listTag(id)}">${icon(smart.icon)}</span>` : `<span class="sidebar-row__glyph" data-tag="${l.tag}">${icon("list")}</span>`)
    + `<span class="sidebar-row__label">${esc(smart?.name ?? l.name)}</span><span class="sidebar-row__count">${count || ""}</span></button>`;
}

function accountHeader() {
  return `<div class="account-header" data-region="account" data-widget="account-header"><span class="account-header__avatar" aria-hidden="true">AR</span><span class="account-header__name">Alex Rivera</span><span class="account-header__sync">Synced just now</span></div>`;
}

function listsNav(s) {
  const groups = [...new Set(store.lists.map((l) => l.group))];
  return `<nav class="lists-nav" aria-label="Lists"><div class="lists-nav__smart">${SMART.map((x) => listRow(x.id, s)).join("")}</div><hr class="lists-nav__rule">`
    + groups.map((g) => (g ? `<p class="lists-nav__group">${esc(g)}</p>` : "") + store.lists.filter((l) => l.group === g).map((l) => listRow(l.id, s)).join("")).join("")
    + `</nav>`;
}

function addBar(s) {
  return `<form class="add-task" data-form="add" data-region="add" data-widget="add-task-bar">${icon("plus")}<input placeholder="Add a task" aria-label="Add a task to ${esc(listName(s.list))}"></form>`;
}

// ---- views -------------------------------------------------------------

function listView(s) {
  const { open, done } = tasksIn(s.list);
  const shown = store.showCompleted.has(s.list);
  const topAdd = isDesktop();
  const heading = s.list === "my-day"
    ? `<p class="list__date">${DAYS[NOW.getDay()]}, ${NOW.getDate()} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][NOW.getMonth()]}</p>` : "";
  return `<section class="list" data-screen="list.tasks" data-tag="${listTag(s.list)}">`
    + (isDesktop() ? `<header class="list__header" data-region="header"><h1 class="list__title" data-region="title">${esc(listName(s.list))}</h1>`
      + `${button("", "search", { region: "search", ic: "search", attrs: 'aria-label="Search"' })}${isSmart(s.list) ? "" : button("", "rename", { region: "rename", ic: "pencil", attrs: 'aria-label="Rename list"' })}</header>${heading}` : heading)
    + (topAdd ? addBar(s) : "")
    + `<div class="list__tasks" data-region="open" role="list">${open.length ? open.map((t) => taskRow(t, s)).join("") : `<p class="list__empty">${s.list === "my-day" ? "Focus on your day. Add tasks from any list with Add to My Day." : "Nothing to do. Add a task."}</p>`}</div>`
    + (done.length ? `<button type="button" class="list__completed" data-action="completed" data-region="completed" aria-expanded="${shown}">${icon(shown ? "down" : "chevron")}Completed <span>${done.length}</span></button>`
      + (shown ? `<div class="list__tasks list__tasks--done" role="list">${done.map((t) => taskRow(t, s)).join("")}</div>` : "") : "")
    + `</section>`;
}

function homeView(s) {
  return `<div class="home" data-screen="lists.home">${accountHeader()}`
    + `<button type="button" class="search-bar search-bar--button" data-action="search" data-region="search" data-widget="search-bar">${icon("search")}<span>Search</span></button>`
    + listsNav(s) + `</div>`;
}

function results(s) {
  const q = s.q.trim().toLowerCase();
  const hits = q ? store.tasks.filter((t) => `${t.title} ${t.notes} ${t.steps.map((x) => x.t).join(" ")}`.toLowerCase().includes(q)) : [];
  const body = !q ? `<p class="list__empty">Search titles, steps and notes in every list.</p>`
    : hits.length ? hits.map((t) => taskRow(t, s, { showList: true })).join("") : `<p class="list__empty">No tasks match “${esc(s.q)}”.</p>`;
  return `<section class="list__tasks" data-region="results" aria-label="Matching tasks">${body}</section>`;
}

function searchView(s) {
  return `<div class="search" data-screen="tasks.search"><label class="search-bar" data-region="search" data-widget="search-bar">${icon("search")}<input type="search" data-search placeholder="Search tasks" value="${esc(s.q)}" aria-label="Search tasks" autofocus></label>${results(s)}</div>`;
}

function settingsBody() {
  const density = document.documentElement.dataset.density ?? "standard";
  const hidden = store.showCompleted.size === 0;
  return `<div class="settings__body" data-region="general">${accountHeader()}`
    + `<label class="field field--check" data-region="add-to-top"><input type="checkbox" data-action="add-on-top"${store.addOnTop ? " checked" : ""}><span class="field__label">Add new tasks on top</span></label>`
    + `<label class="field field--check" data-region="hide-completed"><input type="checkbox" data-action="hide-completed"${hidden ? " checked" : ""}><span class="field__label">Hide completed tasks</span></label>`
    + `<label class="field field--check" data-region="sound"><input type="checkbox" data-action="sound"${store.sound ? " checked" : ""}><span class="field__label">Completion sound</span></label>`
    + `<label class="field" data-region="density"><span class="field__label">Row density</span><select data-action="density">${["compact", "standard", "touch"].map((d) => `<option value="${d}"${density === d ? " selected" : ""}>${d[0].toUpperCase() + d.slice(1)}</option>`).join("")}</select></label></div>`;
}

function settingsView() {
  return `<div class="settings" data-screen="settings.list">${settingsBody()}</div>`;
}

function detail(t, s, { pane = false } = {}) {
  const l = listOf(t.list);
  const steps = t.steps.map((x, i) => `<div class="step"><button type="button" class="checkbox checkbox--sm" role="checkbox" aria-checked="${x.done}" data-action="step" data-step="${i}" aria-label="${esc(x.t)}"></button><span${x.done ? ' data-done="true"' : ""}>${esc(x.t)}</span></div>`).join("");
  return `<article class="detail${pane ? " detail--pane" : ""}" data-screen="task.detail" data-tag="${l?.tag ?? "sky"}">`
    + `<div class="detail__summary" data-region="summary"><button type="button" class="checkbox" role="checkbox" aria-checked="${t.done}" data-action="check" data-task="${t.id}" data-region="check" aria-label="Complete"></button>`
    + `<h2 class="detail__title" data-region="title"${t.done ? ' data-done="true"' : ""}>${esc(t.title)}</h2>`
    + `<button type="button" class="star" data-action="star" data-task="${t.id}" data-region="star" aria-pressed="${t.important}" aria-label="Important">${icon("star")}</button></div>`
    + `<p class="detail__list">${tag(l?.tag ?? "sky")}${esc(l?.name ?? "")}</p>`
    + `<section class="detail__card" data-region="steps">${steps}<form class="step step--add" data-form="step">${icon("plus")}<input placeholder="${t.steps.length ? "Next step" : "Add a step"}" aria-label="Add a step"></form></section>`
    + `<div class="detail__card"><button type="button" class="detail__action" data-action="my-day" data-region="my-day" aria-pressed="${t.myDay}">${icon("sun")}<span>${t.myDay ? "Added to My Day" : "Add to My Day"}</span></button></div>`
    + `<div class="detail__card"><div class="detail__action" data-region="remind">${icon("bell")}<span>${t.remind ? `Remind me at ${esc(t.remind)}` : "Remind me"}</span></div>`
    + `<div class="detail__action" data-region="due" data-widget="date-time-field"${overdue(t) ? ' data-overdue="true"' : ""}>${icon("calendar")}<span>${t.due ? `Due ${dueText(t)}` : "Add due date"}</span></div></div>`
    + `<label class="detail__card detail__notes" data-region="notes"><span class="field__label">Notes</span><textarea rows="4" placeholder="Add a note" data-notes>${esc(t.notes)}</textarea></label>`
    + `<footer class="detail__footer" data-region="footer"><span class="detail__created" data-region="created">Created ${sameDay(t.created, NOW) ? "today" : `${DAYS[t.created.getDay()].slice(0, 3)} ${t.created.getDate()} ${MONTHS[t.created.getMonth()]}`}</span>`
    + `<button type="button" class="icon-button icon-button--danger" data-action="ask-delete" data-region="delete" aria-label="Delete task">${icon("trash")}</button></footer></article>`;
}

function deleteDialog(s) {
  const t = findTask(s.task);
  if (!t) return "";
  const what = [t.steps.length && `its ${t.steps.length === 1 ? "step" : `${["", "", "two", "three", "four"][t.steps.length] ?? t.steps.length} steps`}`, t.notes && "notes"].filter(Boolean).join(" and ");
  return `<div class="scrim" data-action="back"></div><div class="dialog dialog--${s.platform}" role="alertdialog" aria-modal="true" aria-labelledby="del-q" data-screen="task.delete">`
    + `<h2 class="dialog__title" id="del-q" data-region="question">Delete “${esc(t.title)}”?</h2><p class="dialog__body" data-region="detail">${what ? `${what[0].toUpperCase()}${what.slice(1)} go too.` : "It can’t be undone."}</p>`
    + `<div class="dialog__choices dialog__choices--row" data-region="choices">${button("Cancel", "back", { kind: "secondary", region: "cancel" })}${button("Delete task", "delete", { kind: "danger", region: "delete" })}</div></div>`;
}

function listDialog(s) {
  const rename = s.sheet === "rename" && listOf(s.list);
  const l = rename ? listOf(s.list) : null;
  const pickTag = l?.tag ?? "teal";
  const swatches = TAGS.map((t) => `<button type="button" class="swatch" data-action="pick" data-tag="${t}" role="radio" aria-checked="${t === pickTag}" aria-label="${t}">${tag(t)}</button>`).join("");
  return `<div class="scrim" data-action="back"></div><div class="dialog dialog--${s.platform} dialog--form" role="dialog" aria-modal="true" aria-labelledby="new-list" data-screen="list.new">`
    + `<h2 class="dialog__title" id="new-list" data-region="heading">${rename ? "Rename list" : "New list"}</h2>`
    + `<label class="field" data-region="name"><span class="field__label">Name</span><input value="${esc(l?.name ?? "Weekend projects")}" autofocus></label>`
    + `<div class="color-picker" role="radiogroup" aria-label="Colour" data-region="colour" data-widget="color-picker">${swatches}</div>`
    + `<div class="dialog__choices dialog__choices--row" data-region="buttons">${button("Cancel", "back", { kind: "secondary", region: "cancel" })}${button(rename ? "Save" : "Create list", "make-list", { kind: "primary", region: "create" })}</div></div>`;
}

function settingsWindow(s) {
  const mac = s.platform === "macos";
  const panes = [["general", "General", "gear"], ["accounts", "Accounts", "people"], ["smart", "Smart lists", "sun"]];
  return `<div class="scrim scrim--clear" data-action="back"></div><div class="prefs prefs--${s.platform}" role="dialog" aria-modal="true" aria-label="Settings" data-screen="settings.window">`
    + `<header class="prefs__titlebar">${mac ? traffic("back") : ""}<span class="prefs__title">Settings</span>${mac ? "" : `<button type="button" class="win-caption win-caption--close" data-action="back" aria-label="Close">${icon("close")}</button>`}</header>`
    + `<nav class="prefs__panes" data-region="panes">${panes.map(([id, label, ic]) => `<button type="button" data-action="pane" data-pane="${id}" aria-current="${s.pane === id}">${icon(ic)}<span>${label}</span></button>`).join("")}</nav>`
    + settingsBody() + `</div>`;
}

function traffic(action = "") {
  return `<span class="traffic"><button type="button" class="traffic__light" data-light="close"${action ? ` data-action="${action}" aria-label="Close"` : ' tabindex="-1" aria-hidden="true"'}></button><span class="traffic__light" data-light="min"></span><span class="traffic__light" data-light="max"></span></span>`;
}

function overlay(s) {
  if (s.sheet === "delete") return deleteDialog(s);
  if (s.sheet === "new-list" || s.sheet === "rename") return listDialog(s);
  if (s.sheet === "settings" && isDesktop()) return settingsWindow(s);
  return "";
}

function toast(s) {
  if (!store.toast) return "";
  return `<div class="toast toast--${s.platform}" role="status"><span>${esc(store.toast.text)}</span>${store.toast.undo ? button("Undo", "undo", { kind: "text-strong" }) : ""}</div>`;
}

// ---- shells ------------------------------------------------------------

function mainView(s) {
  if (s.view === "search") return searchView(s);
  if (s.view === "settings") return settingsView(s);
  if (s.view === "lists") return homeView(s);
  return listView(s);
}

function sidebar(s) {
  return `<aside class="sidebar" data-region="side" data-widget="lists-sidebar" aria-label="Lists">${accountHeader()}`
    + `<button type="button" class="search-bar search-bar--button" data-action="search" data-region="search">${icon("search")}<span>Search</span></button>`
    + `<div class="sidebar__list">${listsNav(s)}</div>`
    + `<div class="sidebar__foot">${button("New list", "new-list", { region: "new-list", ic: "plus" })}${button("", "settings", { region: "settings", ic: "gear", attrs: 'aria-label="Settings"' })}</div></aside>`;
}

function desktopShell(s) {
  const t = findTask(s.task);
  const mac = s.platform === "macos";
  const top = mac
    ? `<header class="toolbar toolbar--macos toolbar--slim">${traffic()}<span class="toolbar__app">Almanac Tasks</span></header>`
    : `<header class="titlebar"><span class="titlebar__app">${icon("list")}Almanac Tasks</span><span class="titlebar__caps"><span class="win-caption">—</span><span class="win-caption">▢</span><span class="win-caption win-caption--close">${icon("close")}</span></span></header>`;
  return `<div class="window window--${s.platform}" data-platform-shell="${s.platform}">${top}`
    + `<div class="window__body${t ? " window__body--inspector" : ""}" data-region="window">${sidebar(s)}<main class="content" data-region="main">${mainView(s)}</main>`
    + (t ? `<aside class="inspector" data-region="detail" aria-label="Task">${button("", "close", { ic: "close", attrs: 'aria-label="Close" class="inspector__close"' })}${detail(t, s, { pane: true })}</aside>` : "")
    + `</div>${overlay(s)}${toast(s)}</div>`;
}

function statusBar(platform) {
  return `<div class="statusbar statusbar--${platform}" aria-hidden="true"><span>${platform === "ios" ? "9:41" : "10:24"}</span><span class="statusbar__icons"><span class="statusbar__signal"></span><span class="statusbar__battery"></span></span></div>`;
}

function phoneShell(s) {
  const t = findTask(s.task);
  const ios = s.platform === "ios";
  let header, body, foot = "";
  if (t) {
    header = ios
      ? `<header class="navbar navbar--ios" data-region="app-bar">${button(listName(s.list), "close", { region: "back", ic: "left" })}<span></span><span></span></header>`
      : `<header class="appbar" data-region="app-bar"><button type="button" class="icon-button" data-action="close" data-region="back" aria-label="Back">${icon("left")}</button><span class="appbar__title"></span></header>`;
    body = detail(t, s);
  } else if (s.view === "lists") {
    header = ios
      ? `<header class="navbar navbar--ios"><span></span><span></span><span class="navbar__end">${button("", "settings", { region: "settings", ic: "gear", attrs: 'aria-label="Settings"' })}</span></header><h1 class="large-title">Lists</h1>`
      : `<header class="appbar"><h1 class="appbar__title">Lists</h1>${button("", "settings", { region: "settings", ic: "gear", attrs: 'aria-label="Settings"' })}</header>`;
    body = mainView(s);
    foot = `<footer class="phone__foot" data-region="footer">${button("New list", "new-list", { region: "new-list", ic: "plus", kind: ios ? "quiet" : "primary" })}</footer>`;
  } else {
    const titleText = s.view === "list" ? listName(s.list) : s.view === "search" ? "Search" : "Settings";
    header = ios
      ? `<header class="navbar navbar--ios" data-region="app-bar">${button("Lists", "home", { region: "back", ic: "left" })}<span></span><span class="navbar__end">${s.view === "list" && !isSmart(s.list) ? button("", "rename", { region: "rename", ic: "pencil", attrs: 'aria-label="Rename list"' }) : ""}</span></header>`
        + `<h1 class="large-title" data-tag="${listTag(s.list)}"${s.view === "list" ? ' data-tinted="true"' : ""}>${esc(titleText)}</h1>`
      : `<header class="appbar" data-region="app-bar"><button type="button" class="icon-button" data-action="home" data-region="back" aria-label="Back">${icon("left")}</button><h1 class="appbar__title" data-tag="${listTag(s.list)}"${s.view === "list" ? ' data-tinted="true"' : ""}>${esc(titleText)}</h1>`
        + (s.view === "list" && !isSmart(s.list) ? button("", "rename", { region: "rename", ic: "pencil", attrs: 'aria-label="Rename list"' }) : "") + `</header>`;
    body = mainView(s);
    if (s.view === "list") foot = `<footer class="phone__foot phone__foot--add">${addBar(s)}</footer>`;
  }
  return `<div class="phone phone--${s.platform}" data-platform-shell="${s.platform}">${statusBar(s.platform)}${header}<main class="phone__content" data-region="window">${body}</main>${foot}`
    + `<span class="${ios ? "phone__home" : "phone__gesture"}" aria-hidden="true"></span>${overlay(s)}${toast(s)}</div>`;
}

export function renderShell(s) {
  const shell = isDesktop() ? desktopShell(s) : phoneShell(s);
  return `<div class="device device--${isDesktop() ? "desktop" : "phone"}" data-platform="${s.platform}">${shell}</div><p class="stage__caption">${caption(s)}</p>`;
}
renderShell.results = results;

function caption(s) {
  const p = { macos: "macOS", ios: "iOS", android: "Android", windows: "Windows" }[s.platform];
  const screen = s.sheet === "delete" ? "task.delete" : s.sheet === "new-list" || s.sheet === "rename" ? "list.new" : s.sheet === "settings" ? "settings.window"
    : s.task && !isDesktop() ? "task.detail" : { lists: "lists.home", list: "list.tasks", search: "tasks.search", settings: "settings.list" }[s.view];
  return `${p} · <code>${screen}</code> · <a href="${href({ view: isDesktop() ? "list" : "lists", list: "my-day", task: null, sheet: null, q: "" }, s)}">Start over</a>`;
}
