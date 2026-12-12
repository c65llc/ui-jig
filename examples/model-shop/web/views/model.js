// model.detail: renders, the buy box and the details in tabs.
import { byId, creators, files, printSettings, reviews, models, price } from "../data/catalog.js";
import { header, modelCard, stars, priceTag, esc, oneOf, withOverlay } from "../ui.js";
import { render as art } from "../art.js";

export function render({ state, params, query }) {
  const m = byId(params.id) || models[0];
  const line = state.bag.find((l) => l.id === m.id);
  // With no licence chosen in the link, show the one already in the bag.
  const licence = oneOf(query.get("licence") || line?.licence, ["personal", "commercial"]);
  const tab = query.get("tab") || "about";
  const inBag = state.bag.some((l) => l.id === m.id);
  const owned = state.owned.includes(m.id);
  const more = models.filter((x) => x.id !== m.id && (x.creator === m.creator)).slice(0, 4);
  const tabs = [["about", "About"], ["print", "Print settings"], ["files", "Files"], ["reviews", `Reviews · ${m.reviews}`]];
  const panel = {
    about: `<p>${esc(m.name)} is a ${m.scale} ${m.cat === "minis" ? "miniature" : "piece"} for ${m.game.toLowerCase()} games${m.set ? `, part of the ${m.set} set` : ""}. ${m.supports ? "Comes pre-supported for resin, with unsupported files for filament." : "Designed to print without supports."}</p>`,
    print: `<dl class="specs">${printSettings(m).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`,
    files: `<ul class="files">${files(m).map(([f, t, s]) => `<li><span class="files__name">${f}</span><span class="badge">${t}</span><span class="files__size">${s}</span></li>`).join("")}</ul>`,
    reviews: `<ul class="reviews">${reviews.map((r) => `<li class="review">${stars(r.stars, 1).replace(/<span class="rating__count">.*?<\/span>/, "")}<p>${esc(r.text)}</p><span class="review__who">${esc(r.who)}</span></li>`).join("")}</ul>`,
  }[tab];
  const q = (k, v) => { const s = new URLSearchParams(query); s.set(k, v); return `#/model/${m.id}?${s}`; };
  return `${header(state)}
<main class="page model">
  <div class="model__top">
    <section class="model__media" aria-label="Renders">
      <div class="gallery" data-gallery>${[0, 1, 2].map((i) => `<figure class="gallery__slide gallery__slide--${i}">${art({ ...m, hue: m.hue + i * 25 }, { big: true, label: `${m.name}, render ${i + 1}` })}</figure>`).join("")}</div>
      <div class="gallery__dots" aria-hidden="true"><span class="on"></span><span></span><span></span></div>
      <a class="button button--quiet model__spin" href="${withOverlay("sheet", "viewer")}">⟳ Spin in 3D</a>
    </section>
    <section class="model__buy" aria-label="Buy">
      <p class="eyebrow">${m.set ? `${esc(m.set)} · ` : ""}${m.scale}</p>
      <h1 class="model__name">${esc(m.name)}</h1>
      <a class="model__creator" href="#/creator/${m.creator}">by ${esc(creators[m.creator].name)}</a>
      ${stars(m.rating, m.reviews)}
      <div class="buy-box">
        <div class="buy-box__price">${priceTag(m, licence)} <span class="buy-box__licence">${licence} licence</span></div>
        <div class="segmented" role="radiogroup" aria-label="Licence">
          <a role="radio" aria-checked="${licence === "personal"}" href="${q("licence", "personal")}">Personal</a>
          <a role="radio" aria-checked="${licence === "commercial"}" href="${licence === "commercial" ? q("licence", "commercial") : withOverlay("dialog", "licence")}">Commercial</a>
        </div>
        ${owned ? `<a class="button button--primary button--block" href="#/library?dialog=download&id=${m.id}">Download your files</a>`
          : `<button class="button button--primary button--block" data-act="add" data-id="${m.id}" data-licence="${licence}">${!inBag ? "Add to bag" : line.licence === licence ? "In your bag ✓" : `Change to ${licence}`}</button>`}
        <ul class="buy-box__perks"><li>Instant download · STL, 3MF</li><li>${m.supports ? "Pre-supported and unsupported" : "Prints without supports"}</li><li>Free updates from the sculptor</li></ul>
      </div>
    </section>
  </div>
  <section class="tabs">
    <div class="tabs__list" role="tablist">${tabs.map(([id, l]) => `<a role="tab" class="tabs__tab" aria-selected="${id === tab}" href="${q("tab", id)}">${l}</a>`).join("")}</div>
    <div class="tabs__panel" role="tabpanel">${panel}</div>
  </section>
  ${more.length ? `<section class="shelf"><div class="shelf__head"><h2>More from ${esc(creators[m.creator].name)}</h2></div><div class="shelf__row">${more.map((x) => modelCard(x)).join("")}</div></section>` : ""}
</main>
<div class="buy-bar">${priceTag(m, licence)}${owned ? `<a class="button button--primary" href="#/library?dialog=download&id=${m.id}">Download</a>`
  : `<button class="button button--primary" data-act="add" data-id="${m.id}" data-licence="${licence}">${!inBag ? "Add to bag" : line.licence === licence ? "In bag ✓" : `Change to ${licence}`}</button>`}</div>`;
}

export const priceFor = price;
