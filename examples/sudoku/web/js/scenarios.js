// Known games for demos and screenshots: ?scenario=<name> sets one up without
// reading or writing the saved game, so a tour always shows the same board.
const SEED = 20261211;

function play(game, count) {
  const g = game.current();
  let placed = 0;
  for (let i = 0; i < 81 && placed < count; i++) {
    if (g.grid[i] === 0) {
      game.select(i);
      game.enter(g.solution[i]);
      placed++;
    }
  }
}

function pencil(game, cells) {
  const g = game.current();
  game.toggleNotesMode();
  for (const i of cells) {
    game.select(i);
    for (let d = 1; d <= 9; d++) {
      if (game.current().grid.every((v, j) => v !== d || !sharesUnit(i, j))) game.enter(d);
    }
  }
  game.toggleNotesMode();
  return g;
}
const sharesUnit = (a, b) => Math.floor(a / 9) === Math.floor(b / 9) || a % 9 === b % 9
  || (Math.floor(a / 27) === Math.floor(b / 27) && Math.floor((a % 9) / 3) === Math.floor((b % 9) / 3));

const empties = (game) => game.current().grid.flatMap((d, i) => (d ? [] : [i]));

export const scenarios = {
  // A puzzle as dealt.
  fresh: (game) => game.newGame({ difficulty: 'medium', seed: SEED }),
  // Twenty moves in, a cell selected so its row, column, box and digit light up.
  midgame: (game) => {
    game.newGame({ difficulty: 'medium', seed: SEED });
    play(game, 20);
    game.current().elapsed = 252;
    // A digit you entered, so its row, column, box and every other copy light up.
    const g = game.current();
    game.select(g.grid.findIndex((d, i) => i >= 36 && d !== 0 && g.puzzle[i] === 0));
  },
  // Pencil marks in the empty cells of the top band.
  notes: (game) => {
    game.newGame({ difficulty: 'hard', seed: SEED });
    play(game, 6);
    pencil(game, empties(game).filter((i) => i < 27));
    game.current().elapsed = 418;
    game.select(empties(game)[0]);
    game.toggleNotesMode();
  },
  // A wrong digit that repeats in its box: both copies turn red.
  conflict: (game) => {
    game.newGame({ difficulty: 'medium', seed: SEED });
    play(game, 12);
    const g = game.current();
    const i = empties(game).find((c) => [...Array(81).keys()].some((j) => g.grid[j] && sharesUnit(c, j) && g.grid[j] !== g.solution[c]));
    const clash = [...Array(81).keys()].find((j) => g.grid[j] && sharesUnit(i, j) && g.grid[j] !== g.solution[i]);
    game.select(i);
    game.enter(g.grid[clash]);
    g.elapsed = 305;
  },
  // A hint just placed, pointed at.
  hint: (game) => {
    game.newGame({ difficulty: 'hard', seed: SEED });
    play(game, 8);
    game.current().elapsed = 540;
    game.select(-1);
    game.hint();
  },
  // One cell left; the next move solves it.
  'last-cell': (game) => {
    game.newGame({ difficulty: 'easy', seed: SEED });
    play(game, empties(game).length - 1);
    game.current().elapsed = 371;
    game.select(empties(game)[0]);
  },
  // Solved, with the dialog to show.
  solved: (game) => {
    game.newGame({ difficulty: 'easy', seed: SEED });
    play(game, empties(game).length - 1);
    game.current().elapsed = 384;
    play(game, 1);
  },
  // Paused mid-game.
  paused: (game) => {
    game.newGame({ difficulty: 'medium', seed: SEED });
    play(game, 20);
    game.current().elapsed = 252;
    game.setPaused(true);
  },
};
