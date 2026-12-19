// history.list: past sessions, newest first. Swipe a row left, or tap its
// Options button, to reveal Delete with a small bounce on the reveal token.
import { esc, onSwipe } from "../ui.js";

const PATTERN = { box: "Box breathing", steady: "Steady", "wind-down": "Wind down" };
const when = (at) => new Date(at).toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" });

export function render({ state }) {
  const rows = state.history;
  return `<div class="history" data-state="${rows.length ? "filled" : "empty"}">
    <header class="page-head"><a class="link page-head__back" href="#/">Back</a><h1>History</h1></header>
    ${rows.length ? `<ul class="entries">${rows.map((h, i) => `<li class="entry" data-index="${i}">
      <button class="entry__delete" data-act="delete" tabindex="-1">Delete</button>
      <div class="entry__row" data-motion-token="reveal">
        <span class="entry__text"><strong>${esc(PATTERN[h.pattern] ?? h.pattern)} · ${h.minutes} min</strong><span>${when(h.at)} · ${h.breaths} breaths</span></span>
        <button class="entry__more link" data-act="options" aria-expanded="false" aria-label="Options">⋯</button>
      </div></li>`).join("")}</ul>` : `<p class="empty">No sessions yet. Your first one will show up here.</p>`}
  </div>`;
}

export function mount(el, ctx) {
  const reveal = (row, open) => {
    row.classList.toggle("is-revealed", open);
    row.querySelector("[data-act=options]").setAttribute("aria-expanded", String(open));
    row.parentElement.querySelector("[data-act=delete]").tabIndex = open ? 0 : -1;
  };
  el.querySelectorAll(".entry__row").forEach((row) => onSwipe(row, { left: () => reveal(row, true), right: () => reveal(row, false) }));
  el.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    const entry = e.target.closest(".entry");
    if (act === "options") { const row = entry.querySelector(".entry__row"); reveal(row, !row.classList.contains("is-revealed")); }
    if (act === "delete") {
      const i = Number(entry.dataset.index);
      ctx.update((s) => ({ history: s.history.filter((_, n) => n !== i) }));
      ctx.redraw();
    }
  }, { signal: ctx.signal });
}
