// cart.bag: the bag, in a sheet over whatever page is open.
import { byId, price } from "../data/catalog.js";
import { render as art } from "../art.js";
import { esc, withoutOverlay } from "../ui.js";
import { BUNDLE_PRICE } from "./bundle.js";

export function totals(state) {
  let sub = 0, saving = 0;
  for (const l of state.bag) {
    if (l.bundle) { const full = l.bundle.map(byId).reduce((s, m) => s + m.price, 0); sub += full; saving += full - BUNDLE_PRICE; }
    else sub += price(byId(l.id), l.licence);
  }
  return { sub, saving, total: sub - saving };
}

export function render({ state }) {
  const { sub, saving, total } = totals(state);
  const lines = state.bag.map((l, i) => {
    if (l.bundle) return `<li class="bag-line"><div class="bag-line__thumb bag-line__thumb--stack">${l.bundle.slice(0, 3).map((id) => art(byId(id))).join("")}</div><div class="bag-line__text"><strong>Warband bundle</strong><span>${l.bundle.length} models</span></div><span class="price-tag">$${BUNDLE_PRICE}</span><button class="link" data-act="remove" data-index="${i}" aria-label="Remove warband bundle">Remove</button></li>`;
    const m = byId(l.id);
    return `<li class="bag-line"><div class="bag-line__thumb">${art(m)}</div><div class="bag-line__text"><strong>${esc(m.name)}</strong><span>${l.licence} licence</span></div><span class="price-tag">$${price(m, l.licence)}</span><button class="link" data-act="remove" data-index="${i}" aria-label="Remove ${esc(m.name)}">Remove</button></li>`;
  });
  return `<div class="sheet__bar"><h2 class="sheet__title">Your bag · ${state.bag.length}</h2><a class="link" href="${withoutOverlay()}">Close</a></div>
  <div class="sheet__body">
  ${lines.length ? `<ul class="bag-lines">${lines.join("")}</ul>
    <dl class="totals"><div><dt>Subtotal</dt><dd>$${sub}</dd></div>${saving ? `<div class="totals__saving"><dt>Bundle saving</dt><dd>−$${saving}</dd></div>` : ""}</dl>`
    : `<div class="empty"><p>Your bag is empty. The crypt awaits.</p><a class="button button--quiet" href="#/browse">Browse models</a></div>`}
  </div>
  ${lines.length ? `<div class="sheet__footer"><a class="button button--primary button--block" href="#/checkout">Check out · $${total}</a></div>` : ""}`;
}
