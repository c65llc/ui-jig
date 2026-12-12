// creator.profile: a sculptor's shop front.
import { creators, models } from "../data/catalog.js";
import { header, modelCard, esc, oneOf } from "../ui.js";
import { render as art } from "../art.js";

export function render({ state, params, query }) {
  const id = creators[params.id] ? params.id : "saltmarsh";
  const c = creators[id];
  const theirs = models.filter((m) => m.creator === id);
  const following = state.following.includes(id);
  const tab = oneOf(query.get("tab"), ["all", "upcoming"]);
  return `${header(state)}
<main class="page creator">
  <section class="creator__banner">
    <div class="creator__cover">${art(theirs[0], { big: true, label: `${c.name} cover art` })}</div>
    <div class="creator__identity"><span class="creator__avatar" aria-hidden="true">${esc(c.name[0])}</span><h1>${esc(c.name)}</h1></div>
  </section>
  <div class="creator__bar">
    <p class="creator__stats">${c.followers} followers · ${c.models} models</p>
    <button class="button ${following ? "button--quiet" : "button--primary"}" data-act="follow" data-id="${id}">${following ? "Following ✓" : "Follow"}</button>
  </div>
  <p class="creator__blurb">${esc(c.blurb)}</p>
  <div class="tabs__list" role="tablist"><a role="tab" class="tabs__tab" aria-selected="${tab === "all"}" href="#/creator/${id}">All models</a><a role="tab" class="tabs__tab" aria-selected="${tab === "upcoming"}" href="#/creator/${id}?tab=upcoming">Upcoming</a></div>
  ${tab === "all" ? `<div class="grid">${theirs.map((m) => modelCard(m)).join("")}</div>` : `<div class="empty"><p>Next drop: <strong>${esc(c.next)}</strong></p><p>Follow to hear the day it lands.</p></div>`}
</main>`;
}
