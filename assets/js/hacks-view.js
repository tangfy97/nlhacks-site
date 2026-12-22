// The hacks: cards, the page that filters them, the hack of the day on the
// homepage, and the hacks someone saved. Content lives in hacks.js.
import { guides, topics } from './content.js';
import { hackById, hackOfTheDay, hacks, hacksFor, kinds } from './hacks.js';
import { escapeHTML } from './html.js';
import { chevron, officialLink, pick, svg, text } from './flow-ui.js';
import { smallHouse } from './houses.js';
import { letterFor } from './tools-view.js';
import { count, glow, moves, reflow, slide } from './motion.js';
import { copyFrom } from './tools/ui.js';

const guideById = new Map(guides.map(guide => [guide.id, guide]));
const topicById = new Map(topics.map(topic => [topic.id, topic]));
const kindById = new Map(kinds.map(kind => [kind.id, kind]));

// One line icon per kind, so the kind never depends on colour.
const icons = {
  money: '<circle cx="12" cy="12" r="8.5"/><path d="M15.2 8.6a4 4 0 1 0 0 6.8M7.2 11h6M7.2 13.4h6"/>',
  right: '<path d="M12 3.5 19 6v5.2c0 4.3-2.9 7.6-7 9.3-4.1-1.7-7-5-7-9.3V6z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
  trap: '<path d="M12 4.2 2.8 19.8h18.4z"/><path d="M12 10v4.4M12 17.1v.4"/>',
  time: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4V12l3.2 2"/>',
};
export const kindIcon = id => svg(icons[id]);
const bookmark = svg('<path d="M6 4.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1V21l-6-4-6 4Z"/>');
const share = svg('<path d="M12 15V3.500M7.500 7.500 12 3.500l4.500 4M6 11.500H4.500v9h15v-9H18"/>');
const back = svg('<path d="m15 5-7 7 7 7"/>');

/**
 * One hack. `saved` adds the buttons to share and save it, which need a script. `guideHref`
 * leads to the guide behind it; leave it out on that guide itself.
 */
export function hackCard(hack, {h = 'h3', saved, guideHref = guide => `#guide/${guide.id}`, guide = true, base = ''} = {}) {
  const kind = kindById.get(hack.kind);
  const about = guideById.get(hack.guide);
  return `<li class="hack" data-key="${hack.id}" data-kind="${hack.kind}"><article aria-labelledby="hack-${hack.id}">
    <p class="hack-kind">${kindIcon(hack.kind)}<span>${kind.label}</span></p>
    <${h} class="hack-title" id="hack-${hack.id}" tabindex="-1">${text(hack.title)}</${h}>
    <p class="hack-text">${text(hack.text)}</p>
    <ul class="official-links hack-links">${[hack.link, ...hack.others].map(officialLink).join('')}</ul>
    ${letterFor(hack.id, base)}
    ${guide ? `<a class="hack-guide" href="${guideHref(about)}">${smallHouse(about.topic)}<span>${text(about.title.en)}</span>${chevron}</a>` : ''}
    ${saved === undefined ? '' : `<button class="icon-button hack-share" type="button" data-share-hack="${hack.id}" aria-label="Share hack: ${escapeHTML(hack.title)}">${share}</button><button class="icon-button save-button hack-save" type="button" data-save-hack="${hack.id}" aria-pressed="${saved}" aria-label="${saved ? 'Remove' : 'Save'} hack: ${escapeHTML(hack.title)}">${bookmark}</button>`}
  </article></li>`;
}

/** A link to one hack, for lists of results. */
export const hackRow = hack => `<a class="hack-row" href="#hack/${hack.id}">${kindIcon(hack.kind)}<span>${text(hack.title)}</span>${chevron}</a>`;

const kindOptions = [{id: 'all', say: 'every hack'}, ...kinds.map(({id}) => ({id, say: {money: 'ways to save money', right: 'rights you have', trap: 'traps to avoid', time: 'ways to save time'}[id]}))];
const topicOptions = [{id: 'all', say: 'every topic'}, ...topics.filter(({id}) => hacks.some(hack => hack.topic === id)).map(({id, title}) => ({id, say: title.en}))];

/** `#hacks`, `#hacks/<topic>`, `#hacks/<topic>/<kind>` or `#hack/<id>`. */
export function hacksRoute(hash) {
  if (hash.startsWith('hack/')) {
    const hack = hackById.get(hash.slice(5));
    return hack && {hack: hack.id, topic: hack.topic, kind: 'all'};
  }
  if (hash !== 'hacks' && !hash.startsWith('hacks/')) return;
  const [, topic = 'all', kind = 'all'] = hash.split('/');
  if (!topicOptions.some(option => option.id === topic) || !kindOptions.some(option => option.id === kind)) return;
  return {topic, kind};
}
const hashOf = ({topic, kind}) => '#hacks' + (topic === 'all' && kind === 'all' ? '' : `/${topic}` + (kind === 'all' ? '' : `/${kind}`));
const matches = ({topic, kind}) => hacks.filter(hack => (topic === 'all' || hack.topic === topic) && (kind === 'all' || hack.kind === kind));

export function createHacks({ storage, announce, $, onSave }) {
  const ids = new Set(hacks.map(hack => hack.id));
  const read = () => storage.readSet('nlhacks-saved-hacks', ids);
  let saved = read();
  let shown = {topic: 'all', kind: 'all'};
  let deck;
  const card = (hack, options) => hackCard(hack, {saved: saved.has(hack.id), ...options});

  function renderGrid() {
    const found = matches(shown);
    $('#hack-grid').innerHTML = found.map(hack => card(hack, {h: 'h2'})).join('');
    $('#hack-empty').hidden = found.length > 0;
    count($('#hack-count'), `${found.length} ${found.length === 1 ? 'hack' : 'hacks'}`);
    return found;
  }

  /** The page of hacks. A link to one hack opens its topic and shows the hack. */
  function render(route) {
    shown = {topic: route.topic, kind: route.kind};
    $('#hack-filter').innerHTML = `<span class="clause-start">Show</span> ${pick('kind', 'Kind of hack', kindOptions, shown.kind)} <span class="clause-start">in</span> ${pick('topic', 'Topic', topicOptions, shown.topic)}`;
    renderGrid();
  }

  /** After the page is drawn: bring a linked hack into view and say which one it is. */
  function show(id) {
    const target = document.getElementById('hack-' + id);
    if (!target) return;
    target.scrollIntoView({block: 'center', behavior: 'instant'});
    target.focus({preventScroll: true});
    if (moves()) glow(target.closest('article'));
  }

  // The sentence changes the list in place and the address with it, without a new history entry.
  function change(select) {
    shown = {...shown, [select.name]: select.value};
    const clause = select.closest('.pick');
    clause.querySelector('.pick-text').innerHTML = text((select.name === 'kind' ? kindOptions : topicOptions).find(option => option.id === select.value).say);
    history.replaceState(history.state, '', hashOf(shown));
    let found;
    reflow($('#hack-grid'), '.hack', () => { found = renderGrid(); });
    announce(`${found.length} ${found.length === 1 ? 'hack' : 'hacks'}`);
  }

  function toggle(id, button) {
    saved = read();
    const was = saved.has(id);
    if (was) saved.delete(id); else saved.add(id);
    storage.set('nlhacks-saved-hacks', JSON.stringify([...saved]));
    for (const each of document.querySelectorAll(`[data-save-hack="${id}"]`)) {
      each.setAttribute('aria-pressed', String(!was));
      each.setAttribute('aria-label', `${was ? 'Save' : 'Remove'} hack: ${hackById.get(id).title}`);
    }
    announce(was ? 'Hack removed from Saved' : 'Hack saved');
    onSave(id, button);
  }

  /** A phone offers its own ways to send a link. Elsewhere it goes to the clipboard. */
  async function send(id, button) {
    const {title, text: says} = hackById.get(id);
    const url = `${location.origin}/#hack/${id}`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      // Closing the sheet without choosing is not a mistake.
      try { await navigator.share({title, text: `${title}. ${says}`, url}); return; } catch (error) { if (error.name === 'AbortError') return; }
    }
    copyFrom(button, url, {announce, done: 'Link copied', failed: 'Unable to copy. Open the hack and copy the address of the page.', after: button.closest('article').querySelector('.hack-text')});
  }

  /** The hack of the day, with the others one tap away on either side. */
  function renderHome() {
    const first = hacks.indexOf(hackOfTheDay());
    deck ??= first;
    $('#hack-lead').innerHTML = `<div class="deck-head"><h2 id="hack-lead-title">${deck === first ? 'Hack of the day' : 'Another hack'}</h2>
      <div class="deck-controls"><button class="icon-button" type="button" data-deck="-1" aria-label="Previous hack">${back}</button><button class="icon-button" type="button" data-deck="1" aria-label="Next hack">${chevron}</button></div></div>
      <ul class="hack-deck">${card(hacks[deck])}</ul>
      <a class="all-hacks" href="#hacks">All ${hacks.length} hacks${chevron}</a>`;
  }
  // Only the card and its heading change, so focus stays on the button that turned it.
  function step(direction) {
    deck = (deck + direction + hacks.length) % hacks.length;
    $('#hack-lead-title').textContent = deck === hacks.indexOf(hackOfTheDay()) ? 'Hack of the day' : 'Another hack';
    $('.hack-deck').innerHTML = card(hacks[deck]);
    slide($('.hack-deck .hack'), direction);
    announce(hacks[deck].title);
  }

  // Swiping the card sideways turns it. The buttons do the same for everyone else.
  let from;
  document.addEventListener('pointerdown', event => {
    from = event.target.closest('.hack-deck') && !event.target.closest('a, button') && event.isPrimary ? {x: event.clientX, y: event.clientY} : undefined;
  });
  document.addEventListener('pointerup', event => {
    if (!from) return;
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
    from = undefined;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  });
  document.addEventListener('keydown', event => {
    if (!event.target.closest?.('#hack-lead') || event.target.matches('a') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
  document.addEventListener('click', event => {
    const turn = event.target.closest('[data-deck]');
    if (turn) step(Number(turn.dataset.deck));
    const save = event.target.closest('[data-save-hack]');
    if (save) toggle(save.dataset.saveHack, save);
    const sharing = event.target.closest('[data-share-hack]');
    if (sharing) send(sharing.dataset.shareHack, sharing);
  });
  document.addEventListener('change', event => { if (event.target.closest('#hack-filter')) change(event.target); });
  document.addEventListener('submit', event => { if (event.target.id === 'hack-filter') event.preventDefault(); });

  return {
    render, show, renderHome,
    /** The hacks of one guide, or of one topic with a link to the rest. */
    forGuide: id => hacksFor(id).map(hack => card(hack, {guide: false})).join(''),
    forTopic: id => hacks.filter(hack => hack.topic === id),
    card,
    saved: () => hacks.filter(hack => saved.has(hack.id)),
    get count() { return saved.size; },
    sync() { const before = [...saved].join(); saved = read(); return before !== [...saved].join(); },
    title: route => route.topic === 'all' ? 'Hacks' : `Hacks: ${topicById.get(route.topic).title.en}`,
  };
}
