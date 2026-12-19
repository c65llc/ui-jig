// Shared helpers: escaping, reading motion tokens, and the gestures Starboard
// lists under `on:` (swipes, long press), built on pointer events so they
// work with a mouse, a pen or a finger.

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const root = document.documentElement;

// Motion is reduced when the person turned it down in Settings, or their
// system asks for it (the same two things tokens.css listens to).
export const isReduced = () => root.dataset.motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;

// A duration token, in milliseconds, as tokens.css resolves it right now: so
// the breathing timer follows the same token as the orb's transition.
export function durationOf(token) {
  const raw = getComputedStyle(root).getPropertyValue(`--${token}`).trim();
  const n = parseFloat(raw);
  return raw.endsWith("ms") ? n : n * 1000;
}

// Run `change` on the next frame but one, so an element just added to the
// page has been drawn once in its starting style and the CSS transition to
// the new style plays.
export const nextFrame = (change) => requestAnimationFrame(() => requestAnimationFrame(change));

// Swipe: a horizontal or vertical drag of at least 48px that ends within
// 600ms. Calls handlers.left / right / up / down.
export function onSwipe(el, handlers) {
  let start = null;
  el.addEventListener("pointerdown", (e) => { start = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
  el.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y, quick = e.timeStamp - start.t < 600;
    start = null;
    if (!quick) return;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) handlers[dx < 0 ? "left" : "right"]?.(e);
    else if (Math.abs(dy) > 48) handlers[dy < 0 ? "up" : "down"]?.(e);
  });
  el.addEventListener("pointercancel", () => { start = null; });
}

// Long press: held for 500ms without moving more than 8px. The click that
// follows the release is swallowed so it does not also count as a tap.
export function onLongPress(el, handler) {
  let timer = null, origin = null, fired = false;
  const cancel = () => { clearTimeout(timer); timer = null; };
  el.addEventListener("pointerdown", (e) => {
    fired = false; origin = { x: e.clientX, y: e.clientY };
    timer = setTimeout(() => { fired = true; handler(e); }, 500);
  });
  el.addEventListener("pointermove", (e) => { if (timer && Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8) cancel(); });
  el.addEventListener("pointerup", cancel);
  el.addEventListener("pointercancel", cancel);
  el.addEventListener("click", (e) => { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
  el.addEventListener("contextmenu", (e) => e.preventDefault());
}
