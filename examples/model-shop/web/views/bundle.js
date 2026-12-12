// bundle.builder: any five models for $45.
import { models, byId } from "../data/catalog.js";
import { header, modelCard, esc } from "../ui.js";

export const BUNDLE_SIZE = 5, BUNDLE_PRICE = 45;

/** taken says a model can't go in a new bundle: it is owned, or already in the bag, alone or in a bundle. */
export const taken = (state, id) =>
  state.owned.includes(id) || state.bag.some((l) => l.id === id || (l.bundle || []).includes(id));

/** bundleCost is what a full bundle of ids costs: $45, or less when the models cost less on their own. */
export const bundleCost = (ids) => {
  const full = ids.map(byId).filter(Boolean).reduce((s, m) => s + m.price, 0);
  return { full, cost: Math.min(BUNDLE_PRICE, full) };
};

export function render({ state }) {
  const picks = state.bundle.map(byId).filter(Boolean);
  const { full, cost } = bundleCost(state.bundle);
  const saving = picks.length === BUNDLE_SIZE ? full - cost : 0;
  const pool = models.filter((m) => m.cat === "minis" || m.cat === "terrain" || m.cat === "props").filter((m) => !m.collection && !taken(state, m.id));
  return `${header(state)}
<main class="page bundle">
  <aside class="bundle__summary" aria-label="Your warband">
    <p class="eyebrow">Bundle</p>
    <h1>Build a warband</h1>
    <p>Any ${BUNDLE_SIZE} for $${BUNDLE_PRICE}</p>
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${BUNDLE_SIZE}" aria-valuenow="${picks.length}"><span style="width:${(picks.length / BUNDLE_SIZE) * 100}%"></span></div>
    <p class="progress__label" aria-live="polite">${picks.length} of ${BUNDLE_SIZE} picked${saving > 0 ? ` · saving $${saving}` : ""}</p>
    <ol class="bundle__list">${picks.map((m) => `<li>${esc(m.name)}<span>$${m.price}</span></li>`).join("")}</ol>
    <div class="bundle__total"><span>$${picks.length === BUNDLE_SIZE ? cost : full}</span>${saving > 0 ? `<s>$${full}</s>` : ""}</div>
    <button class="button button--primary button--block" data-act="add-bundle"${picks.length === BUNDLE_SIZE ? "" : " disabled"}>Add warband</button>
  </aside>
  <div class="grid bundle__picks">${pool.map((m) => modelCard(m, { pickable: true, picked: state.bundle.includes(m.id) })).join("")}</div>
</main>`;
}
