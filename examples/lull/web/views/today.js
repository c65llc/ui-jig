// today.home: the sessions to pick from. Fresh until there is a session in
// history, then practised, with the streak. Tap a card for the set-up sheet;
// long-press it, or tap More, for the session menu.
import { esc, onLongPress } from "../ui.js";

export const SESSIONS = [
  { id: "box", name: "Box breathing", detail: "4 · 4 · 4", minutes: 3 },
  { id: "steady", name: "Steady", detail: "4 · 6 · 4", minutes: 5 },
  { id: "wind-down", name: "Wind down", detail: "Slow exhale", minutes: 5 },
];

export function streak(history) {
  const days = new Set(history.map((h) => new Date(h.at).toDateString()));
  let n = 0;
  for (let d = new Date(); days.has(d.toDateString()) || (n === 0 && days.has(new Date(d - 864e5).toDateString())); d = new Date(d - 864e5)) if (days.has(d.toDateString())) n++;
  return n;
}

export function render({ state }) {
  const practised = state.history.length > 0;
  const n = streak(state.history);
  return `<div class="today" data-state="${practised ? "practised" : "fresh"}">
    <header class="page-head"><h1>Today</h1></header>
    ${practised ? `<p class="banner">${n > 1 ? `${n}-day streak` : `${state.history.length} session${state.history.length > 1 ? "s" : ""} so far`}. Keep it going.</p>` : `<p class="hint">Pick a session to begin.</p>`}
    <ul class="sessions">
      ${SESSIONS.map((s) => `<li class="session-card session-card--${s.id}" data-id="${s.id}" data-motion-token="fade">
        <a class="session-card__main" href="#/?sheet=setup&pattern=${s.id}"><strong>${esc(s.name)}</strong><span>${s.detail} · ${s.minutes} min</span></a>
        <a class="session-card__more" href="#/?dialog=menu&pattern=${s.id}" aria-label="More for ${esc(s.name)}">⋯</a>
      </li>`).join("")}
    </ul>
    <nav class="tabs" aria-label="Sections"><a class="tabs__item is-current" href="#/" aria-current="page">Today</a><a class="tabs__item" href="#/history">History</a><a class="tabs__item" href="#/settings">Settings</a></nav>
  </div>`;
}

export function mount(el, ctx) {
  el.querySelectorAll(".session-card").forEach((card) => onLongPress(card, () => ctx.go(`#/?dialog=menu&pattern=${card.dataset.id}`)));
}

// Opening or closing a sheet over Today changes nothing on the page itself.
export function patch() {}
