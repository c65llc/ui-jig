// The game in play: the grid, pencil marks, undo history, timer and the
// moves a person makes. Screens read it and call its moves; it tells them to
// redraw through subscribe(). Persistence is optional, so a demo scenario
// never overwrites a real game in progress.
import { generate, conflicts, completedUnits, isSolved, PEERS, seedFrom } from './sudoku.js';

const GAME_KEY = 'ninefold.game';
const STATS_KEY = 'ninefold.stats';
const SETTINGS_KEY = 'ninefold.settings';

export const DEFAULT_SETTINGS = {
  appearance: 'auto',
  density: 'standard',
  highlightPeers: true,
  showMistakes: true,
  autoClearNotes: true,
  showTimer: true,
};

const listeners = new Set();
let persist = true;
let game = null;
let tick = null;

export const subscribe = (fn) => (listeners.add(fn), () => listeners.delete(fn));
const emit = (event) => listeners.forEach((fn) => fn(event));

const read = (key, fallback) => {
  if (!persist) return fallback;
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  if (persist) localStorage.setItem(key, JSON.stringify(value));
};

export function setPersistence(on) {
  persist = on;
}

let settings = { ...DEFAULT_SETTINGS };
export const loadSettings = () => (settings = { ...DEFAULT_SETTINGS, ...read(SETTINGS_KEY, {}) });
export const getSettings = () => settings;
export function updateSettings(change) {
  settings = { ...settings, ...change };
  write(SETTINGS_KEY, settings);
  emit({ type: 'settings' });
}

export const getStats = () => read(STATS_KEY, {});
export const current = () => game;
export const savedGame = () => (persist ? read(GAME_KEY, null) : game && !game.solved ? game : null);

export function dailySeed(date = new Date()) {
  return seedFrom(date.toISOString().slice(0, 10));
}

export function newGame({ difficulty = 'easy', seed = Math.floor(Math.random() * 2 ** 31), daily = false } = {}) {
  const stats = getStats();
  // Replacing an unfinished puzzle ends that difficulty's streak.
  const abandoned = game && !game.solved ? game : savedGame();
  if (abandoned && !abandoned.solved && stats[abandoned.difficulty]) stats[abandoned.difficulty].streak = 0;
  const { puzzle, solution } = generate(seed, difficulty);
  game = {
    seed, difficulty, daily, puzzle, solution,
    grid: puzzle.slice(),
    notes: new Array(81).fill(0),
    selected: puzzle.indexOf(0),
    notesMode: false,
    history: [],
    mistakes: 0,
    hints: 0,
    elapsed: 0,
    paused: false,
    solved: false,
    flash: [],
    hintCell: -1,
  };
  const s = (stats[difficulty] ??= { played: 0, solved: 0, best: null, streak: 0 });
  s.played++;
  write(STATS_KEY, stats);
  save();
  emit({ type: 'new' });
  return game;
}

export function resume() {
  game = savedGame() ?? game;
  if (game) game.paused = false;
  emit({ type: 'resume' });
  return game;
}

function save() {
  if (game) write(GAME_KEY, game.solved ? null : game);
}

export function startClock() {
  stopClock();
  tick = setInterval(() => {
    if (!game || game.paused || game.solved) return;
    game.elapsed++;
    if (game.elapsed % 5 === 0) save();
    emit({ type: 'tick' });
  }, 1000);
}
export const stopClock = () => clearInterval(tick);

export const isGiven = (i) => game.puzzle[i] !== 0;
export const conflictSet = () => conflicts(game.grid);

export function select(i) {
  if (!game || i < 0 || i > 80) return;
  game.selected = i;
  game.hintCell = -1;
  emit({ type: 'select' });
}

export function moveSelection(dr, dc) {
  const i = game.selected < 0 ? 0 : game.selected;
  const r = (Math.floor(i / 9) + dr + 9) % 9;
  const c = ((i % 9) + dc + 9) % 9;
  select(r * 9 + c);
}

const snapshot = (i) => ({ i, digit: game.grid[i], notes: game.notes.slice() });

export function toggleNotesMode() {
  game.notesMode = !game.notesMode;
  emit({ type: 'notes-mode' });
}

// enter puts a digit (or, in notes mode, a pencil mark) in the selected cell.
export function enter(d) {
  const i = game.selected;
  if (!game || game.solved || game.paused || i < 0 || isGiven(i)) return;
  if (game.notesMode && game.grid[i] === 0) {
    game.history.push(snapshot(i));
    game.notes[i] ^= 1 << d;
    emit({ type: 'note', i, d });
    save();
    return;
  }
  if (game.grid[i] === d) return;
  game.history.push(snapshot(i));
  game.grid[i] = d;
  game.notes[i] = 0;
  if (settings.autoClearNotes) for (const p of PEERS[i]) game.notes[p] &= ~(1 << d);
  if (d !== game.solution[i]) game.mistakes++;
  const before = new Set(game.flash);
  game.flash = completedUnits(game.grid).filter((u) => u.includes(i)).flat().filter((c) => !before.has(c));
  if (isSolved(game.grid, game.solution)) finish();
  save();
  emit({ type: 'enter', i, d });
}

// A solved or paused game takes no more moves: undo or erase in the moment
// before the solved dialog would empty a cell of a game already recorded as won.
const locked = () => !game || game.solved || game.paused;

export function erase() {
  if (locked()) return;
  const i = game.selected;
  if (i < 0 || isGiven(i) || (game.grid[i] === 0 && game.notes[i] === 0)) return;
  game.history.push(snapshot(i));
  game.grid[i] = 0;
  game.notes[i] = 0;
  save();
  emit({ type: 'erase', i });
}

export function undo() {
  if (locked()) return;
  const last = game.history.pop();
  if (!last) return;
  game.grid[last.i] = last.digit;
  game.notes = last.notes;
  game.selected = last.i;
  game.flash = [];
  save();
  emit({ type: 'undo', i: last.i });
}

// hint fills the selected cell if it is empty or wrong, otherwise the empty
// cell with the fewest candidates, and points at it.
export function hint() {
  if (!game || game.solved) return;
  let i = game.selected;
  if (i < 0 || isGiven(i) || game.grid[i] === game.solution[i]) {
    i = -1;
    let fewest = 10;
    for (let c = 0; c < 81; c++) {
      if (game.grid[c] !== 0) continue;
      const seen = new Set(PEERS[c].map((p) => game.grid[p]));
      const n = 9 - [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => seen.has(d)).length;
      if (n < fewest) [fewest, i] = [n, c];
    }
  }
  if (i < 0) return;
  game.selected = i;
  game.hints++;
  game.notesMode = false;
  enter(game.solution[i]);
  game.hintCell = i;
  emit({ type: 'hint', i });
}

export function setPaused(paused) {
  if (!game || game.solved) return;
  game.paused = paused;
  save();
  emit({ type: paused ? 'pause' : 'unpause' });
}

export function restart() {
  game.grid = game.puzzle.slice();
  game.notes = new Array(81).fill(0);
  game.history = [];
  game.mistakes = 0;
  game.hints = 0;
  game.elapsed = 0;
  game.paused = false;
  game.flash = [];
  save();
  emit({ type: 'restart' });
}

function finish() {
  game.solved = true;
  const stats = getStats();
  const s = (stats[game.difficulty] ??= { played: 1, solved: 0, best: null, streak: 0 });
  s.solved++;
  s.streak++;
  game.best = s.best;
  if (s.best === null || game.elapsed < s.best) s.best = game.elapsed;
  game.newBest = s.best === game.elapsed;
  write(STATS_KEY, stats);
  emit({ type: 'solved' });
}

// remaining[d]: how many of digit d are still to be placed.
export function remaining() {
  const counts = new Array(10).fill(9);
  for (const d of game.grid) if (d) counts[d]--;
  return counts;
}

export const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
