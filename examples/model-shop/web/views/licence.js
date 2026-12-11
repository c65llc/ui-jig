// model.licence: what a commercial licence allows.
import { byId, models, price } from "../data/catalog.js";

export function render({ params, query }) {
  const m = byId(params.id) || models[0];
  const keep = new URLSearchParams(query); keep.delete("dialog"); keep.set("licence", "personal");
  const use = new URLSearchParams(query); use.delete("dialog"); use.set("licence", "commercial");
  return `<h2 class="dialog__title">Sell prints of this model</h2>
  <p>Sell up to 500 printed copies a year, painted or not, at shows or online. The digital files stay yours alone: no resharing.</p>
  <ul class="ticks"><li>Prints and painted commissions</li><li>Your shop's photos of the prints</li><li>Not the STL files themselves</li></ul>
  <div class="dialog__actions"><a class="button button--quiet" href="#/model/${m.id}?${keep}">Keep personal</a><a class="button button--primary" href="#/model/${m.id}?${use}">Use commercial · $${price(m, "commercial")}</a></div>`;
}
