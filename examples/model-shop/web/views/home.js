// store.home: the storefront.
import { models, categories } from "../data/catalog.js";
import { header, collectionSwitch, modelCard } from "../ui.js";
import { render as art } from "../art.js";

export function render({ state }) {
  const inCollection = (m) => (m.collection || "tabletop") === state.collection;
  const fresh = models.filter((m) => m.isNew && inCollection(m)).slice(0, 4);
  const hero = state.collection === "print" ? models.find((m) => m.id === "dice-tower") : models.find((m) => m.id === "sunken-crypt");
  const cats = state.collection === "print" ? categories.filter((c) => ["props", "printers"].includes(c.id)) : categories.filter((c) => c.id !== "printers");
  return `${header(state)}
${collectionSwitch(state)}
<main class="page home">
  <section class="hero" aria-label="Featured">
    <div class="hero__art">${art(hero, { big: true })}</div>
    <div class="hero__copy">
      <p class="eyebrow">${state.collection === "print" ? "Print gear of the month" : "New terrain set"}</p>
      <h1 class="hero__title">${state.collection === "print" ? "The Clockwork Dice Tower" : "The Sunken Crypt"}</h1>
      <p class="hero__text">${state.collection === "print" ? "Twelve gears, no supports, prints in one go. Your dice have never fallen so well." : "Eighteen modular tiles, pillars and a flooded altar, pre-supported for resin and tested on filament."}</p>
      <a class="button button--primary" href="#/model/${hero.id}">Shop the ${state.collection === "print" ? "tower" : "set"}</a>
    </div>
  </section>
  <nav class="categories" aria-label="Categories">
    ${cats.map((c) => `<a class="category" href="#/browse?category=${c.id}">${c.label}</a>`).join("")}
  </nav>
  <section class="shelf">
    <div class="shelf__head"><h2>New this week</h2><a href="#/browse?sort=new">See all</a></div>
    <div class="shelf__row">${fresh.map((m) => modelCard(m)).join("")}</div>
  </section>
  <section class="bundle-deal">
    <h2 class="bundle-deal__title">Build a warband · any 5 for $45</h2>
    <p class="bundle-deal__text">Mix sculptors and sets. The saving shows as you pick.</p>
    <a class="button button--primary" href="#/bundle">Start picking</a>
  </section>
</main>
<footer class="site-footer">
  <a href="#/library">Your library</a><a href="#/creator/saltmarsh">Featured sculptor</a><span>Hoardstone is an invented shop: a demo of the uijig suite.</span>
</footer>`;
}
