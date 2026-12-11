// Unit tests for Ninefold's engine and game, named by the Gantry rulings
// they hold. Run with: node --test "web/tests/*.test.js"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate, countSolutions, conflicts, PEERS, DIFFICULTIES } from '../js/sudoku.js';
import * as game from '../js/game.js';

game.setPersistence(false);
const SEED = 20261211;
const start = (difficulty = 'medium') => game.newGame({ difficulty, seed: SEED });
const firstEmpty = () => game.current().grid.indexOf(0);

test('every difficulty deals a puzzle with exactly one solution', () => {
  for (const [id, d] of Object.entries(DIFFICULTIES)) {
    const { puzzle } = generate(SEED, id);
    assert.equal(countSolutions(puzzle), 1, id);
    assert.ok(puzzle.filter(Boolean).length <= d.givens + 1, id);
  }
});

test('the same seed deals the same puzzle', () => {
  assert.deepEqual(generate(7, 'hard').puzzle, generate(7, 'hard').puzzle);
});

test('given digits cannot be changed', () => {
  const g = start();
  const given = g.puzzle.findIndex(Boolean);
  game.select(given);
  game.enter(g.puzzle[given] === 9 ? 1 : 9);
  game.erase();
  assert.equal(g.grid[given], g.puzzle[given]);
});

test('peers are the row column and box', () => {
  assert.equal(PEERS[0].length, 20);
  assert.deepEqual(PEERS[40].filter((p) => Math.floor(p / 9) === 4).length, 8);
  assert.ok(PEERS[0].includes(20) && !PEERS[0].includes(30));
});

test('conflicts mark every repeated copy', () => {
  const grid = new Array(81).fill(0);
  grid[0] = 5;
  grid[8] = 5;
  assert.deepEqual([...conflicts(grid)].sort((a, b) => a - b), [0, 8]);
});

test('placing a digit clears it from peer notes', () => {
  const g = start();
  game.updateSettings({ autoClearNotes: true });
  const i = firstEmpty();
  const peer = PEERS[i].find((p) => g.grid[p] === 0);
  game.select(peer);
  game.toggleNotesMode();
  game.enter(g.solution[i]);
  game.toggleNotesMode();
  assert.ok(g.notes[peer] & (1 << g.solution[i]));
  game.select(i);
  game.enter(g.solution[i]);
  assert.equal(g.notes[peer] & (1 << g.solution[i]), 0);
});

test('undo restores the cell and its notes', () => {
  const g = start();
  const i = firstEmpty();
  game.select(i);
  game.toggleNotesMode();
  game.enter(3);
  game.toggleNotesMode();
  game.enter(g.solution[i]);
  game.undo();
  assert.equal(g.grid[i], 0);
  assert.ok(g.notes[i] & (1 << 3));
});

test('a wrong digit counts as a mistake and a hint fixes it', () => {
  const g = start();
  const i = firstEmpty();
  game.select(i);
  game.enter(g.solution[i] === 9 ? 1 : g.solution[i] + 1);
  assert.equal(g.mistakes, 1);
  game.hint();
  assert.equal(g.grid[i], g.solution[i]);
  assert.equal(g.hints, 1);
});

test('the last digit solves the puzzle and records the time', () => {
  const g = start('easy');
  g.elapsed = 300;
  for (let i = 0; i < 81; i++) {
    if (g.grid[i] === 0) {
      game.select(i);
      game.enter(g.solution[i]);
    }
  }
  assert.equal(g.solved, true);
  assert.equal(game.remaining().slice(1).every((n) => n === 0), true);
});

test('a solved game takes no undo or erase', () => {
  const g = start();
  for (let i = 0; i < 81; i++) if (!g.grid[i]) { game.select(i); game.enter(g.solution[i]); }
  assert.ok(game.current().solved);
  const before = game.current().grid.slice();
  game.undo();
  game.erase();
  assert.deepEqual(game.current().grid, before);
});

test('abandoning a puzzle resets its streak, continuing keeps it', () => {
  const store = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) },
  });
  game.setPersistence(true);
  try {
    const solve = () => {
      const g = game.current();
      for (let i = 0; i < 81; i++) if (!g.grid[i]) { game.select(i); game.enter(g.solution[i]); }
    };
    start('easy');
    solve();
    assert.equal(game.getStats().easy.streak, 1);
    start('easy'); // the solved game is not abandoned
    game.resume(); // continuing a saved game keeps the streak
    assert.equal(game.getStats().easy.streak, 1);
    start('easy'); // abandons the unfinished one
    assert.equal(game.getStats().easy.streak, 0);
    solve();
    assert.equal(game.getStats().easy.streak, 1);
  } finally {
    game.setPersistence(false);
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  }
});
