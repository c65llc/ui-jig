// welcome.intro: three cards, one per kind of session. The step is the
// screen state (breathe, focus, wind-down); the cards slide on the `step`
// transition token, by swipe or by the Back and Next buttons.
import { onSwipe } from "../ui.js";

const STEPS = [
  { id: "breathe", title: "Breathe", body: "Box breathing: in for four, hold for four, out for four. The orb sets the pace." },
  { id: "focus", title: "Focus", body: "A timer for one thing at a time. Lull keeps quiet until it ends." },
  { id: "wind-down", title: "Wind down", body: "A slower breath before bed, with the screen dimmed." },
];
const indexOf = (q) => Math.max(0, STEPS.findIndex((s) => s.id === q.get("step")));

export function render({ query }) {
  const i = indexOf(query);
  return `<div class="welcome" data-state="${STEPS[i].id}">
    <p class="brand">Lull</p>
    <div class="welcome__viewport">
      <ol class="welcome__track" data-motion-token="step" style="--step-index: ${i}">
        ${STEPS.map((s, n) => `<li class="welcome__card" aria-hidden="${n !== i}"><span class="welcome__glyph welcome__glyph--${s.id}"></span><h1>${s.title}</h1><p>${s.body}</p></li>`).join("")}
      </ol>
    </div>
    <p class="welcome__dots" aria-label="Step ${i + 1} of 3">${STEPS.map((_, n) => `<span class="dot${n === i ? " is-current" : ""}"></span>`).join("")}</p>
    <div class="welcome__controls">
      <button class="button button--quiet" data-act="back" ${i === 0 ? "hidden" : ""}>Back</button>
      ${i < 2 ? `<button class="button button--primary" data-act="next">Next</button>` : `<button class="button button--primary" data-act="start">Start</button>`}
    </div>
  </div>`;
}

// Moving between steps changes only the track's position, so the cards
// slide instead of the page being drawn again.
export function patch(el, ctx) {
  const i = indexOf(ctx.query);
  el.querySelector(".welcome").dataset.state = STEPS[i].id;
  el.querySelector(".welcome__track").style.setProperty("--step-index", i);
  el.querySelectorAll(".welcome__card").forEach((c, n) => c.setAttribute("aria-hidden", String(n !== i)));
  el.querySelectorAll(".dot").forEach((d, n) => d.classList.toggle("is-current", n === i));
  el.querySelector(".welcome__dots").setAttribute("aria-label", `Step ${i + 1} of 3`);
  el.querySelector("[data-act=back]").hidden = i === 0;
  const primary = el.querySelector(".welcome__controls .button--primary");
  primary.dataset.act = i < 2 ? "next" : "start";
  primary.textContent = i < 2 ? "Next" : "Start";
}

export function mount(el, ctx) {
  const step = (d) => { const i = indexOf(new URLSearchParams(location.hash.split("?")[1] || "")) + d; if (i >= 0 && i < 3) ctx.go(`#/welcome?step=${STEPS[i].id}`); };
  onSwipe(el.querySelector(".welcome__viewport"), { left: () => step(1), right: () => step(-1) });
  el.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "next") step(1);
    if (act === "back") step(-1);
    if (act === "start") { ctx.update(() => ({ welcomed: true })); ctx.go("#/"); }
  }, { signal: ctx.signal });
}
