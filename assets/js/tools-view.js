// Opens the tools. Each one is a module of its own under tools/, fetched when
// someone heads for it, so the rest of the site stays as light as it was.
import { chevron, svg, text } from './flow-ui.js';
import { enter } from './motion.js';
import { letterForHack, lettersForGuide, toolById, tools } from './tools.js';

const loaders = {
  index: () => import('./tools/index-view.js'), read: () => import('./tools/read-view.js'), write: () => import('./tools/write-view.js'),
  year: () => import('./tools/year-view.js'), pay: () => import('./tools/pay-view.js'), say: () => import('./tools/say-view.js'),
};
const pen = toolById.get('write').icon;

/** A link to a letter someone can send. `base` leads to the app from a page outside it. */
export const letterLink = ({id, title}, base = '') => `<a class="letter-link" href="${base}#tools/write/${id}">${svg(pen)}<span>${text(title)}</span>${chevron}</a>`;
export const letterFor = (hack, base) => letterForHack.has(hack) ? letterLink(letterForHack.get(hack), base) : '';
export const lettersOf = (guide, base) => lettersForGuide(guide).map(letter => letterLink(letter, base)).join('');
/** The tools as tiles, for the homepage. */
export const toolTiles = () => tools.map(({id, title, icon}) => `<a class="tool-tile" href="#tools/${id}">${svg(icon)}<span>${title}</span></a>`).join('');

export function createTools({root, announce}) {
  const loaded = new Map();
  const loading = new Map();
  let turn = 0;

  const load = id => loading.get(id) ?? loading.set(id, loaders[id]().then(module => { loaded.set(id, module); return module; }, error => { loading.delete(id); throw error; })).get(id);
  const idOf = route => route.tool ?? 'index';
  const show = (module, route) => {
    // A fresh element each time, so nothing from the last tool keeps listening.
    const place = document.createElement('div');
    place.className = 'tool tool-' + idOf(route);
    root.replaceChildren(place);
    root.removeAttribute('aria-busy');
    module.mount(place, {announce, part: route.part});
  };

  /** Waits until a tool can be drawn at once. Never fails: render() tells the visitor. */
  const ready = route => loaded.has(idOf(route)) || load(idOf(route)).catch(() => {});

  function render(route) {
    const mine = ++turn;
    if (!route) { root.replaceChildren(); return; }
    const id = idOf(route);
    if (loaded.has(id)) { show(loaded.get(id), route); return; }
    root.replaceChildren();
    root.setAttribute('aria-busy', 'true');
    load(id).then(module => {
      if (mine !== turn) return;
      show(module, route);
      enter(root.firstElementChild);
    }, () => {
      if (mine !== turn) return;
      root.removeAttribute('aria-busy');
      root.innerHTML = '<div class="empty-state" role="alert"><p>Unable to load. Check your connection and try again.</p><button class="button" type="button">Try again</button></div>';
      root.querySelector('button').addEventListener('click', () => render(route), {once: true});
    });
  }

  // The tool is on its way before the click lands.
  const ahead = ({target}) => {
    const id = /^#tools(?:\/([a-z]+))?/.exec(target.closest?.('a')?.getAttribute('href') ?? '');
    if (id) load(id[1] ?? 'index').catch(() => {});
  };
  document.addEventListener('pointerover', ahead, {passive: true});
  document.addEventListener('focusin', ahead);
  return {render, ready};
}
