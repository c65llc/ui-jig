import { readFileSync, readdirSync } from 'node:fs';

// The tasks gate: two checks over the web demo's styles, each with a
// known-bad and a known-good case so the gate proves it can still fail.
//   check-target: the checkbox's hit area is checkbox-target wide, however
//     small its ring is drawn (rulings: complete-a-task, density).
//   tag-colours: no style sets a literal colour; every colour is a token,
//     so list colours, dark mode and high contrast stay in Airframe's
//     hands (rulings: colour-tags).
const gate = 'tasks';
const dir = 'web/styles';
const files = readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => `${dir}/${f}`);
const css = Object.fromEntries(files.map((f) => [f, readFileSync(f, 'utf8')]));

function targetProblems(source, file) {
  const hit = source.match(/\.checkbox::before\s*\{[^}]*\}/)?.[0] ?? '';
  return /var\(--checkbox-target\)/.test(hit) ? [] : [{ file, rule: 'check-target', message: 'The checkbox must be hit across checkbox-target, not just its ring.' }];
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

const box = 'web/styles/checkbox.css';
const selftest = {
  flagged: targetProblems('.checkbox::before { inset: 0; }', 'x').length + colourProblems('.a { color: rgb(0 0 0); }', 'x').length,
  ignored: targetProblems('.checkbox::before { inset: calc((22px - var(--checkbox-target)) / 2); }', 'x').length
    + colourProblems('.a { color: var(--ink); }', 'x').length,
};
selftest.ok = selftest.flagged === 2 && selftest.ignored === 0;

console.log(JSON.stringify({
  gate,
  checks: [{ id: 'check-target', scanned: 1 }, { id: 'tag-colours', scanned: files.length }],
  selftest,
  scanned: { files: files.length, items: files.length + 1 },
  findings: [...targetProblems(css[box], box), ...files.flatMap((f) => colourProblems(css[f], f))],
  exemptions: [],
}));
