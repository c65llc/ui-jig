// model.viewer: a turntable you can drag, with painted, grey and supports
// modes, a slice line and a 32 mm reference.
import { byId, models } from "../data/catalog.js";
import { render as art } from "../art.js";
import { esc, oneOf, withoutOverlay } from "../ui.js";

export function render({ params, query }) {
  const m = byId(params.id) || models[0];
  const mode = oneOf(query.get("mode"), ["painted", "grey", "supports"]);
  return `<div class="sheet__bar"><h2 class="sheet__title">${esc(m.name)}</h2><a class="link" href="${withoutOverlay()}">Done</a></div>
  <div class="viewer" data-viewer data-mode="${mode}">
    <div class="viewer__stage" data-stage>
      <div class="viewer__turntable" data-turntable>${art(m, { big: true })}</div>
      <svg class="viewer__supports" viewBox="0 0 200 180" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<line x1="${60 + i * 10}" y1="178" x2="${64 + i * 9}" y2="${140 - (i % 3) * 14}"/>`).join("")}</svg>
      <div class="viewer__slice" data-slice></div>
      <div class="viewer__ref" aria-label="A 32 millimetre reference"><span></span>32 mm</div>
      <div class="viewer__modes" role="radiogroup" aria-label="View">
        ${[["painted", "Painted"], ["grey", "Grey"], ["supports", "Supports"]].map(([v, l]) => `<button role="radio" aria-checked="${mode === v}" data-act="view-mode" data-value="${v}">${l}</button>`).join("")}
      </div>
    </div>
    <div class="viewer__controls">
      <button class="icon-button viewer__control" data-act="rotate" >⟳ Rotate</button>
      <button class="icon-button viewer__control" data-act="zoom" >⊕ Zoom</button>
      <label class="viewer__control viewer__slicer">Slice <input type="range" min="0" max="100" value="100" data-act="slice" aria-label="Slice height"></label>
      <details class="viewer__notes"><summary>Print notes</summary><p>${m.printer === "Resin" ? "Layer height 0.05 mm, 35° tilt, light supports." : "0.16 mm layers, 15% gyroid infill, no supports."}</p></details>
    </div>
  </div>`;
}

export function wire(root) {
  const stage = root.querySelector("[data-stage]");
  const table = root.querySelector("[data-turntable]");
  if (!stage || !table) return;
  let angle = 0, zoom = 1, dragging = null;
  const apply = () => { table.style.transform = `scale(${zoom}) scaleX(${Math.cos((angle * Math.PI) / 180).toFixed(3)})`; };
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, input, summary")) return; // let the mode buttons take their own click
    dragging = e.clientX; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => { if (dragging == null) return; angle += (e.clientX - dragging) * 0.8; dragging = e.clientX; apply(); });
  stage.addEventListener("pointerup", () => { dragging = null; });
  root.addEventListener("viewer:rotate", () => { angle += 45; apply(); });
  root.addEventListener("viewer:zoom", () => { zoom = zoom >= 1.6 ? 1 : zoom + 0.3; apply(); });
  root.addEventListener("input", (e) => { if (e.target.matches("[data-act=slice]")) root.querySelector("[data-slice]").style.top = `${e.target.value}%`; });
}
