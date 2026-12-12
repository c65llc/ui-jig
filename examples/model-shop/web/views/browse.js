// catalog.browse: the catalog, with the filter rail on wide screens.
import { models, categories, creators } from "../data/catalog.js";
import { header, collectionSwitch, modelCard, esc } from "../ui.js";
import { filterGroups } from "./filters.js";

export function matches(m, q) {
  if (q.get("category") && m.cat !== q.get("category")) return false;
  if (q.get("scale") && m.scale !== q.get("scale")) return false;
  if (q.get("supports") === "1" && !m.supports) return false;
  if (q.get("printer") && m.printer !== q.get("printer")) return false;
  if (q.get("max") && m.price > Number(q.get("max"))) return false;
  const text = (q.get("q") || "").toLowerCase();
  if (text && !`${m.name} ${creators[m.creator]?.name || m.creator} ${m.game} ${m.set || ""}`.toLowerCase().includes(text)) return false;
  return true;
}

/**
 * results is what the catalog lists: the shop's collection, unless the
 * shopper asked for a category or searched, which reach the whole catalog
 * (Printer upgrades from the tabletop storefront still finds them).
 */
export function results(q, state) {
  const wide = q.get("category") || q.get("q");
  return models.filter((m) => (wide || (m.collection || "tabletop") === state.collection) && matches(m, q));
}

const chipLabels = { scale: (v) => v, supports: () => "Pre-supported", printer: (v) => v, max: (v) => `Under $${v}`, q: (v) => `“${v}”`, category: (v) => categories.find((c) => c.id === v)?.label || v };

export function render({ query }) {
  const state = arguments[0].state;
  let list = results(query, state);
  const sort = query.get("sort") || "new";
  if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === "price") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "new") list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  const active = [...query.entries()].filter(([k]) => chipLabels[k]);
  const nFilters = active.filter(([k]) => k !== "category" && k !== "q").length;
  return `${header(state, { q: query.get("q") || "" })}
${collectionSwitch(state)}
<main class="page browse">
  <aside class="filter-rail" aria-label="Filters">${filterGroups(query)}</aside>
  <div class="browse__main">
    <div class="toolbar">
      <span class="toolbar__count" aria-live="polite">${list.length} model${list.length === 1 ? "" : "s"}</span>
      <a class="button button--quiet toolbar__filters" href="#/browse?${withSheet(query)}">Filters${nFilters ? ` · ${nFilters}` : ""}</a>
      <label class="toolbar__sort">Sort <select data-act="sort" aria-label="Sort">
        ${[["new", "Newest"], ["rating", "Best rated"], ["price", "Price"]].map(([v, l]) => `<option value="${v}"${v === sort ? " selected" : ""}>${l}</option>`).join("")}
      </select></label>
    </div>
    ${active.length ? `<div class="chips">${active.map(([k, v]) => `<button class="chip" data-act="unfilter" data-key="${k}">${esc(chipLabels[k](v))} <span aria-hidden="true">×</span><span class="visually-hidden">Remove</span></button>`).join("")}</div>` : ""}
    ${list.length ? `<div class="grid">${list.map((m) => modelCard(m)).join("")}</div>`
      : `<div class="empty"><p>No models match. Clear a filter?</p><a class="button button--quiet" href="#/browse">Clear all</a></div>`}
  </div>
</main>`;
}

function withSheet(query) {
  const q = new URLSearchParams(query);
  q.set("sheet", "filters");
  return q.toString();
}
