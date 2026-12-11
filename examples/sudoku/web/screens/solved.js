// play.solved: the dialog when the last digit lands.
import { h } from '../js/dom.js';
import { DIFFICULTIES } from '../js/sudoku.js';

export function render({ go, game }) {
  const g = game.current();
  if (!g?.solved) return null;
  const stat = (label, value, region) => h('div.stat', { 'data-region': region }, h('span.stat__value', {}, value), h('span.stat__label', {}, label));
  const share = async () => {
    const text = `I solved a ${DIFFICULTIES[g.difficulty].label.toLowerCase()} Ninefold in ${game.formatTime(g.elapsed)}.`;
    try {
      if (navigator.share) await navigator.share({ text });
      else await navigator.clipboard.writeText(text);
      shareButton.textContent = navigator.share ? 'Shared' : 'Copied';
    } catch { /* the person closed the share sheet */ }
  };
  const shareButton = h('button.button.button--quiet', { type: 'button', 'data-region': 'share', onclick: share }, 'Share');
  const el = h('div.overlay', { 'data-region': 'scrim' },
    h('section.dialog', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'solved-title' },
      h('div.dialog__burst', { 'aria-hidden': 'true' }, ...Array.from({ length: 9 }, (_, i) => h('span', {}, String(i + 1)))),
      h('h2.dialog__title', { id: 'solved-title', 'data-region': 'title' }, 'Solved'),
      h('p.dialog__time', { 'data-region': 'time' }, game.formatTime(g.elapsed)),
      g.newBest && h('p.badge', { 'data-region': 'best-badge' }, 'New best time'),
      h('div.stats-row', { 'data-region': 'stats' },
        stat('Mistakes', String(g.mistakes), 'mistakes'),
        stat('Hints', String(g.hints), 'hints'),
        stat('Best', g.best === null || g.best === undefined ? game.formatTime(g.elapsed) : game.formatTime(Math.min(g.best, g.elapsed)), 'best')),
      h('button.button', { type: 'button', 'data-region': 'new-game', onclick: () => { game.newGame({ difficulty: g.difficulty }); go('game', { replace: true, sheet: '' }); } }, 'Next puzzle'),
      shareButton,
      h('button.button.button--quiet', { type: 'button', 'data-region': 'home', onclick: () => go('home', { sheet: '' }) }, 'Home')));
  return { el };
}
