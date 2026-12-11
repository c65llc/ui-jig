import { readFileSync } from 'node:fs';

// The Ninefold gate: three checks over the web, iOS and Android sources, each
// with a known-bad and a known-good case so the gate proves it can still fail.
const gate = 'ninefold';
const files = {
  keypadCss: 'web/styles/keypad.css',
  keypadSwift: 'src/ios/Ninefold/Components/KeypadView.swift',
  keypadKotlin: 'src/android/app/src/main/kotlin/components/Keypad.kt',
  baseCss: 'web/styles/base.css',
  boardSwift: 'src/ios/Ninefold/Screens/BoardView.swift',
  boardKotlin: 'src/android/app/src/main/kotlin/screens/BoardScreen.kt',
};
const styles = ['base', 'board', 'keypad', 'tools', 'button', 'chip', 'timer'].map((n) => `web/styles/${n}.css`);
const swift = ['Components/CellView', 'Components/BoardGrid', 'Components/KeypadView', 'Components/ToolRow', 'Components/Buttons',
  'Components/ChipPicker', 'Components/TimerLabel', 'Screens/HomeView', 'Screens/BoardView', 'Screens/PauseView',
  'Screens/SolvedView', 'Screens/StatsView', 'Screens/SettingsView'].map((n) => `src/ios/Ninefold/${n}.swift`);
const kotlin = ['components/Cell', 'components/BoardGrid', 'components/Keypad', 'components/ToolRow', 'components/Buttons',
  'components/ChipPicker', 'components/TimerLabel', 'screens/HomeScreen', 'screens/BoardScreen', 'screens/PauseScreen',
  'screens/SolvedScreen', 'screens/SettingsScreen'].map((n) => `src/android/app/src/main/kotlin/${n}.kt`);
const read = (f) => readFileSync(f, 'utf8');

// key-target: every platform sizes a key from the key-target token.
function keyTargetProblems({ css, swiftSrc, kotlinSrc }) {
  const out = [];
  const block = css.match(/\.key\s*\{[^}]*\}/)?.[0] ?? '';
  if (!/min-height:\s*var\(--key-target\)/.test(block) || !/min-width:\s*var\(--key-target\)/.test(block)) {
    out.push({ file: files.keypadCss, rule: 'key-target', message: 'A key must be at least key-target high and wide.' });
  }
  if (!/minWidth:\s*tokens\.keyTarget[\s\S]*minHeight:\s*tokens\.keyTarget/.test(swiftSrc)) {
    out.push({ file: files.keypadSwift, rule: 'key-target', message: 'KeypadView must frame each key at tokens.keyTarget or more.' });
  }
  if (!/defaultMinSize\(\s*tokens\.keyTarget,\s*tokens\.keyTarget\s*\)/.test(kotlinSrc)) {
    out.push({ file: files.keypadKotlin, rule: 'key-target', message: 'Keypad must give each key defaultMinSize(tokens.keyTarget, tokens.keyTarget).' });
  }
  return out;
}

// paused-hides-board: a paused game blurs its board on every platform.
function pausedProblems({ css, swiftSrc, kotlinSrc }) {
  const out = [];
  if (!/\.screen--paused\s+\.game__board\s*\{[^}]*filter:\s*blur\(/.test(css)) {
    out.push({ file: files.baseCss, rule: 'paused-hides-board', message: 'A paused game must blur .game__board.' });
  }
  if (!/\.blur\(radius:\s*game\.paused\s*\?/.test(swiftSrc)) {
    out.push({ file: files.boardSwift, rule: 'paused-hides-board', message: 'BoardView must blur the board while game.paused.' });
  }
  if (!/\.blur\(if \(state\.paused\)/.test(kotlinSrc)) {
    out.push({ file: files.boardKotlin, rule: 'paused-hides-board', message: 'BoardScreen must blur the board while state.paused.' });
  }
  return out;
}

// no-literal-colour: colours come from tokens. A hex, rgb(), hsl() or oklch()
// in a stylesheet, or Color(red:) / Color(0x…) in native code, is a finding.
const literal = { css: /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/, swift: /Color\(\s*(?:red|white|hue):|UIColor\(/, kotlin: /Color\(0x[0-9A-Fa-f]+\)|Color\(\s*red\s*=/ };
function literalProblems(sources) {
  const out = [];
  for (const [file, kind, text] of sources) {
    text.split('\n').forEach((line, n) => {
      if (literal[kind].test(line.replace(/\/\/.*$|\/\*.*?\*\//g, ''))) {
        out.push({ file, line: n + 1, rule: 'no-literal-colour', message: 'Read colours from design tokens, not literals.' });
      }
    });
  }
  return out;
}

const real = {
  css: read(files.keypadCss), swiftSrc: read(files.keypadSwift), kotlinSrc: read(files.keypadKotlin),
};
const pausedReal = { css: read(files.baseCss), swiftSrc: read(files.boardSwift), kotlinSrc: read(files.boardKotlin) };
const sources = [
  ...styles.map((f) => [f, 'css', read(f)]),
  ...swift.map((f) => [f, 'swift', read(f)]),
  ...kotlin.map((f) => [f, 'kotlin', read(f)]),
];

const bad = { css: '.key { min-height: 32px; }', swiftSrc: '.frame(minWidth: 30)', kotlinSrc: 'Modifier.size(30.dp)' };
const good = {
  css: '.key { min-width: var(--key-target); min-height: var(--key-target); }',
  swiftSrc: '.frame(minWidth: tokens.keyTarget, minHeight: tokens.keyTarget)',
  kotlinSrc: 'Modifier.defaultMinSize(tokens.keyTarget, tokens.keyTarget)',
};
const badPause = { css: '.game__board { }', swiftSrc: 'board', kotlinSrc: 'board' };
const goodPause = {
  css: '.screen--paused .game__board { filter: blur(12px); }',
  swiftSrc: '.blur(radius: game.paused ? 12 : 0)',
  kotlinSrc: '.blur(if (state.paused) 12.dp else 0.dp)',
};
const flagged = keyTargetProblems(bad).length + pausedProblems(badPause).length
  + literalProblems([['a.css', 'css', 'a { color: #fff; }'], ['b.swift', 'swift', 'Color(red: 1, green: 0, blue: 0)'], ['c.kt', 'kotlin', 'Color(0xFFFF0000)']]).length;
const ignored = keyTargetProblems(good).length + pausedProblems(goodPause).length
  + literalProblems([['a.css', 'css', 'a { color: var(--ink); }'], ['b.swift', 'swift', 'DesignTokens.ink'], ['c.kt', 'kotlin', 'tokens.colors.ink']]).length;

console.log(JSON.stringify({
  gate,
  checks: [
    { id: 'key-target', scanned: 3 },
    { id: 'paused-hides-board', scanned: 3 },
    { id: 'no-literal-colour', scanned: sources.length },
  ],
  selftest: { flagged, ignored, ok: flagged === 9 && ignored === 0 },
  scanned: { files: sources.length + 3, items: sources.length + 6 },
  findings: [...keyTargetProblems(real), ...pausedProblems(pausedReal), ...literalProblems(sources)],
  exemptions: [],
}));
