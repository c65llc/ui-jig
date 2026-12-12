// home.start: continue the saved game, or choose a difficulty and start one.
import { h, bar, iconButton, icon } from '../js/dom.js';
import { DIFFICULTIES } from '../js/sudoku.js';

let chosen = 'medium';

export function render({ go, game }) {
  const saved = game.savedGame();
  const chips = Object.entries(DIFFICULTIES).map(([id, d]) =>
    h('button.chip', {
      type: 'button', role: 'radio', 'aria-checked': String(id === chosen), 'data-region': `difficulty/${id}`,
      onclick: () => { chosen = id; chips.forEach((c) => c.setAttribute('aria-checked', String(c.dataset.region === `difficulty/${id}`))); },
    }, d.label));
  const today = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  const el = h('main.screen.screen--home', {},
    bar({
      title: '',
      trailing: [
        iconButton('stats', 'Statistics', () => go('stats'), 'stats'),
        iconButton('settings', 'Settings', () => go('settings'), 'settings'),
      ],
    }),
    h('div.home', {},
      h('section.hero', { 'data-region': 'hero' },
        h('div.logo', { 'aria-hidden': 'true' }, ...Array.from({ length: 9 }, (_, i) => h('span', {}, [1, 0, 0, 0, 5, 0, 0, 0, 9][i] || ''))),
        h('p.hero__name', {}, 'Ninefold'),
        h('p.hero__tagline', {}, 'Nine rows, nine columns, nine boxes. One answer.')),
      saved && h('button.continue-card', {
        type: 'button', 'data-region': 'continue',
        onclick: () => { game.resume(); go('game'); },
      },
        h('span.continue-card__label', {}, 'Continue'),
        h('span.continue-card__meta', {}, `${DIFFICULTIES[saved.difficulty].label} · ${game.formatTime(saved.elapsed)}`),
        icon('play')),
      h('section.new-game', { 'data-region': 'new' },
        h('h2.section-title', {}, 'New game'),
        h('div.chips', { role: 'radiogroup', 'aria-label': 'Difficulty', 'data-region': 'difficulty' }, ...chips),
        h('button.button', {
          type: 'button', 'data-region': 'start',
          onclick: () => { game.newGame({ difficulty: chosen }); go('game'); },
        }, 'Start')),
      h('button.daily-card', {
        type: 'button', 'data-region': 'daily',
        onclick: () => { game.newGame({ difficulty: 'medium', seed: game.dailySeed(), daily: true }); go('game'); },
      }, icon('calendar'), h('span', {}, h('strong', {}, 'Daily puzzle'), h('span.muted', {}, ` · ${today}`))),
      h('button.button.button--quiet', { type: 'button', 'data-region': 'how-to', onclick: () => go('how-to') }, 'How to play')));
  return { el, title: '' };
}
