import { readFileSync } from 'node:fs';

// The Hoardstone gate: six checks over the shop's source, each with a
// known-bad and a known-good case, so the gate proves it can still fail.
const gate = 'hoardstone';
const read = (f) => readFileSync(f, 'utf8');
const files = {
  button: 'web/css/button.css',
  ui: 'web/ui.js',
  filters: 'web/css/filter-rail.css',
  pages: 'web/css/pages.css',
  app: 'web/app.js',
  viewer: 'web/views/viewer.js',
};

const checks = {
  // button-target: a button is at least button-target high.
  'button-target': (src) => {
    const block = src.button.match(/\.button\s*\{[^}]*\}/)?.[0] ?? '';
    return /min-height:\s*var\(--button-target\)/.test(block) ? [] : [[files.button, 'A button must be at least button-target high.']];
  },
  // card-opens-model: the card's name links to the model page.
  'card-opens-model': (src) => /class="model-card__name" href="#\/model\/\$\{m\.id\}"/.test(src.ui) ? [] : [[files.ui, 'A model card name must open the model page.']],
  // sale-price: a sale price strikes the old price.
  'sale-price': (src) => /price-tag--sale[^`]*<s>/.test(src.ui) ? [] : [[files.ui, 'A sale price must show the old price struck through.']],
  // filter-placement: the rail is hidden on a phone and shown from 900px,
  // where the Filters button is hidden.
  'filter-placement': (src) => {
    const hiddenOnPhone = /^\.filter-rail\s*\{\s*display:\s*none;?\s*\}/m.test(src.filters);
    const shownWide = /@media \(min-width: 900px\)\s*\{[^@]*\.filter-rail\s*\{\s*display:\s*block/.test(src.filters);
    const buttonGone = /@media \(min-width: 900px\)[\s\S]*\.toolbar__filters\s*\{\s*display:\s*none/.test(src.pages);
    return hiddenOnPhone && shownWide && buttonGone ? [] : [[files.filters, 'Filters must be a sheet on a phone and a rail from 900px.']];
  },
  // add-opens-bag: adding to the bag opens the bag sheet on the same page.
  'add-opens-bag': (src) => {
    const add = src.app.match(/\badd: \(el\) => \{[\s\S]*?\n {2}\},/)?.[0] ?? '';
    return /\?sheet=bag/.test(add) && /location\.hash\.split\("\?"\)\[0\]/.test(add) ? [] : [[files.app, 'Adding to the bag must open the bag sheet over the current page.']];
  },
  // viewer-modes: the viewer offers painted, grey and supports.
  'viewer-modes': (src) => ['painted', 'grey', 'supports'].every((m) => src.viewer.includes(`["${m}",`)) ? [] : [[files.viewer, 'The viewer must offer Painted, Grey and Supports.']],
};

const run = (src) => Object.entries(checks).flatMap(([rule, check]) => check(src).map(([file, message]) => ({ file, rule, message })));
const real = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, read(f)]));
const bad = { button: '.button { min-height: 32px; }', ui: '<a class="model-card__name" href="#/">', filters: '.filter-rail { display: block; }', pages: '', app: 'add: (el) => {\n    go("#/bag");\n  },', viewer: '' };
const flagged = run(bad).length;
const ignored = run(real).length;

console.log(JSON.stringify({
  gate,
  checks: Object.keys(checks).map((id) => ({ id, scanned: 1 })),
  selftest: { flagged, ignored, ok: ignored === 0 && flagged === Object.keys(checks).length },
  scanned: { files: Object.keys(files).length, items: Object.keys(checks).length },
  findings: run(real),
  exemptions: [],
}));
