// The platform shells and every view, as HTML strings. Each platform keeps
// its own chrome (window, title bar, app bar, tab bar, sheets) around the
// same views; the views change only where a ruling says the platforms
// differ (docs/design/rulings/).

import {
  DAYS, MONTHS, addDays, calendarOf, eventsOn, findEvent, hourLabel, href, isDesktop, iso, sameDay,
  startOfDay, startOfWeek, store, tagOf, time, weekdayOrder,
} from "./app.js";
import { NOW, TAGS } from "./data.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const VIEW_ORDER = ["day", "week", "month", "year"];
const VIEW_NAME = { day: "Day", week: "Week", month: "Month", year: "Year" };
const FIRST_HOUR = 0, LAST_HOUR = 24, SCROLL_HOUR = 8;

// ---- shared pieces -----------------------------------------------------

// Hours on the clock, not hours elapsed, so blocks stay on the hour grid on
// days when daylight saving starts or ends.
const wallHour = (t) => t.getHours() + t.getMinutes() / 60;

function icon(name) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    search: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16.5 16.5L21 21",
    left: "M15 5l-7 7l7 7",
    right: "M9 5l7 7l-7 7",
    close: "M6 6l12 12M18 6L6 18",
    gear: "M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
    today: "M5 5h14v15H5zM5 9h14M9 3v4M15 3v4M10 13h4v4h-4z",
    list: "M5 7h14M5 12h14M5 17h14",
    sidebar: "M4 5h16v14H4zM9 5v14",
    trash: "M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3",
    pin: "M12 21s-6-6.2-6-11a6 6 0 1 1 12 0c0 4.8-6 11-6 11zM12 8a2 2 0 1 0 0 4a2 2 0 1 0 0-4",
    bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
    people: "M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14c1.8.8 3 2.6 3 4.7",
    note: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
    menu: "M4 7h16M4 12h16M4 17h16",
    calendars: "M4 6h3M4 12h3M4 18h3M10 6h10M10 12h10M10 18h10",
  };
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

const tag = (t, label = "") => `<span class="color-tag" data-tag="${t}"${label ? ` aria-label="${esc(label)}"` : ' aria-hidden="true"'}></span>`;

function button(label, action, { kind = "quiet", region = "", attrs = "", ic = "" } = {}) {
  return `<button type="button" class="button button--${kind}" data-action="${action}"${region ? ` data-region="${region}"` : ""} ${attrs}>${ic ? icon(ic) : ""}<span class="button__label">${esc(label)}</span></button>`;
}

function viewSwitcher(s) {
  const segs = VIEW_ORDER.map((v) =>
    `<button type="button" role="tab" class="view-switcher__segment" aria-selected="${s.view === v}" data-action="view" data-view="${v}">${VIEW_NAME[v]}</button>`).join("");
  return `<div class="view-switcher" role="tablist" aria-label="View" data-region="views" data-widget="view-switcher">${segs}</div>`;
}

function title(s) {
  const d = s.date;
  switch (s.view) {
    case "year": return `${d.getFullYear()}`;
    case "month": return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    case "week": {
      const a = startOfWeek(d), b = addDays(a, 6);
      return a.getMonth() === b.getMonth()
        ? `${MONTHS[a.getMonth()]} ${a.getDate()} – ${b.getDate()}, ${b.getFullYear()}`
        : `${MONTHS[a.getMonth()].slice(0, 3)} ${a.getDate()} – ${MONTHS[b.getMonth()].slice(0, 3)} ${b.getDate()}, ${b.getFullYear()}`;
    }
    case "day": return isDesktop() ? `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
    case "search": return "Search";
    case "calendars": return "Calendars";
    case "settings": return "Settings";
  }
  return "";
}

function dateBadge(day, { selected = false, muted = false, size = "" } = {}) {
  const today = sameDay(day, NOW);
  return `<span class="date-badge${size ? ` date-badge--${size}` : ""}"${today ? ' data-today="true"' : ""}${selected ? ' data-selected="true"' : ""}${muted ? ' data-muted="true"' : ""}>${day.getDate()}</span>`;
}

function chip(ev, s, { compact = false, region = "" } = {}) {
  const t = tagOf(ev);
  const when = ev.allDay ? "All day" : time(ev.start, s.platform);
  return `<button type="button" class="event-chip" data-tag="${t}" data-action="open" data-event="${ev.id}" data-widget="event-chip"${region ? ` data-region="${region}"` : ""} aria-pressed="${s.event === ev.id}" aria-label="${esc(`${ev.title}, ${when}, ${calendarOf(ev).name}`)}">`
    + `<span class="event-chip__title">${esc(ev.title)}</span>${compact ? "" : `<span class="event-chip__time">${esc(when)}</span>`}</button>`;
}

// ---- views -------------------------------------------------------------

function miniMonth(first, s, { region = "", action = "date", view = "month", heat = false } = {}) {
  const start = startOfWeek(first);
  const heads = weekdayOrder().map((i) => `<span class="mini-month__head">${DAYS[i][0]}</span>`).join("");
  let cells = "";
  for (let i = 0; i < 42; i++) {
    const day = addDays(start, i);
    if (i >= 35 && day.getMonth() !== first.getMonth()) break;
    const inMonth = day.getMonth() === first.getMonth();
    const busy = heat && inMonth ? Math.min(eventsOn(day).length, 4) : 0;
    cells += inMonth
      ? `<button type="button" class="mini-month__day" data-action="${action}" data-date="${iso(day)}" data-view="${view}"${busy ? ` data-busy="${busy}"` : ""} aria-label="${DAYS[day.getDay()]} ${day.getDate()} ${MONTHS[day.getMonth()]}">${dateBadge(day, { selected: !heat && sameDay(day, s.date), size: "sm" })}</button>`
      : `<span class="mini-month__day" data-outside="true"></span>`;
  }
  return `<div class="mini-month"${region ? ` data-region="${region}"` : ""}><div class="mini-month__grid">${heads}${cells}</div></div>`;
}

function yearView(s) {
  const y = s.date.getFullYear();
  const months = MONTHS.map((m, i) => {
    const first = new Date(y, i, 1);
    const current = i === NOW.getMonth() && y === NOW.getFullYear();
    return `<section class="year__month" data-region="${m.toLowerCase()}" data-params="month: ${m.toLowerCase()}">`
      + `<button type="button" class="year__name"${current ? ' data-current="true"' : ""} data-action="date" data-date="${iso(first)}" data-view="month">${m}</button>`
      + miniMonth(first, s, { view: "day", heat: true }) + `</section>`;
  }).join("");
  return `<div class="year" data-screen="calendar.year"><div class="year__grid" data-region="months">${months}</div></div>`;
}

function monthView(s) {
  const first = new Date(s.date.getFullYear(), s.date.getMonth(), 1);
  const start = startOfWeek(first);
  const weeks = addDays(start, 35) <= new Date(first.getFullYear(), first.getMonth() + 1, 0) ? 6 : 5;
  const phone = !isDesktop();
  const room = phone ? 0 : s.platform === "windows" ? 3 : 3;
  const heads = weekdayOrder().map((i) => `<div class="month__head" role="columnheader">${phone ? DAYS[i][0] : DAYS[i].slice(0, 3)}</div>`).join("");
  let cells = "";
  for (let i = 0; i < weeks * 7; i++) {
    const day = addDays(start, i);
    const inMonth = day.getMonth() === first.getMonth();
    const evs = eventsOn(day);
    const selected = sameDay(day, s.date);
    let body = "";
    if (phone) {
      const tags = [...new Set(evs.map(tagOf))].slice(0, 3);
      body = `<span class="month__dots">${tags.map((t) => `<span class="month__dot" data-tag="${t}"></span>`).join("")}</span>`;
    } else {
      const shown = evs.length > room ? evs.slice(0, room - 1) : evs;
      body = shown.map((e) => chip(e, s, { compact: true })).join("");
      if (evs.length > shown.length) body += `<button type="button" class="month__more" data-action="date" data-date="${iso(day)}" data-view="day" data-region="more">+${evs.length - shown.length} more</button>`;
    }
    cells += `<div class="month__cell" role="gridcell"${inMonth ? "" : ' data-outside="true"'}${selected ? ' data-selected="true"' : ""}>`
      + `<button type="button" class="month__date" data-action="date" data-date="${iso(day)}" data-view="${phone ? "month" : "day"}" aria-label="${DAYS[day.getDay()]} ${day.getDate()} ${MONTHS[day.getMonth()]}, ${evs.length} events">${dateBadge(day, { selected: phone && selected })}</button>${body}</div>`;
  }
  const grid = `<div class="month__grid" role="grid" data-region="grid" style="--weeks:${weeks}">${heads}${cells}</div>`;
  if (!phone) return `<div class="month" data-screen="calendar.month">${grid}</div>`;
  const agenda = eventsOn(s.date);
  return `<div class="month month--phone" data-screen="calendar.month">${grid}`
    + `<section class="agenda" data-region="agenda" aria-label="The selected day's events"><h2 class="agenda__title">${DAYS[s.date.getDay()]} ${s.date.getDate()} ${MONTHS[s.date.getMonth()]}</h2>`
    + (agenda.length ? agenda.map((e) => chip(e, s)).join("") : `<p class="agenda__empty">Nothing planned</p>`) + `</section></div>`;
}

function hourGrid(days, s, screen) {
  const hourH = "var(--hour-h)";
  const allDay = days.map((d) => `<div class="hours__allday-cell">${eventsOn(d).filter((e) => e.allDay).map((e) => chip(e, s, { compact: true })).join("")}</div>`).join("");
  const hasAllDay = days.some((d) => eventsOn(d).some((e) => e.allDay));
  const heads = days.length > 1
    ? `<div class="hours__heads"><span></span>${days.map((d) => `<button type="button" class="hours__head" data-action="date" data-date="${iso(d)}" data-view="day"><span class="hours__dow">${DAYS[d.getDay()].slice(0, 3)}</span>${dateBadge(d)}</button>`).join("")}</div>`
    : "";
  const labels = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => `<span class="hours__label">${i ? hourLabel(FIRST_HOUR + i) : ""}</span>`).join("");
  const cols = days.map((d) => {
    const evs = eventsOn(d).filter((e) => !e.allDay);
    const lanes = layoutLanes(evs);
    const blocks = evs.map((e) => {
      const st = e.start < startOfDay(d) ? 0 : wallHour(e.start), en = e.end >= addDays(d, 1) ? 24 : wallHour(e.end);
      const { lane, of } = lanes.get(e);
      const short = en - st < 0.75 ? " event-block--short" : "";
      return `<button type="button" class="event-block${short}" data-tag="${tagOf(e)}" data-action="open" data-event="${e.id}" aria-pressed="${s.event === e.id}" style="top:calc(${st - FIRST_HOUR} * ${hourH});height:calc(${Math.max(en - st, 0.25)} * ${hourH} - 2px);left:calc(${lane} / ${of} * 100%);width:calc(100% / ${of} - 2px)"><span class="event-block__title">${esc(e.title)}</span><span class="event-block__time">${time(e.start, s.platform)}</span></button>`;
    }).join("");
    const now = sameDay(d, NOW) ? `<div class="hours__now" data-region="now" style="top:calc(${wallHour(NOW) - FIRST_HOUR} * ${hourH})"></div>` : "";
    return `<div class="hours__col"${sameDay(d, NOW) ? ' data-today="true"' : ""}>${blocks}${now}</div>`;
  }).join("");
  return `<div class="hours" data-screen="${screen}" data-days="${days.length}" style="--days:${days.length}">${heads}`
    + (hasAllDay ? `<div class="hours__allday" data-region="all-day"><span class="hours__label hours__label--allday">all-day</span>${allDay}</div>` : "")
    + `<div class="hours__scroll" data-region="hours" data-scroll-to="__SCROLL__"><div class="hours__body"><div class="hours__labels">${labels}</div><div class="hours__cols">${cols}</div></div></div></div>`;
}

/** layoutLanes puts overlapping events side by side. */
function layoutLanes(evs) {
  const out = new Map();
  let group = [], end = 0;
  const flush = () => {
    const lanes = [];
    for (const e of group) {
      let i = lanes.findIndex((t) => t <= e.start);
      if (i < 0) i = lanes.push(0) - 1;
      lanes[i] = e.end;
      out.set(e, { lane: i, of: 0 });
    }
    for (const e of group) out.get(e).of = lanes.length;
    group = [];
  };
  for (const e of [...evs].sort((a, b) => a.start - b.start)) {
    if (group.length && e.start >= end) flush();
    group.push(e);
    end = Math.max(end, e.end);
  }
  flush();
  return out;
}

function weekView(s) {
  const a = startOfWeek(s.date);
  return hourGrid(Array.from({ length: 7 }, (_, i) => addDays(a, i)), s, "calendar.week");
}

function dayView(s) {
  const strip = isDesktop() ? "" : `<nav class="week-strip" data-region="week-strip" aria-label="This week">${Array.from({ length: 7 }, (_, i) => {
    const d = addDays(startOfWeek(s.date), i);
    return `<button type="button" class="week-strip__day" data-action="date" data-date="${iso(d)}" data-view="day"><span class="hours__dow">${DAYS[d.getDay()][0]}</span>${dateBadge(d, { selected: sameDay(d, s.date) })}</button>`;
  }).join("")}</nav>`;
  return strip + hourGrid([s.date], s, "calendar.day");
}

function results(s) {
  const q = s.q.trim().toLowerCase();
  const hits = q ? store.events.filter((e) => calendarOf(e).on && `${e.title} ${e.place} ${e.notes}`.toLowerCase().includes(q)).sort((a, b) => b.start - a.start).slice(0, 30) : [];
  const body = !q
    ? `<p class="results__empty">Type a title, a place or a word from the notes.</p>`
    : hits.length
      ? hits.map((e) => `<div class="results__row"><span class="results__date">${e.start.getDate()} ${MONTHS[e.start.getMonth()].slice(0, 3)}</span>${chip(e, s)}</div>`).join("")
      : `<p class="results__empty">No events match “${esc(s.q)}”.</p>`;
  return `<section class="results" data-region="results" aria-label="Matching events">${body}</section>`;
}

function searchView(s) {
  return `<div class="search" data-screen="calendar.search"><label class="search-bar" data-region="search" data-widget="search-bar">${icon("search")}<input type="search" data-search placeholder="Search events" value="${esc(s.q)}" aria-label="Search events" autofocus></label>${results(s)}</div>`;
}

function calendarsList(s, { manage = false } = {}) {
  const groups = [...new Set(store.calendars.map((c) => c.account))];
  return groups.map((g) => `<section class="cal-group"><h3 class="cal-group__name">${esc(g)}</h3>`
    + store.calendars.filter((c) => c.account === g).map((c) =>
      `<button type="button" class="sidebar-row" data-action="toggle" data-cal="${c.id}" data-region="${c.id}" data-widget="list-row" aria-pressed="${c.on}">`
      + `<span class="sidebar-row__check" data-tag="${c.tag}" aria-hidden="true"></span>${tag(c.tag)}<span class="sidebar-row__label">${esc(c.name)}</span>`
      + (manage ? `<span class="sidebar-row__count">${store.events.filter((e) => e.cal === c.id).length}</span>` : "") + `</button>`).join("")
    + `</section>`).join("");
}

function calendarsView(s) {
  return `<div class="calendars" data-screen="calendars.manage">${accountHeader()}${calendarsList(s, { manage: true })}`
    + `<div class="calendars__add">${button("Add calendar", "new-calendar", { kind: "primary", region: "add", ic: "plus" })}</div></div>`;
}

function accountHeader() {
  return `<div class="account-header" data-region="account" data-widget="account-header"><span class="account-header__avatar" aria-hidden="true">AR</span><span class="account-header__name">Alex Rivera</span><span class="account-header__sync">Synced just now</span></div>`;
}

function settingsBody(s) {
  return `<div class="settings__body" data-region="general">${accountHeader()}`
    + `<label class="field" data-region="week-starts"><span class="field__label">Start week on</span><select data-action="week-start"><option value="1"${store.weekStart === 1 ? " selected" : ""}>Monday</option><option value="0"${store.weekStart === 0 ? " selected" : ""}>Sunday</option></select></label>`
    + `<label class="field" data-region="default-calendar"><span class="field__label">Default calendar</span><select data-action="default-calendar">${store.calendars.map((c) => `<option value="${c.id}"${store.defaultCal === c.id ? " selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>`
    + `<label class="field" data-region="density"><span class="field__label">Row density</span><select data-action="density">${["compact", "standard", "touch"].map((d) => `<option value="${d}"${(document.documentElement.dataset.density ?? "standard") === d ? " selected" : ""}>${d[0].toUpperCase() + d.slice(1)}</option>`).join("")}</select></label>`
    + `<label class="field field--check" data-region="time-zones"><input type="checkbox" data-setting="time-zones"${store.timeZones ? " checked" : ""}><span class="field__label">Time zone support</span></label></div>`;
}

function settingsView(s) {
  const panes = ["General", "Accounts", "Alerts", "Advanced"];
  return `<div class="settings" data-screen="settings.list"><nav class="settings__panes" data-region="panes">${panes.map((p) => `<button type="button" data-action="pane" data-pane="${p.toLowerCase()}" aria-current="${s.pane === p.toLowerCase()}">${p}</button>`).join("")}</nav>${settingsBody(s)}</div>`;
}

// ---- event detail and edit ---------------------------------------------

function whenText(e, s) {
  const day = `${DAYS[e.start.getDay()].slice(0, 3)} ${e.start.getDate()} ${MONTHS[e.start.getMonth()]}`;
  if (e.allDay) {
    return sameDay(e.start, e.end) ? `${day} · All day` : `${day} – ${e.end.getDate()} ${MONTHS[e.end.getMonth()]} · All day`;
  }
  return `${day} · ${time(e.start, s.platform)} – ${time(e.end, s.platform)}`;
}

function detail(e, s, { inspector = false } = {}) {
  const c = calendarOf(e);
  const rows = [
    e.place && `<div class="detail__row" data-region="place">${icon("pin")}<span>${esc(e.place)}</span></div>`,
    e.invitees.length && `<div class="detail__row" data-region="invitees">${icon("people")}<span>${e.invitees.map(esc).join(", ")}</span></div>`,
    `<div class="detail__row" data-region="alert">${icon("bell")}<span>${e.alert === 0 ? "No alert" : e.alert === 60 ? "Alert 1 hour before" : `Alert ${e.alert} minutes before`}</span></div>`,
    e.series && `<div class="detail__row">${icon("today")}<span>Repeats ${e.series === "standup" ? "every weekday" : "every Monday and Thursday"}</span></div>`,
    e.notes && `<div class="detail__row" data-region="notes">${icon("note")}<span>${esc(e.notes)}</span></div>`,
  ].filter(Boolean).join("");
  const actionsRow = inspector
    ? `<footer class="detail__footer" data-region="footer">${button("Delete event", "ask-delete", { kind: "danger", region: "delete" })}${button("Edit", "edit", { kind: "secondary", region: "edit" })}</footer>`
    : `<footer class="detail__footer" data-region="footer">${button("Delete event", "ask-delete", { kind: "danger", region: "delete" })}</footer>`;
  return `<article class="detail${inspector ? " detail--inspector" : ""}" data-screen="event.detail" aria-label="${esc(e.title)}">`
    + `<header class="detail__summary" data-region="summary"><span class="detail__bar" data-tag="${c.tag}"></span><h2 class="detail__title" data-region="title">${esc(e.title)}</h2>`
    + `<p class="detail__when" data-region="when">${whenText(e, s)}</p><p class="detail__cal" data-region="calendar">${tag(c.tag)}${esc(c.name)}</p></header>`
    + rows + actionsRow + `</article>`;
}

function editForm(s) {
  const e = findEvent(s.event);
  const day = e ? e.start : s.date;
  const hm = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const start = e ? hm(e.start) : "09:00", end = e ? hm(e.end) : "10:00";
  const heading = e ? "Edit event" : "New event";
  const save = e ? "Done" : "Add";
  const bar = {
    macos: "",
    ios: `<header class="sheet__bar" data-region="app-bar">${button("Cancel", "back", { region: "cancel" })}<h2 class="sheet__title" data-region="heading">${heading}</h2>${button(save, "save", { kind: "text-strong", region: "save" })}</header>`,
    android: `<header class="sheet__bar sheet__bar--android" data-region="app-bar"><button type="button" class="icon-button" data-action="back" data-region="cancel" aria-label="Close">${icon("close")}</button><h2 class="sheet__title" data-region="heading">${heading}</h2>${button("Save", "save", { kind: "text-strong", region: "save" })}</header>`,
    windows: `<header class="sheet__bar sheet__bar--plain"><h2 class="sheet__title" data-region="heading">${heading}</h2></header>`,
  }[s.platform];
  const foot = s.platform === "macos" || s.platform === "windows"
    ? `<footer class="sheet__foot">${button("Cancel", "back", { kind: "secondary", region: "cancel" })}${button(save, "save", { kind: "primary", region: "save" })}</footer>`
    : "";
  const calOptions = store.calendars.map((c) => `<option value="${c.id}"${(e?.cal ?? store.defaultCal) === c.id ? " selected" : ""}>${esc(c.name)}</option>`).join("");
  return `<form class="edit" data-screen="event.edit" autocomplete="off">${bar}${s.platform === "macos" ? `<h2 class="sheet__title sheet__title--mac" data-region="heading">${heading}</h2>` : ""}<div class="edit__fields" data-region="form">`
    + `<label class="field field--title" data-region="title"><span class="field__label">Title</span><input name="title" value="${esc(e?.title ?? "")}" placeholder="Title" autofocus></label>`
    + `<label class="field" data-region="place"><span class="field__label">Location or video call</span><input name="place" value="${esc(e?.place ?? "")}" placeholder="Location or video call"></label>`
    + `<label class="field field--check" data-region="all-day"><input type="checkbox" name="all-day"${e?.allDay ? " checked" : ""}><span class="field__label">All day</span></label>`
    + `<div class="date-time-field" data-region="starts" data-widget="date-time-field"><span class="field__label">Starts</span><input type="date" name="date" value="${iso(day)}" aria-label="Date"><input type="time" name="starts" value="${start}" aria-label="Starts"></div>`
    + `<div class="date-time-field" data-region="ends" data-widget="date-time-field"><span class="field__label">Ends</span><input type="time" name="ends" value="${end}" aria-label="Ends"></div>`
    + `<label class="field" data-region="calendar"><span class="field__label">Calendar</span><select name="calendar">${calOptions}</select></label>`
    + `<label class="field" data-region="alert"><span class="field__label">Alert</span><select name="alert">${[[0, "None"], [5, "5 minutes before"], [10, "10 minutes before"], [60, "1 hour before"]].map(([v, l]) => `<option value="${v}"${(e?.alert ?? 10) === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>`
    + `<label class="field field--notes" data-region="notes"><span class="field__label">Notes</span><textarea name="notes" rows="3" placeholder="Notes">${esc(e?.notes ?? "")}</textarea></label>`
    + `</div>${foot}</form>`;
}

function deleteDialog(s) {
  const e = findEvent(s.event);
  if (!e) return "";
  const repeating = Boolean(e.series);
  const q = repeating ? `Delete “${esc(e.title)}”?` : `Delete “${esc(e.title)}”?`;
  const body = repeating ? "This is a repeating event." : "This can’t be undone.";
  const choices = repeating
    ? button("Delete this event only", "delete", { kind: "secondary", region: "this-only", attrs: 'data-scope="this"' })
      + button("Delete all future events", "delete", { kind: "danger", region: "all-future", attrs: 'data-scope="future"' })
    : button("Delete event", "delete", { kind: "danger", region: "this-only", attrs: 'data-scope="one"' });
  return `<div class="dialog dialog--${s.platform}" role="alertdialog" aria-modal="true" aria-labelledby="delete-q" data-screen="event.delete">`
    + `<h2 class="dialog__title" id="delete-q" data-region="question">${q}</h2><p class="dialog__body" data-region="detail">${body}</p>`
    + `<div class="dialog__choices" data-region="choices">${choices}${button("Cancel", "back", { kind: "secondary", region: "cancel" })}</div></div>`;
}

function newCalendarDialog(s) {
  const swatches = TAGS.map((t, i) => `<button type="button" class="swatch" data-action="pick" data-tag="${t}" role="radio" aria-checked="${i === 4}" aria-label="${t}">${tag(t)}</button>`).join("");
  return `<div class="dialog dialog--${s.platform} dialog--form" role="dialog" aria-modal="true" aria-labelledby="new-cal" data-screen="calendars.new">`
    + `<h2 class="dialog__title" id="new-cal" data-region="heading">New calendar</h2>`
    + `<label class="field" data-region="name"><span class="field__label">Name</span><input value="Garden" autofocus></label>`
    + `<div class="color-picker" role="radiogroup" aria-label="Colour" data-region="colour" data-widget="color-picker">${swatches}</div>`
    + `<div class="dialog__choices dialog__choices--row" data-region="buttons">${button("Cancel", "back", { kind: "secondary", region: "cancel" })}${button("Create", "make-calendar", { kind: "primary", region: "create" })}</div></div>`;
}

function settingsWindow(s) {
  const panes = [["general", "General"], ["accounts", "Accounts"], ["alerts", "Alerts"], ["advanced", "Advanced"]];
  const mac = s.platform === "macos";
  return `<div class="prefs prefs--${s.platform}" role="dialog" aria-modal="true" aria-label="Settings" data-screen="settings.window">`
    + `<header class="prefs__titlebar">${mac ? trafficLights("back") : ""}<span class="prefs__title">Settings</span>${mac ? "" : `<button type="button" class="win-caption win-caption--close" data-action="back" aria-label="Close">${icon("close")}</button>`}</header>`
    + `<nav class="prefs__panes" data-region="panes">${panes.map(([id, label]) => `<button type="button" data-action="pane" data-pane="${id}" aria-current="${s.pane === id}">${icon(id === "general" ? "gear" : id === "accounts" ? "people" : id === "alerts" ? "bell" : "list")}<span>${label}</span></button>`).join("")}</nav>`
    + settingsBody(s) + `</div>`;
}

function trafficLights(action = "") {
  return `<span class="traffic" aria-hidden="${action ? "false" : "true"}"><button type="button" class="traffic__light" data-light="close"${action ? ` data-action="${action}" aria-label="Close"` : ' tabindex="-1"'}></button><span class="traffic__light" data-light="min"></span><span class="traffic__light" data-light="max"></span></span>`;
}

// ---- shells ------------------------------------------------------------

function mainView(s) {
  let html;
  switch (s.view) {
    case "year": html = yearView(s); break;
    case "week": html = weekView(s); break;
    case "day": html = dayView(s); break;
    case "search": html = searchView(s); break;
    case "calendars": html = calendarsView(s); break;
    case "settings": html = settingsView(s); break;
    default: html = monthView(s);
  }
  const top = (SCROLL_HOUR - 0.4) * hourPx();
  return html.replace("__SCROLL__", String(top));
}

function hourPx() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--hour-h").trim();
  return parseFloat(v) || 48;
}

function overlay(s) {
  if (s.sheet === "edit") return `<div class="scrim" data-action="back"></div><div class="sheet sheet--${s.platform}">${editForm(s)}</div>`;
  if (s.sheet === "delete") return `<div class="scrim" data-action="back"></div>${deleteDialog(s)}`;
  if (s.sheet === "new-calendar") return `<div class="scrim" data-action="back"></div>${newCalendarDialog(s)}`;
  if (s.sheet === "settings" && isDesktop()) return `<div class="scrim scrim--clear" data-action="back"></div>${settingsWindow(s)}`;
  return "";
}

function sidebar(s) {
  const first = new Date(s.date.getFullYear(), s.date.getMonth(), 1);
  return `<aside class="sidebar" data-region="side" data-widget="calendar-sidebar" aria-label="Calendars">`
    + `<div class="sidebar__month"><div class="sidebar__month-head"><span>${MONTHS[first.getMonth()]} ${first.getFullYear()}</span></div>${miniMonth(first, s, { region: "mini-month", view: s.view === "year" ? "month" : s.view })}</div>`
    + `<div class="sidebar__list">${calendarsList(s)}</div>`
    + `<div class="sidebar__foot">${button("Add calendar", "new-calendar", { region: "new-calendar", ic: "plus" })}${button("Settings", "settings", { region: "settings", ic: "gear" })}</div></aside>`;
}

function macShell(s) {
  const e = findEvent(s.event);
  const showInspector = e && ["day", "week", "month", "year", "search"].includes(s.view);
  return `<div class="window window--macos" data-platform-shell="macos">`
    + `<header class="toolbar toolbar--macos" data-region="toolbar">${trafficLights()}`
    + `<div class="toolbar__nav">${button("", "prev", { ic: "left", attrs: 'aria-label="Previous"' })}${button("Today", "today", { kind: "secondary", region: "today" })}${button("", "next", { ic: "right", attrs: 'aria-label="Next"' })}</div>`
    + `<h1 class="toolbar__title" data-region="title">${title(s)}</h1>${viewSwitcher(s)}`
    + `<div class="toolbar__end">${button("", "search", { region: "search", ic: "search", attrs: 'aria-label="Search"' })}${button("", "new", { kind: "secondary", region: "add", ic: "plus", attrs: 'aria-label="New event"' })}</div></header>`
    + `<div class="window__body${showInspector ? " window__body--inspector" : ""}">${sidebar(s)}<main class="content" data-region="window">${mainView(s)}</main>`
    + (showInspector ? `<aside class="inspector" data-region="inspector" aria-label="Event">${button("", "close", { ic: "close", attrs: 'aria-label="Close" class="inspector__close"' })}${detail(e, s, { inspector: true })}</aside>` : "")
    + `</div>${overlay(s)}</div>`;
}

function winShell(s) {
  const e = findEvent(s.event);
  const showInspector = e && ["day", "week", "month", "year", "search"].includes(s.view);
  return `<div class="window window--windows" data-platform-shell="windows">`
    + `<header class="titlebar"><span class="titlebar__app">${icon("today")}Almanac Calendar</span><span class="titlebar__caps"><span class="win-caption">—</span><span class="win-caption">▢</span><span class="win-caption win-caption--close">${icon("close")}</span></span></header>`
    + `<div class="commandbar" data-region="toolbar">${button("New event", "new", { kind: "primary", region: "add", ic: "plus" })}`
    + `<span class="commandbar__sep"></span>${button("Today", "today", { region: "today", ic: "today" })}${button("", "prev", { ic: "left", attrs: 'aria-label="Previous"' })}${button("", "next", { ic: "right", attrs: 'aria-label="Next"' })}`
    + `<h1 class="toolbar__title" data-region="title">${title(s)}</h1>${viewSwitcher(s)}${button("", "search", { region: "search", ic: "search", attrs: 'aria-label="Search"' })}</div>`
    + `<div class="window__body${showInspector ? " window__body--inspector" : ""}">${sidebar(s)}<main class="content" data-region="window">${mainView(s)}</main>`
    + (showInspector ? `<aside class="inspector" data-region="inspector" aria-label="Event">${button("", "close", { ic: "close", attrs: 'aria-label="Close" class="inspector__close"' })}${detail(e, s, { inspector: true })}</aside>` : "")
    + `</div>${overlay(s)}</div>`;
}

function statusBar(platform) {
  return `<div class="statusbar statusbar--${platform}" aria-hidden="true"><span>${platform === "ios" ? "9:41" : "10:24"}</span><span class="statusbar__icons"><span class="statusbar__signal"></span><span class="statusbar__battery"></span></span></div>`;
}

function phoneTabs(s) {
  const tabs = [["today", "Today", "day", "today"], ["calendars", "Calendars", "calendars", "calendars"], ["search", "Search", "search", "search"], ["settings", "Settings", "settings", "gear"]];
  return `<nav class="tabs tabs--${s.platform}" data-region="tabs" data-widget="phone-tabs" aria-label="Tabs">${tabs.map(([id, label, view, ic]) =>
    `<button type="button" class="tabs__tab" data-action="${id === "today" ? "date" : "view"}" data-view="${view}"${id === "today" ? ` data-date="${iso(NOW)}"` : ""} aria-current="${(s.view === view && (view !== "day" || sameDay(s.date, NOW)))}">${icon(ic)}<span>${label}</span></button>`).join("")}</nav>`;
}

function phoneShell(s) {
  const e = findEvent(s.event);
  const pushed = e && !s.sheet || (e && s.sheet === "delete");
  const ios = s.platform === "ios";
  const calendarView = ["year", "month", "week", "day"].includes(s.view);
  let header, body;
  if (pushed) {
    header = ios
      ? `<header class="navbar navbar--ios" data-region="app-bar">${button(VIEW_NAME[s.view] ?? "Back", "close", { region: "back", ic: "left" })}<span></span>${button("Edit", "edit", { kind: "text-strong", region: "edit" })}</header>`
      : `<header class="appbar" data-region="app-bar"><button type="button" class="icon-button" data-action="close" data-region="back" aria-label="Back">${icon("left")}</button><span class="appbar__title"></span>${button("Edit", "edit", { region: "edit" })}</header>`;
    body = detail(e, s);
  } else if (ios) {
    header = `<header class="navbar navbar--ios" data-region="app-bar">`
      + (calendarView && s.view !== "year" ? button(s.view === "month" ? `${s.date.getFullYear()}` : MONTHS[s.date.getMonth()], "view", { region: "back", ic: "left", attrs: `data-view="${s.view === "month" ? "year" : "month"}"` }) : "<span></span>")
      + `<span></span><span class="navbar__end">${calendarView ? button("", "search", { ic: "search", region: "search", attrs: 'aria-label="Search"' }) + button("", "new", { ic: "plus", region: "add", attrs: 'aria-label="New event"' }) : ""}</span></header>`
      + `<h1 class="large-title" data-region="title">${title(s)}</h1>` + (calendarView ? viewSwitcher(s) : "");
    body = mainView(s);
  } else {
    header = `<header class="appbar" data-region="app-bar"><button type="button" class="icon-button" aria-label="Menu" data-action="view" data-view="calendars">${icon("menu")}</button><h1 class="appbar__title" data-region="title">${title(s)}</h1>`
      + `${button("", "today", { ic: "today", region: "today", attrs: 'aria-label="Today"' })}${button("", "search", { ic: "search", region: "search", attrs: 'aria-label="Search"' })}</header>` + (calendarView ? viewSwitcher(s) : "");
    body = mainView(s);
  }
  const fab = !ios && calendarView && !pushed ? `<button type="button" class="fab" data-action="new" data-region="add" aria-label="New event">${icon("plus")}</button>` : "";
  return `<div class="phone phone--${s.platform}" data-platform-shell="${s.platform}">${statusBar(s.platform)}${header}<main class="phone__content" data-region="window">${body}</main>${fab}${pushed ? "" : phoneTabs(s)}`
    + (ios ? `<span class="phone__home" aria-hidden="true"></span>` : `<span class="phone__gesture" aria-hidden="true"></span>`) + `${overlay(s)}</div>`;
}

export function renderShell(s) {
  const shell = s.platform === "macos" ? macShell(s) : s.platform === "windows" ? winShell(s) : phoneShell(s);
  return `<div class="device device--${isDesktop() ? "desktop" : "phone"}" data-platform="${s.platform}">${shell}</div>`
    + `<p class="stage__caption">${caption(s)}</p>`;
}
renderShell.results = results;

function caption(s) {
  const p = { macos: "macOS", ios: "iOS", android: "Android", windows: "Windows" }[s.platform];
  return `${p} · <code>${s.sheet === "edit" ? "event.edit" : s.sheet === "delete" ? "event.delete" : s.sheet === "new-calendar" ? "calendars.new" : s.sheet === "settings" ? "settings.window" : s.event && !isDesktop() ? "event.detail" : `calendar.${s.view}`.replace("calendar.calendars", "calendars.manage").replace("calendar.settings", "settings.list")}</code> · <a href="${href({ view: "month", event: null, sheet: null, date: startOfDay(NOW) }, s)}">Reset to today</a>`;
}

