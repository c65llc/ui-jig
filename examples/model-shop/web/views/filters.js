// catalog.filters: on a phone, the filter groups in a sheet over the
// results; on a wide screen the same groups render in the rail.
import { models } from "../data/catalog.js";
import { matches } from "./browse.js";

const radio = (name, value, label, q) => `<label class="option"><input type="radio" name="${name}" value="${value}" data-act="filter"${(q.get(name) || "") === value ? " checked" : ""}> ${label}</label>`;

export function filterGroups(q) {
  const open = (k) => (q.get(k) ? " open" : "");
  const max = Math.min(40, Math.max(4, Math.round(Number(q.get("max")) || 40)));
  return `<details class="filter-group" open><summary>Category</summary>
    ${radio("category", "", "Everything", q)}${radio("category", "minis", "Miniatures", q)}${radio("category", "terrain", "Terrain", q)}${radio("category", "props", "Props", q)}
  </details>
  <details class="filter-group"${open("scale") || " open"}><summary>Scale</summary>
    ${radio("scale", "", "Any", q)}${radio("scale", "28 mm", "28 mm", q)}${radio("scale", "32 mm", "32 mm", q)}${radio("scale", "75 mm", "75 mm", q)}
  </details>
  <details class="filter-group"${open("printer")}><summary>Printer</summary>
    ${radio("printer", "", "Either", q)}${radio("printer", "Resin", "Resin", q)}${radio("printer", "Filament", "Filament", q)}
    <label class="option"><input type="checkbox" name="supports" value="1" data-act="filter"${q.get("supports") === "1" ? " checked" : ""}> Pre-supported only</label>
  </details>
  <details class="filter-group"${open("max")}><summary>Price</summary>
    <label class="option option--range">Up to <output>$${max}</output><input type="range" name="max" min="4" max="40" step="1" value="${max}" data-act="filter"></label>
  </details>`;
}

export function render({ query }) {
  const n = models.filter((m) => matches(m, query)).length;
  const reset = new URLSearchParams(query); for (const k of ["scale", "supports", "printer", "max", "category"]) reset.delete(k);
  const apply = new URLSearchParams(query); apply.delete("sheet");
  return `<div class="sheet__bar"><a class="link" href="#/browse?${reset}">Reset</a><h2 class="sheet__title">Filters</h2><a class="link" href="#/browse?${apply}" aria-label="Close filters">Close</a></div>
  <div class="sheet__body">${filterGroups(query)}</div>
  <div class="sheet__footer"><a class="button button--primary button--block" href="#/browse?${apply}">Show ${n} model${n === 1 ? "" : "s"}</a></div>`;
}
