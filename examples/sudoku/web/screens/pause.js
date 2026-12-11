// play.pause: a sheet over the hidden board; the clock stops while it is up.
import { h } from '../js/dom.js';
import { DIFFICULTIES } from '../js/sudoku.js';

export function render({ go, game }) {
  const g = game.current();
  if (!g) return null;
  if (!g.paused) game.setPaused(true);
  const close = (then) => { game.setPaused(false); then(); };
  const el = h('div.overlay', { 'data-region': 'scrim' },
    h('section.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pause-title' },
      h('div.sheet__grabber', { 'aria-hidden': 'true' }),
      h('h2.sheet__title', { id: 'pause-title', 'data-region': 'title' }, 'Paused'),
      h('p.sheet__meta', { 'data-region': 'summary' },
        `${DIFFICULTIES[g.difficulty].label} · ${game.formatTime(g.elapsed)} · ${g.mistakes} mistakes`),
      h('button.button', { type: 'button', 'data-region': 'resume', onclick: () => close(() => go('game', { replace: true, sheet: '' })) }, 'Resume'),
      h('button.button.button--quiet', { type: 'button', 'data-region': 'restart', onclick: () => { game.restart(); go('game', { replace: true, sheet: '' }); } }, 'Restart this puzzle'),
      h('button.button.button--quiet', { type: 'button', 'data-region': 'new-game', onclick: () => go('home', { sheet: '' }) }, 'New game'),
      h('button.button.button--quiet', { type: 'button', 'data-region': 'settings', onclick: () => go('settings', { sheet: '' }) }, 'Settings')));
  const onKey = (e) => { if (e.key === 'Escape') close(() => go('game', { replace: true, sheet: '' })); };
  document.addEventListener('keydown', onKey);
  return { el, cleanup: () => document.removeEventListener('keydown', onKey) };
}
