// Ninefold's shell: reads the URL, applies settings to the page and shows one
// screen at a time. ?view= picks the screen and ?scenario= sets up a known
// game for demos and screenshots without touching a saved game.
import * as game from './game.js';
import { scenarios } from './scenarios.js';
import * as home from '../screens/home.js';
import * as board from '../screens/board.js';
import * as pause from '../screens/pause.js';
import * as solved from '../screens/solved.js';
import * as stats from '../screens/stats.js';
import * as settings from '../screens/settings.js';
import * as howTo from '../screens/how-to.js';

const screens = { home, game: board, stats, settings, 'how-to': howTo };
const overlays = { pause, solved };
const root = document.getElementById('app');
let cleanup = () => {};

function applySettings() {
  const s = game.getSettings();
  const html = document.documentElement;
  if (s.appearance === 'auto') delete html.dataset.theme;
  else html.dataset.theme = s.appearance;
  html.dataset.density = s.density;
}

export function go(view, { replace = false, ...params } = {}) {
  const url = new URL(location.href);
  url.searchParams.set('view', view);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  history[replace ? 'replaceState' : 'pushState']({}, '', url);
  show();
}
export const back = () => (history.length > 1 ? history.back() : go('home'));

function show() {
  cleanup();
  const params = new URL(location.href).searchParams;
  const view = params.get('view') ?? 'home';
  const screen = screens[view] ?? home;
  const ctx = { go, back, params, game };
  root.replaceChildren();
  root.dataset.screen = view;
  const result = screen.render(ctx);
  root.append(result.el);
  const overlayName = params.get('sheet');
  const overlay = overlays[overlayName]?.render(ctx);
  if (overlay) root.append(overlay.el);
  cleanup = () => {
    result.cleanup?.();
    overlay?.cleanup?.();
  };
  document.title = result.title ? `${result.title} · Ninefold` : 'Ninefold';
}

const params = new URL(location.href).searchParams;
const scenario = params.get('scenario');
if (scenario && scenarios[scenario]) {
  game.setPersistence(false);
  game.loadSettings();
  if (params.get('density')) game.updateSettings({ density: params.get('density') });
  if (params.get('theme')) game.updateSettings({ appearance: params.get('theme') });
  scenarios[scenario](game);
} else {
  game.loadSettings();
}
applySettings();
game.subscribe((e) => {
  if (e.type === 'settings') applySettings();
});
window.addEventListener('popstate', show);
show();
document.documentElement.dataset.ready = 'true';
