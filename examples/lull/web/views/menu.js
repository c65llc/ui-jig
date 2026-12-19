// session.menu: a small dialog from a long press on a session card.
import { SESSIONS } from "./today.js";

export function render({ query }) {
  const s = SESSIONS.find((x) => x.id === query.get("pattern")) ?? SESSIONS[0];
  return `<h2 class="dialog__title">${s.name}</h2>
  <div class="menu">
    <a class="menu__item" href="#/breathe?pattern=${s.id}&minutes=${s.minutes}">Start now</a>
    <a class="menu__item" href="#/?sheet=setup&pattern=${s.id}">Change pattern</a>
    <button class="menu__item" data-act="dismiss">Close</button>
  </div>`;
}
