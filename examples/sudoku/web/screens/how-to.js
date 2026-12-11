// help.how-to: the rules and the controls, on one page.
import { h, bar, iconButton } from '../js/dom.js';

// mini draws a small board with one unit shaded and its digits filled in.
const mini = (unit) => h('div.mini', { 'aria-hidden': 'true' }, ...Array.from({ length: 81 }, (_, i) => {
  const k = unit.cells.indexOf(i);
  return h(`span${k >= 0 ? '.mini__on' : ''}`, {}, k >= 0 ? String(unit.digits[k]) : '');
}));
const ROW = { cells: [27, 28, 29, 30, 31, 32, 33, 34, 35], digits: [3, 9, 7, 2, 5, 8, 1, 4, 6] };
const COLUMN = { cells: [4, 13, 22, 31, 40, 49, 58, 67, 76], digits: [4, 1, 8, 5, 9, 3, 6, 2, 7] };
const BOX = { cells: [60, 61, 62, 69, 70, 71, 78, 79, 80], digits: [5, 2, 3, 8, 1, 6, 4, 9, 7] };

export function render({ go }) {
  const step = (title, text, figure, region) => h('li.how-step', { 'data-region': region }, figure, h('div', {}, h('h2.how-step__title', {}, title), h('p', {}, text)));
  const el = h('main.screen.screen--how-to', {},
    bar({ leading: iconButton('back', 'Home', () => go('home'), 'back'), title: 'How to play' }),
    h('div.page', {},
      h('ol.how-steps', { 'data-region': 'rules' },
        step('Fill every row', 'Each row of nine holds the digits 1 to 9, each once.', mini(ROW), 'rows'),
        step('Every column too', 'Each column holds 1 to 9, each once.', mini(COLUMN), 'columns'),
        step('And every box', 'Each of the nine 3×3 boxes holds 1 to 9, each once.', mini(BOX), 'boxes'),
        step('Pencil in what might fit', 'Turn on Notes to jot candidates small in a cell. Placing a digit clears it from the notes around it.', h('div.mini-notes', { 'aria-hidden': 'true' }, ...'1.3...7.9'.split('').map((d) => h('span', {}, d === '.' ? '' : d))), 'notes')),
      h('section.group', { 'data-region': 'keys' },
        h('h2.section-title', {}, 'Keyboard'),
        h('dl.keys', {},
          ...[['1–9', 'Place a digit'], ['Arrows', 'Move'], ['N', 'Notes on or off'], ['Backspace', 'Erase'], ['H', 'Hint'], ['⌘Z / U', 'Undo'], ['Esc', 'Pause']]
            .flatMap(([k, v]) => [h('dt', {}, h('kbd', {}, k)), h('dd', {}, v)]))),
      h('button.button', { type: 'button', 'data-region': 'play', onclick: () => go('home') }, 'Play')));
  return { el, title: 'How to play' };
}
