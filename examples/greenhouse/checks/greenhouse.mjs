import { existsSync, readFileSync } from 'node:fs';

// The greenhouse gate: two checks over the static web app, each with its own
// known-bad and known-good case so the gate proves it can still fail.
const gate = 'greenhouse';
const list = 'web/index.html';
const add = 'web/add/index.html';
const buttonCss = 'web/styles/button.css';

// add-destination: the list's Add plant action opens the add page.
function addLinks(html) {
  const links = html.matchAll(/<a\b(?=[^>]*\bdata-region="add")[^>]*>/g);
  return Array.from(links, ([tag]) => tag.match(/\bhref="([^"]*)"/)?.[1]);
}
function addProblems(links, addExists) {
  if (links.length !== 1 || links[0] !== './add/' || !addExists) {
    return [{ file: list, rule: 'add-destination', message: 'My plants must have one Add plant link that opens the add page.' }];
  }
  return [];
}

// button-target: the button's height and width read the button-target token.
function targetProblems(css) {
  const block = css.match(/\.button\s*\{[^}]*\}/)?.[0] ?? '';
  const ok = /min-height:\s*var\(--button-target\)/.test(block) && /min-width:\s*var\(--button-target\)/.test(block);
  return ok ? [] : [{ file: buttonCss, rule: 'button-target', message: 'A button must be at least button-target high and wide.' }];
}

const links = addLinks(readFileSync(list, 'utf8'));
const css = readFileSync(buttonCss, 'utf8');
const selftest = {
  flagged: addProblems(addLinks('<a data-region="add" href="./"></a>'), true).length
    + targetProblems('.button { min-height: 32px; }').length,
  ignored: addProblems(addLinks('<a data-region="add" href="./add/"></a>'), true).length
    + targetProblems('.button { min-height: var(--button-target); min-width: var(--button-target); }').length,
};
selftest.ok = selftest.flagged === 2 && selftest.ignored === 0;

console.log(JSON.stringify({
  gate,
  checks: [{ id: 'add-destination', scanned: links.length }, { id: 'button-target', scanned: 1 }],
  selftest,
  scanned: { files: 3, items: links.length + 1 },
  findings: [...addProblems(links, existsSync(add)), ...targetProblems(css)],
  exemptions: [],
}));
