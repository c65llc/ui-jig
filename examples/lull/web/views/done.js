// session.done: saving, then saved. After a short pause (or a tap on
// "Saving…") the session joins history and a toast pops up on toast-in, whose
// token carries its own small delay.
const PATTERN = { box: "Box breathing", steady: "Steady", "wind-down": "Wind down" };

export function render({ query }) {
  const saved = query.get("state") === "saved";
  return `<div class="done" data-state="${saved ? "saved" : "saving"}">
    <div class="done__mark" aria-hidden="true"></div>
    <h1>Nicely done</h1>
    <p class="done__summary">${PATTERN[query.get("pattern")] ?? "Box breathing"} · ${Number(query.get("minutes")) || 3} min · ${Number(query.get("breaths")) || 22} breaths</p>
    <button class="done__saving link" data-act="save">Saving…</button>
    <p class="toast" role="status" data-motion-token="toast-in">Saved to history</p>
    <a class="button button--primary button--block done__finish" href="#/">Done</a>
  </div>`;
}

let timer = null;

// A finished session's URL carries an id, kept on its history entry, so
// coming back to this screen (browser Back) never saves it twice.
const isSaved = (ctx) => { const id = ctx.query.get("id"); return !!id && ctx.state.history.some((h) => h.id === id); };

function save(el, ctx) {
  clearTimeout(timer);
  if (el.querySelector(".done").dataset.state === "saved" || isSaved(ctx)) return;
  const q = ctx.query;
  const entry = { pattern: q.get("pattern") || "box", minutes: Number(q.get("minutes")) || 3, breaths: Number(q.get("breaths")) || 1, at: Date.now() };
  if (q.get("id")) entry.id = q.get("id");
  ctx.update((s) => ({ history: [entry, ...s.history] }));
  el.querySelector(".done").dataset.state = "saved";
}

export function mount(el, ctx) {
  if (ctx.query.get("state") === "saved") return;
  if (isSaved(ctx)) { el.querySelector(".done").dataset.state = "saved"; return; }
  el.querySelector("[data-act=save]").addEventListener("click", () => save(el, ctx));
  if (!ctx.frozen) timer = setTimeout(() => save(el, ctx), 1200);
  // Leaving before the pause ends (Done, Back) still saves the session.
  return () => { if (!ctx.frozen) save(el, ctx); else clearTimeout(timer); };
}
