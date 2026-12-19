// session.breathe: the orb paces each breath. The screen state is the phase
// (inhale, hold, exhale) or paused; the orb swells on breath-in and shrinks
// on breath-out, and the inhale and exhale last as long as the
// motion-duration-breath token, read from tokens.css, so the timer and the
// animation can never disagree.
import { durationOf } from "../ui.js";

const HOLD = { box: 4000, steady: 6000, "wind-down": 4000 };
const CUE = { inhale: "Breathe in", hold: "Hold", exhale: "Breathe out", paused: "Paused" };
const NEXT = { inhale: "hold", hold: "exhale", exhale: "inhale" };
const TOKEN = { inhale: "breath-in", exhale: "breath-out" };

let session = null; // { pattern, minutes, endsAt, breaths, timer, ticker, left }

const stateOf = (q) => (CUE[q.get("state")] ? q.get("state") : "inhale");
const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export function render({ query }) {
  const phase = stateOf(query);
  const minutes = Number(query.get("minutes")) || 3;
  return `<div class="breathe breathe--${query.get("pattern") || "box"}" data-state="${phase}">
    <p class="breathe__clock" aria-live="off">${fmt(minutes * 60000)} left</p>
    <button class="orb-stage" data-act="pause" aria-label="Pause">
      <span class="orb" data-motion-token="${TOKEN[phase] ?? "breath-in"}"></span>
    </button>
    <h1 class="breathe__cue" aria-live="polite">${CUE[phase]}</h1>
    <div class="breathe__paused" data-motion-token="fade">
      <button class="button button--primary" data-act="resume">Resume</button>
    </div>
    <button class="button button--quiet breathe__end" data-act="end">End session</button>
  </div>`;
}

function setPhase(phase, ctx) {
  const q = new URLSearchParams(location.hash.split("?")[1] || "");
  q.set("state", phase);
  location.replace(`#/breathe?${q}`);
}

export function patch(el, ctx) {
  const phase = stateOf(ctx.query);
  const box = el.querySelector(".breathe");
  const orb = el.querySelector(".orb");
  // Name the token on the orb before the class change starts its transition,
  // so a Gantry trace knows which token this animation should play.
  if (TOKEN[phase]) orb.dataset.motionToken = TOKEN[phase];
  box.dataset.state = phase;
  el.querySelector(".breathe__cue").textContent = CUE[phase];
  el.querySelector(".orb-stage").setAttribute("aria-label", phase === "paused" ? "Resume" : "Pause");
  schedule(phase, ctx);
}

function schedule(phase, ctx) {
  clearTimeout(session?.timer);
  if (!session || ctx.frozen) return;
  // Freeze the time left once, on entering the pause: a redraw while paused
  // (an appearance change) must not count the paused time against it.
  if (phase === "paused") { session.left ??= session.endsAt - Date.now(); return; }
  if (session.left != null) { session.endsAt = Date.now() + session.left; session.left = null; }
  const wait = phase === "hold" ? HOLD[session.pattern] ?? 4000 : durationOf("motion-duration-breath");
  session.timer = setTimeout(() => {
    if (phase === "exhale") session.breaths++;
    if (Date.now() >= session.endsAt && phase === "exhale") finish(ctx); else setPhase(NEXT[phase], ctx);
  }, wait);
}

function finish(ctx) {
  const { minutes, breaths, pattern } = session;
  ctx.go(`#/done?pattern=${pattern}&minutes=${minutes}&breaths=${Math.max(1, breaths)}&id=${Date.now()}`);
}

export function mount(el, ctx) {
  const minutes = Number(ctx.query.get("minutes")) || 3;
  session = { pattern: ctx.query.get("pattern") || "box", minutes, endsAt: Date.now() + minutes * 60000, breaths: 0, timer: null, left: null };
  const clock = el.querySelector(".breathe__clock");
  if (!ctx.frozen) session.ticker = setInterval(() => {
    const left = session.left ?? session.endsAt - Date.now();
    clock.textContent = `${fmt(left)} left`;
  }, 250);
  const pauseOrResume = () => setPhase(stateOf(new URLSearchParams(location.hash.split("?")[1] || "")) === "paused" ? "inhale" : "paused", ctx);
  el.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "pause" || act === "resume") pauseOrResume();
    if (act === "end") finish(ctx);
  }, { signal: ctx.signal });
  const onKey = (e) => { if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); pauseOrResume(); } };
  document.addEventListener("keydown", onKey);
  // The page opens in its first state: start breathing on the next frame so
  // the orb's swell is a transition from rest.
  const phase = stateOf(ctx.query);
  const orb = el.querySelector(".orb");
  if (phase === "inhale" && !ctx.frozen) { el.querySelector(".breathe").dataset.state = "rest"; requestAnimationFrame(() => requestAnimationFrame(() => patch(el, ctx))); }
  else schedule(phase, ctx);
  return () => { clearTimeout(session.timer); clearInterval(session.ticker); document.removeEventListener("keydown", onKey); session = null; };
}
