// play.board: the puzzle, the tools and the keypad.
import { h, bar, iconButton, icon } from '../js/dom.js';
import { DIFFICULTIES, PEERS } from '../js/sudoku.js';

export function render({ go, game, params }) {
  if (!game.current()) game.resume() ?? game.newGame({ difficulty: 'medium' });
  // The pause sheet is what pauses the game. Leaving it any other way (the
  // browser's Back button, say) resumes, so the board is never stuck blurred.
  if (game.current().paused && params.get('sheet') !== 'pause') game.setPaused(false);
  const g = () => game.current();

  const timer = h('span.timer', { 'data-region': 'timer', role: 'timer', 'aria-live': 'off' });
  const mistakes = h('span.status__item', { 'data-region': 'mistakes' });
  const hints = h('span.status__item', { 'data-region': 'hints' });
  const message = h('span.status__message', { 'data-region': 'message', role: 'status' });

  const cells = Array.from({ length: 81 }, (_, i) =>
    h('button.cell', {
      type: 'button', role: 'gridcell', 'data-i': i,
      'data-row': Math.floor(i / 9), 'data-col': i % 9,
      onclick: () => game.select(i),
    }));
  const boxes = Array.from({ length: 9 }, (_, b) =>
    h('div.box', { role: 'presentation', 'data-region': `box-${b + 1}` },
      ...Array.from({ length: 9 }, (_, k) => cells[(Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3)])));
  const boardEl = h('div.board', { role: 'grid', 'aria-label': 'Sudoku board', 'data-region': 'board' }, ...boxes);

  const tool = (name, label, onclick, region) =>
    h('button.tool', { type: 'button', onclick, 'data-region': region, 'aria-label': label }, icon(name), h('span.tool__label', {}, label));
  const notesTool = tool('notes', 'Notes', () => game.toggleNotesMode(), 'tools/notes');
  const tools = h('div.tools', { 'data-region': 'tools' },
    tool('undo', 'Undo', () => game.undo(), 'tools/undo'),
    tool('erase', 'Erase', () => game.erase(), 'tools/erase'),
    notesTool,
    tool('hint', 'Hint', () => game.hint(), 'tools/hint'));

  const keys = Array.from({ length: 9 }, (_, k) =>
    h('button.key', { type: 'button', onclick: () => game.enter(k + 1), 'data-region': `keypad/key-${k + 1}`, 'aria-label': `${k + 1}` },
      h('span.key__digit', {}, String(k + 1)), h('span.key__count', {})));
  const keypad = h('div.keypad', { 'data-region': 'keypad' }, ...keys);

  const el = h('main.screen.screen--game', {},
    bar({
      leading: iconButton('back', 'Home', () => go('home'), 'back'),
      title: DIFFICULTIES[g().difficulty].label + (g().daily ? ' · Daily' : ''),
      trailing: [timer, iconButton('pause', 'Pause', () => { game.setPaused(true); go('game', { sheet: 'pause' }); }, 'pause')],
    }),
    h('div.game', {},
      h('div.game__board', {}, boardEl),
      h('div.game__controls', {},
        h('div.status', { 'data-region': 'status' }, mistakes, message, hints),
        tools, keypad)));

  function draw(event) {
    const s = game.getSettings();
    const state = g();
    const sel = state.selected;
    const selDigit = sel >= 0 ? state.grid[sel] : 0;
    const bad = s.showMistakes ? game.conflictSet() : new Set();
    const peers = new Set(sel >= 0 && s.highlightPeers ? PEERS[sel] : []);
    const flash = new Set(state.flash);
    cells.forEach((cell, i) => {
      const d = state.grid[i];
      const given = state.puzzle[i] !== 0;
      cell.className = 'cell';
      cell.classList.toggle('cell--given', given);
      cell.classList.toggle('cell--entry', !given && d !== 0);
      cell.classList.toggle('cell--selected', i === sel);
      cell.classList.toggle('cell--peer', peers.has(i));
      cell.classList.toggle('cell--match', i !== sel && d !== 0 && d === selDigit);
      cell.classList.toggle('cell--conflict', bad.has(i));
      cell.classList.toggle('cell--hint', i === state.hintCell);
      cell.classList.toggle('cell--flash', flash.has(i) && event?.type === 'enter');
      cell.classList.toggle('cell--pop', event?.type === 'enter' && event.i === i);
      cell.setAttribute('aria-selected', String(i === sel));
      if (d) {
        cell.replaceChildren(h('span.cell__digit', {}, String(d)));
        cell.setAttribute('aria-label', `Row ${Math.floor(i / 9) + 1}, column ${(i % 9) + 1}: ${d}${given ? ', given' : ''}`);
      } else {
        const marks = state.notes[i];
        cell.replaceChildren(marks ? h('span.notes', {}, ...Array.from({ length: 9 }, (_, k) => h('span', {}, marks & (1 << (k + 1)) ? String(k + 1) : ''))) : '');
        cell.setAttribute('aria-label', `Row ${Math.floor(i / 9) + 1}, column ${(i % 9) + 1}: empty`);
      }
    });
    const left = game.remaining();
    keys.forEach((key, k) => {
      key.classList.toggle('key--done', left[k + 1] === 0);
      key.querySelector('.key__count').textContent = left[k + 1] ? String(left[k + 1]) : '';
    });
    notesTool.classList.toggle('tool--on', state.notesMode);
    notesTool.setAttribute('aria-pressed', String(state.notesMode));
    timer.textContent = s.showTimer ? game.formatTime(state.elapsed) : '';
    timer.classList.toggle('timer--paused', state.paused);
    mistakes.textContent = `Mistakes ${state.mistakes}`;
    hints.textContent = `Hints ${state.hints}`;
    const hinted = state.hintCell;
    message.textContent = hinted >= 0
      ? `Only ${state.grid[hinted]} fits row ${Math.floor(hinted / 9) + 1}, column ${(hinted % 9) + 1}`
      : state.notesMode ? 'Notes on: digits go in small' : '';
    message.classList.toggle('status__message--hint', hinted >= 0);
    el.classList.toggle('screen--paused', state.paused);
  }

  const onKey = (e) => {
    if (document.querySelector('.overlay')) return;
    const k = e.key;
    if (/^[1-9]$/.test(k)) game.enter(Number(k));
    else if (k === 'Backspace' || k === 'Delete' || k === '0') game.erase();
    else if (k === 'ArrowUp') game.moveSelection(-1, 0);
    else if (k === 'ArrowDown') game.moveSelection(1, 0);
    else if (k === 'ArrowLeft') game.moveSelection(0, -1);
    else if (k === 'ArrowRight') game.moveSelection(0, 1);
    else if (k === 'n' || k === 'N') game.toggleNotesMode();
    else if (k === 'h' || k === 'H') game.hint();
    else if ((k === 'z' && (e.metaKey || e.ctrlKey)) || k === 'u') game.undo();
    else if (k === 'Escape' || k === 'p') { game.setPaused(true); go('game', { sheet: 'pause' }); }
    else return;
    e.preventDefault();
  };

  let solvedTimer;
  const off = game.subscribe((e) => {
    if (e.type === 'solved') solvedTimer = setTimeout(() => go('game', { sheet: 'solved', replace: true }), 700);
    draw(e);
  });
  document.addEventListener('keydown', onKey);
  game.startClock();
  draw();
  return {
    el,
    title: 'Play',
    // A board left before the solved dialog opens must not pull the player back.
    cleanup: () => { clearTimeout(solvedTimer); off(); game.stopClock(); document.removeEventListener('keydown', onKey); },
  };
}
