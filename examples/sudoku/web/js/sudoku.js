// Ninefold's puzzle engine: a seeded generator, a solution counter and the
// rules a board is checked against. No DOM here, so the same engine runs in
// the page, in the gate and in tests.

export const DIFFICULTIES = {
  easy: { label: 'Easy', givens: 40 },
  medium: { label: 'Medium', givens: 32 },
  hard: { label: 'Hard', givens: 27 },
  expert: { label: 'Expert', givens: 24 },
};

// mulberry32: small, fast and the same on every browser, so a seed is a puzzle.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFrom(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

const shuffle = (list, rand) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

export const row = (i) => Math.floor(i / 9);
export const col = (i) => i % 9;
export const box = (i) => Math.floor(row(i) / 3) * 3 + Math.floor(col(i) / 3);

// PEERS[i]: the 20 cells that share a row, column or box with cell i.
export const PEERS = Array.from({ length: 81 }, (_, i) => {
  const peers = [];
  for (let j = 0; j < 81; j++) {
    if (j !== i && (row(j) === row(i) || col(j) === col(i) || box(j) === box(i))) peers.push(j);
  }
  return peers;
});

// UNITS: the 27 rows, columns and boxes, each nine cell indexes.
export const UNITS = [
  ...Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => r * 9 + c)),
  ...Array.from({ length: 9 }, (_, c) => Array.from({ length: 9 }, (_, r) => r * 9 + c)),
  ...Array.from({ length: 9 }, (_, b) => Array.from({ length: 9 }, (_, k) =>
    (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3))),
];

export const canPlace = (grid, i, d) => PEERS[i].every((p) => grid[p] !== d);

// countSolutions stops at limit: two is enough to know a puzzle is not unique.
export function countSolutions(grid, limit = 2) {
  const g = grid.slice();
  let count = 0;
  const step = () => {
    let best = -1;
    let bestOptions = null;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const options = [];
      for (let d = 1; d <= 9; d++) if (canPlace(g, i, d)) options.push(d);
      if (options.length === 0) return;
      if (!bestOptions || options.length < bestOptions.length) {
        best = i;
        bestOptions = options;
        if (options.length === 1) break;
      }
    }
    if (best === -1) {
      count++;
      return;
    }
    for (const d of bestOptions) {
      g[best] = d;
      step();
      if (count >= limit) break;
    }
    g[best] = 0;
  };
  step();
  return count;
}

function fill(grid, rand) {
  const i = grid.indexOf(0);
  if (i === -1) return true;
  for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand)) {
    if (canPlace(grid, i, d)) {
      grid[i] = d;
      if (fill(grid, rand)) return true;
    }
  }
  grid[i] = 0;
  return false;
}

// generate makes a puzzle with exactly one solution and, where it can, the
// difficulty's number of givens. Symmetric removal keeps it looking made.
export function generate(seed, difficulty = 'easy') {
  const rand = rng(seed);
  const solution = new Array(81).fill(0);
  fill(solution, rand);
  const puzzle = solution.slice();
  const target = DIFFICULTIES[difficulty]?.givens ?? DIFFICULTIES.easy.givens;
  let givens = 81;
  for (const i of shuffle(Array.from({ length: 41 }, (_, k) => k), rand)) {
    if (givens <= target) break;
    const mirror = 80 - i;
    const keep = [puzzle[i], puzzle[mirror]];
    puzzle[i] = 0;
    puzzle[mirror] = 0;
    if (countSolutions(puzzle) !== 1) {
      [puzzle[i], puzzle[mirror]] = keep;
      continue;
    }
    givens -= i === mirror ? 1 : 2;
  }
  // Harder levels need more than pairs can give: take single cells too.
  for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k), rand)) {
    if (givens <= target) break;
    if (!puzzle[i]) continue;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle) !== 1) puzzle[i] = keep;
    else givens--;
  }
  return { puzzle, solution, seed, difficulty };
}

// conflicts: every filled cell whose digit repeats in its row, column or box.
export function conflicts(grid) {
  const bad = new Set();
  for (let i = 0; i < 81; i++) {
    if (grid[i] && PEERS[i].some((p) => grid[p] === grid[i])) bad.add(i);
  }
  return bad;
}

// completedUnits: the units that hold 1 to 9 with no repeats.
export function completedUnits(grid) {
  return UNITS.filter((unit) => new Set(unit.map((i) => grid[i]).filter(Boolean)).size === 9);
}

export const isSolved = (grid, solution) => grid.every((d, i) => d === solution[i]);
