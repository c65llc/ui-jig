// account.download: choose the variant and format to download.
import { byId, models } from "../data/catalog.js";
import { esc, withoutOverlay } from "../ui.js";

export function render({ query }) {
  const m = byId(query.get("id")) || models[0];
  return `<h2 class="dialog__title">${esc(m.name)}</h2>
  <fieldset class="choice"><legend>Version</legend>
    <label class="option"><input type="radio" name="variant" checked> Pre-supported</label>
    <label class="option"><input type="radio" name="variant"> Unsupported</label>
  </fieldset>
  <fieldset class="choice"><legend>Format</legend>
    <label class="option"><input type="radio" name="format" checked> STL</label>
    <label class="option"><input type="radio" name="format"> 3MF</label>
    <label class="option"><input type="radio" name="format"> OBJ</label>
  </fieldset>
  <div class="dialog__actions"><a class="button button--quiet" href="${withoutOverlay()}">Cancel</a><button class="button button--primary" data-act="download">Download · 84 MB</button></div>`;
}
