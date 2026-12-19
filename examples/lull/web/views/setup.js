// session.setup: a sheet that rises on sheet-enter. Pick a pattern and a
// length; swipe the grabber down, or Cancel, to sink it on sheet-exit.
import { onSwipe } from "../ui.js";

const PATTERNS = [["box", "Box 4-4-4"], ["steady", "Steady 4-6-4"], ["wind-down", "Wind down 4-4-4"]];
const LENGTHS = [1, 3, 5];

export function render({ state, query }) {
  const asked = query.get("pattern");
  const pattern = PATTERNS.some(([id]) => id === asked) ? asked : "box";
  return `<div class="sheet__grabber" aria-hidden="true"></div>
  <h2 class="sheet__title">Set up a session</h2>
  <fieldset class="choice"><legend>Pattern</legend>
    ${PATTERNS.map(([id, label]) => `<label class="chip"><input type="radio" name="pattern" value="${id}" ${id === pattern ? "checked" : ""}><span>${label}</span></label>`).join("")}
  </fieldset>
  <fieldset class="choice"><legend>Length</legend>
    ${LENGTHS.map((m) => `<label class="chip"><input type="radio" name="minutes" value="${m}" ${m === state.minutes ? "checked" : ""}><span>${m} min</span></label>`).join("")}
  </fieldset>
  <div class="sheet__actions">
    <button class="button button--primary button--block" data-act="start">Start</button>
    <button class="button button--quiet button--block" data-act="dismiss">Cancel</button>
  </div>`;
}

export function mount(el, ctx) {
  onSwipe(el.querySelector(".sheet__grabber").parentElement, { down: () => ctx.dismiss() });
  el.querySelector("[data-act=start]").addEventListener("click", () => {
    const pattern = el.querySelector("[name=pattern]:checked").value;
    const minutes = Number(el.querySelector("[name=minutes]:checked").value);
    ctx.update(() => ({ pattern, minutes }));
    ctx.go(`#/breathe?pattern=${pattern}&minutes=${minutes}`);
  });
}
