// Pieces every view uses: the site header, the model card, prices, stars.
import { render as art } from "./art.js";
import { creators, price as priceOf } from "./data/catalog.js";

/** oneOf is value when allowed has it, else the first allowed: query values never reach HTML unchecked. */
export const oneOf = (value, allowed) => (allowed.includes(value) ? value : allowed[0]);

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const money = (n) => `$${n}`;

export function stars(rating, reviews) {
  const full = Math.round(rating);
  return `<span class="rating" aria-label="Rated ${rating} out of 5 from ${reviews} reviews">${[1, 2, 3, 4, 5].map((i) => `<span class="rating__star${i <= full ? " rating__star--on" : ""}">★</span>`).join("")}<span class="rating__count">${rating} · ${reviews}</span></span>`;
}

export function priceTag(m, licence = "personal") {
  const p = priceOf(m, licence);
  return m.was && licence === "personal"
    ? `<span class="price-tag price-tag--sale">${money(p)} <s>${money(m.was)}</s></span>`
    : `<span class="price-tag">${money(p)}</span>`;
}

export function modelCard(m, { picked, pickable } = {}) {
  return `<article class="model-card${picked ? " model-card--picked" : ""}" data-model="${m.id}">
  <a class="model-card__thumb" href="#/model/${m.id}" tabindex="-1" aria-hidden="true">${art(m)}${m.supports ? `<span class="badge model-card__badge">Pre-supported</span>` : ""}${m.isNew ? `<span class="badge badge--new model-card__badge model-card__badge--right">New</span>` : ""}</a>
  <div class="model-card__body">
    <a class="model-card__name" href="#/model/${m.id}">${esc(m.name)}</a>
    <a class="model-card__creator" href="#/creator/${m.creator}">${esc(creators[m.creator].name)}</a>
    <div class="model-card__meta"><span class="rating rating--compact" aria-label="Rated ${m.rating} out of 5 from ${m.reviews} reviews"><span class="rating__star rating__star--on">★</span> ${m.rating} <span class="rating__count">(${m.reviews})</span></span>${priceTag(m)}</div>
    ${pickable ? `<button class="button ${picked ? "button--primary" : "button--quiet"} model-card__pick" data-act="pick" data-id="${m.id}" aria-pressed="${picked}">${picked ? "Picked ✓" : "Pick"}</button>` : ""}
  </div>
</article>`;
}

export function header(state, { q = "" } = {}) {
  const n = state.bag.length;
  return `<header class="site-header">
  <a class="site-header__logo" href="#/" aria-label="Hoardstone home"><span class="site-header__mark" aria-hidden="true">◆</span><span class="site-header__word">Hoardstone</span></a>
  <form class="site-header__search" data-act="search" role="search">
    <input name="q" type="search" value="${esc(q)}" placeholder="Search models, sculptors, games" aria-label="Search models, sculptors, games">
  </form>
  <nav class="site-header__tools" aria-label="Your account">
    <button class="icon-button" data-act="theme" aria-label="${state.theme === "dark" ? "Use light appearance" : "Use dark appearance"}">${state.theme === "dark" ? "☀" : "☾"}</button>
    ${state.signedIn ? `<a class="site-header__link" href="#/library">Library</a>` : `<a class="site-header__link" href="${withOverlay("dialog", "signin")}">Sign in</a>`}
    <a class="button button--quiet site-header__bag" href="${withOverlay("sheet", "bag")}" aria-label="Bag, ${n} item${n === 1 ? "" : "s"}">Bag<span class="site-header__count">${n}</span></a>
  </nav>
</header>`;
}

export function collectionSwitch(state) {
  return `<div class="collection-switch" role="tablist" aria-label="Collection">
  <button role="tab" class="collection-switch__tab" data-act="collection" data-value="tabletop" aria-selected="${state.collection === "tabletop"}">Tabletop</button>
  <button role="tab" class="collection-switch__tab" data-act="collection" data-value="print" aria-selected="${state.collection === "print"}">Print gear</button>
</div>`;
}

// The current route with one overlay added, as a link.
export function withOverlay(kind, value, extra = {}) {
  const [path, query = ""] = location.hash.slice(1).split("?");
  const q = new URLSearchParams(query);
  q.delete("sheet"); q.delete("dialog");
  q.set(kind, value);
  for (const [k, v] of Object.entries(extra)) q.set(k, v);
  return `#${path || "/"}?${q}`;
}
export function withoutOverlay() {
  const [path, query = ""] = location.hash.slice(1).split("?");
  const q = new URLSearchParams(query);
  for (const k of ["sheet", "dialog", "id", "follow"]) q.delete(k);
  const s = q.toString();
  return `#${path || "/"}${s ? `?${s}` : ""}`;
}
