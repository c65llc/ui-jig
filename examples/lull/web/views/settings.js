// settings.main: turn motion down (or follow the system) and pick the
// appearance. Reduced motion sets data-motion="reduced" on the root, which
// tokens.css answers with every transition's motion:reduced value.
export function render({ state }) {
  const reduced = state.motion === "reduced";
  return `<div class="settings">
    <header class="page-head"><a class="link page-head__back" href="#/">Back</a><h1>Settings</h1></header>
    <section class="group">
      <label class="switch-row"><span><strong>Reduce motion</strong><span>${reduced ? "On: sheets fade, swipes don't bounce, the orb glows instead of swelling." : "Following your system setting."}</span></span>
        <input type="checkbox" role="switch" data-act="motion" ${reduced ? "checked" : ""}><span class="switch" data-motion-token="fade" aria-hidden="true"></span></label>
    </section>
    <section class="group"><h2>Appearance</h2>
      <div class="segmented">${["light", "dark", "system"].map((t) => `<label class="chip"><input type="radio" name="theme" value="${t}" ${state.theme === t ? "checked" : ""}><span>${t[0].toUpperCase() + t.slice(1)}</span></label>`).join("")}</div>
    </section>
  </div>`;
}

export function mount(el, ctx) {
  el.addEventListener("change", (e) => {
    if (e.target.dataset.act === "motion") { ctx.update(() => ({ motion: e.target.checked ? "reduced" : "system" })); ctx.redraw(); }
    if (e.target.name === "theme") ctx.update(() => ({ theme: e.target.value }));
  }, { signal: ctx.signal });
}

// Toggling a switch redraws only its caption, so the switch itself animates.
export function patch(el, ctx) {
  const hint = el.querySelector(".switch-row > span > span");
  hint.textContent = ctx.state.motion === "reduced" ? "On: sheets fade, swipes don't bounce, the orb glows instead of swelling." : "Following your system setting.";
}
