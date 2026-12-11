// bundle.builder: any five models for $45.
import { models, byId } from "../data/catalog.js";
import { header, modelCard, esc } from "../ui.js";

export const BUNDLE_SIZE = 5, BUNDLE_PRICE = 45;

export function render({ state }) {
  const picks = state.bundle.map(byId).filter(Boolean);
  const full = picks.reduce((s, m) => s + m.price, 0);
  const saving = picks.length === BUNDLE_SIZE ? full - BUNDLE_PRICE : 0;
  const pool = models.filter((m) => m.cat === "minis" || m.cat === "terrain" || m.cat === "props").filter((m) => !m.collection);
  return `${header(state)}
<main class="page bundle">
  <aside class="bundle__summary" aria-label="Your warband">
    <p class="eyebrow">Bundle</p>
    <h1>Build a warband</h1>
    <p>Any ${BUNDLE_SIZE} for $${BUNDLE_PRICE}</p>
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${BUNDLE_SIZE}" aria-valuenow="${picks.length}"><span style="width:${(picks.length / BUNDLE_SIZE) * 100}%"></span></div>
    <p class="progress__label" aria-live="polite">${picks.length} of ${BUNDLE_SIZE} picked${picks.length === BUNDLE_SIZE ? ` · saving $${saving}` : ""}</p>
    <ol class="bundle__list">${picks.map((m) => `<li>${esc(m.name)}<span>$${m.price}</span></li>`).join("")}</ol>
    <div class="bundle__total"><span>$${picks.length === BUNDLE_SIZE ? BUNDLE_PRICE : full}</span>${picks.length === BUNDLE_SIZE ? `<s>$${full}</s>` : ""}</div>
    <button class="button button--primary button--block" data-act="add-bundle"${picks.length === BUNDLE_SIZE ? "" : " disabled"}>Add warband</button>
  </aside>
  <div class="grid bundle__picks">${pool.map((m) => modelCard(m, { pickable: true, picked: state.bundle.includes(m.id) })).join("")}</div>
</main>`;
}
