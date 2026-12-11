// account.library: everything the buyer owns.
import { byId, creators } from "../data/catalog.js";
import { header, esc, withOverlay } from "../ui.js";
import { render as art } from "../art.js";

export function render({ state }) {
  const owned = state.owned.map(byId).filter(Boolean);
  return `${header(state)}
<main class="page library">
  <h1>Your library · ${owned.length} model${owned.length === 1 ? "" : "s"}</h1>
  ${owned.length ? `<ul class="library__list">${owned.map((m) => `<li class="library__item">
    <div class="library__thumb">${art(m)}</div>
    <div class="library__text"><strong>${esc(m.name)}</strong><span>${esc(creators[m.creator].name)} · bought today</span></div>
    <a class="button button--quiet" href="${withOverlay("dialog", "download", { id: m.id })}">Download</a>
  </li>`).join("")}</ul>`
    : `<div class="empty"><p>Nothing here yet. Your first model is a click away.</p><a class="button button--primary" href="#/browse">Browse models</a></div>`}
</main>`;
}
