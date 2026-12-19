import { readFileSync, readdirSync } from "node:fs";

// The Lull gate: four checks over the source for what a motion trace cannot
// see. Each runs on known-bad source as well, so the gate proves it can
// still fail.
const gate = "lull";
const read = (f) => readFileSync(f, "utf8");
const css = readdirSync("web/css").map((f) => `web/css/${f}`);
const files = { app: "web/app.js", breathe: "web/views/breathe.js", history: "web/views/history.js", done: "web/views/done.js", welcome: "web/views/welcome.js", orb: "web/css/orb.css" };

// Every element that moves names its transition token, so a trace can hold
// it to that token rather than the nearest one.
const MOVERS = [
  ["app", /data-motion-token="\$\{presentation === "sheet" \? "sheet-enter" : "fade"\}"/, "The sheet or dialog must name sheet-enter or fade."],
  ["app", /page\.dataset\.motionToken = token/, "An entering page must name push-in or fade."],
  ["breathe", /class="orb" data-motion-token=/, "The orb must name breath-in or breath-out."],
  ["history", /class="entry__row" data-motion-token="reveal"/, "A history row must name reveal."],
  ["done", /class="toast"[^>]*data-motion-token="toast-in"/, "The toast must name toast-in."],
  ["welcome", /class="welcome__track" data-motion-token="step"/, "The welcome track must name step."],
];

const checks = {
  "token-named": (src) => MOVERS.filter(([f, re]) => !re.test(src[f])).map(([f, , message]) => [files[f] ?? f, message]),
  // Under reduced motion nothing travels: every translate or scale is a
  // distance times --travel (directly, or through --scale). Two kinds are
  // left alone: the welcome track, whose step token is 0 ms when motion is
  // reduced, and a control's end position (a switch that is :checked, a row
  // that .is-revealed), which shows its state rather than decorating it.
  "travel-scaled": (src) => Object.entries(src.css).flatMap(([file, text]) =>
    [...text.matchAll(/([^{}]+)\{([^}]*)\}/g)]
      .filter(([, selector]) => !/:checked|\.is-revealed/.test(selector))
      .flatMap(([, , body]) => [...body.matchAll(/transform:\s*([^;]+)/g)])
      .filter(([, value]) => /(translate|scale)[XY]?\(/.test(value) && !/--travel|var\(--scale\)|--step-index/.test(value))
      .map(([, value]) => [file, `transform ${value.trim()} must scale its distance by var(--travel).`])),
  // The orb keeps its size under reduced motion and paces with its glow.
  "reduced-glow": (src) => /--scale:\s*calc\(1 - [\d.]+ \* var\(--travel\)\)/.test(src.orb) && /\[data-state="inhale"\][^{]*\{[^}]*opacity:\s*1/.test(src.orb) ? [] : [[files.orb, "With reduced motion the orb must keep its size and change its opacity instead."]],
  // The breathing timer waits as long as the breath token, never a number of its own.
  "breath-reads-token": (src) => /durationOf\("motion-duration-breath"\)/.test(src.breathe) && !/\b4000\b[^\n]*(inhale|exhale)/.test(src.breathe) ? [] : [[files.breathe, "The inhale and exhale must last motion-duration-breath, read from tokens.css."]],
};

const run = (src) => Object.entries(checks).flatMap(([rule, check]) => check(src).map(([file, message]) => ({ file, rule, message })));
const real = { ...Object.fromEntries(Object.entries(files).map(([k, f]) => [k, read(f)])), css: Object.fromEntries(css.map((f) => [f, read(f)])) };
const bad = { app: "", breathe: "const wait = 4000; // inhale", history: "", done: "", welcome: "", orb: ".orb { transform: scale(0.5); }", css: { "web/css/sheet.css": ".sheet { transform: translateY(100%); }" } };
const flagged = new Set(run(bad).map((f) => f.rule)).size;
const ignored = run(real).length;

console.log(JSON.stringify({
  gate,
  checks: Object.keys(checks).map((id) => ({ id, scanned: 1 })),
  selftest: { flagged, ignored, ok: ignored === 0 && flagged === Object.keys(checks).length },
  scanned: { files: Object.keys(files).length + css.length, items: Object.keys(checks).length },
  findings: run(real),
  exemptions: [],
}));
