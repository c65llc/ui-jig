// settings.main: appearance, density and the helpers a player can turn off.
import { h, bar, iconButton } from '../js/dom.js';

export function render({ go, game }) {
  const s = game.getSettings();
  const segmented = (key, label, options, region) =>
    h('div.setting', { 'data-region': region },
      h('span.setting__label', { id: `${key}-label` }, label),
      h('div.segmented', { role: 'radiogroup', 'aria-labelledby': `${key}-label` },
        ...options.map(([value, text]) => h('button.chip', {
          type: 'button', role: 'radio', 'aria-checked': String(s[key] === value),
          onclick: () => { game.updateSettings({ [key]: value }); go('settings', { replace: true }); },
        }, text))));
  const toggle = (key, label, detail, region) =>
    h('label.setting.setting--toggle', { 'data-region': region },
      h('span', {}, h('span.setting__label', {}, label), h('span.setting__detail', {}, detail)),
      h('input.switch', { type: 'checkbox', role: 'switch', checked: s[key], onchange: (e) => game.updateSettings({ [key]: e.target.checked }) }));
  const el = h('main.screen.screen--settings', {},
    bar({ leading: iconButton('back', 'Back', () => history.back(), 'back'), title: 'Settings' }),
    h('div.page', {},
      h('section.group', { 'data-region': 'look' },
        h('h2.section-title', {}, 'Look'),
        segmented('appearance', 'Appearance', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], 'appearance'),
        segmented('density', 'Board size', [['compact', 'Compact'], ['standard', 'Standard'], ['relaxed', 'Large']], 'density')),
      h('section.group', { 'data-region': 'assists' },
        h('h2.section-title', {}, 'Assists'),
        toggle('highlightPeers', 'Highlight row, column and box', 'Shade the cells that share a unit with the selected one.', 'highlight-peers'),
        toggle('showMistakes', 'Show conflicts', 'Mark a digit red when it repeats in its row, column or box.', 'show-conflicts'),
        toggle('autoClearNotes', 'Clear notes automatically', 'Placing a digit removes it from the notes it rules out.', 'auto-clear-notes'),
        toggle('showTimer', 'Show the timer', 'Times are still kept for statistics.', 'show-timer'))));
  return { el, title: 'Settings' };
}
