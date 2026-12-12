import { readFileSync, readdirSync } from 'node:fs';

// The calendar gate: two checks over the web demo's styles, each with a
// known-bad and a known-good case so the gate proves it can still fail.
//   hour-height: the hour grid is sized by the hour-h token, so density
//     changes Week and Day together (rulings: hour-grid).
//   tag-colours: no style sets a literal colour; every colour is a token,
//     so tags, dark mode and high contrast stay in Airframe's hands
//     (rulings: colour-tags).
const gate = 'calendar';
const dir = 'web/styles';
const files = readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => `${dir}/${f}`);
const css = Object.fromEntries(files.map((f) => [f, readFileSync(f, 'utf8')]));

function hourProblems(source, file) {
  const block = source.match(/\.hours__body\s*\{[^}]*\}/)?.[0] ?? '';
  const rows = source.match(/\.hours__labels\s*\{[^}]*\}/)?.[0] ?? '';
  const ok = /height:\s*calc\(24 \* var\(--hour-h\)\)/.test(block) && /var\(--hour-h\)/.test(rows);
  return ok ? [] : [{ file, rule: 'hour-height', message: 'The hour grid must be 24 hour-h tall, one hour-h per row.' }];
}

const LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\(/gi;
function colourProblems(source, file) {
  const out = [];
  source.split('\n').forEach((line, i) => {
    if (LITERAL.test(line.replace(/\/\*.*?\*\//g, ''))) out.push({ file, line: i + 1, rule: 'tag-colours', message: 'A colour must be a token, not a literal.' });
    LITERAL.lastIndex = 0;
  });
  return out;
}

const views = 'web/styles/views.css';
const selftest = {
  flagged: hourProblems('.hours__body { height: 1152px; }', 'x').length + colourProblems('.a { color: #fff; }', 'x').length,
  ignored: hourProblems('.hours__body { height: calc(24 * var(--hour-h)); } .hours__labels { grid-template-rows: repeat(24, var(--hour-h)); }', 'x').length
    + colourProblems('.a { color: var(--ink); }', 'x').length,
};
selftest.ok = selftest.flagged === 2 && selftest.ignored === 0;

console.log(JSON.stringify({
  gate,
  checks: [{ id: 'hour-height', scanned: 1 }, { id: 'tag-colours', scanned: files.length }],
  selftest,
  scanned: { files: files.length, items: files.length + 1 },
  findings: [...hourProblems(css[views], views), ...files.flatMap((f) => colourProblems(css[f], f))],
  exemptions: [],
}));
