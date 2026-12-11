// home.stats: games played, solved, best time and streak for each difficulty.
import { h, bar, iconButton } from '../js/dom.js';
import { DIFFICULTIES } from '../js/sudoku.js';

export function render({ go, game, params }) {
  const stats = params.get('scenario') ? DEMO : game.getStats();
  const rows = Object.entries(DIFFICULTIES).map(([id, d]) => {
    const s = stats[id] ?? { played: 0, solved: 0, best: null, streak: 0 };
    return h('li.stats-card', { 'data-region': `levels/${id}` },
      h('h2.stats-card__title', {}, d.label),
      h('dl.stats-card__grid', {},
        h('div', {}, h('dt', {}, 'Played'), h('dd', {}, String(s.played))),
        h('div', {}, h('dt', {}, 'Solved'), h('dd', {}, s.played ? `${Math.round((100 * s.solved) / s.played)}%` : '–')),
        h('div', {}, h('dt', {}, 'Best'), h('dd', {}, s.best === null ? '–' : game.formatTime(s.best))),
        h('div', {}, h('dt', {}, 'Streak'), h('dd', {}, String(s.streak)))));
  });
  const any = Object.values(stats).some((s) => s.played);
  const el = h('main.screen.screen--stats', {},
    bar({ leading: iconButton('back', 'Home', () => go('home'), 'back'), title: 'Statistics' }),
    h('div.page', {},
      any ? h('ul.stats-list', { 'data-region': 'levels' }, ...rows)
        : h('p.empty', { 'data-region': 'levels' }, 'Finish a puzzle and your times appear here.')));
  return { el, title: 'Statistics' };
}

// What a tour shows: a season of play, not an empty page.
const DEMO = {
  easy: { played: 31, solved: 30, best: 212, streak: 9 },
  medium: { played: 24, solved: 21, best: 384, streak: 4 },
  hard: { played: 12, solved: 9, best: 702, streak: 2 },
  expert: { played: 3, solved: 1, best: 1415, streak: 0 },
};
