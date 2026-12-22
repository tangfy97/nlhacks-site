import { createBuying, buyingRoute } from './buying.js';
import { terms, termById, guideTerms, initial, letters } from './glossary.js';
import { correction, search as lookUp } from './search.js';
import { pageOf } from './pages.js';
import { createMoving, movingRoute } from './moving.js';
import { topics, guides } from './content.js';
import { translate } from './i18n.js';
import { letters as mail } from './letters.js';
import { enter, moor, reflow, resize, turn } from './motion.js';
import { canal, house, smallHouse } from './houses.js';
import { escapeHTML } from './html.js';
import { markBrand, markDutch } from './dutch.js';
import { gapList, outside, signpostHtml, source, svg, termRows } from './flow-ui.js';
import { createHacks, hackRow, hacksRoute } from './hacks-view.js';
import { letterById, toolById, toolsRoute } from './tools.js';
import { createTools, letterLink, lettersOf, toolTiles } from './tools-view.js';
import { away, showDate, today } from './dates.js';
import { nextUp } from './tools/year.js';

const $ = (selector) => document.querySelector(selector);
const guideById = new Map(guides.map((guide) => [guide.id, guide]));
const topicById = new Map(topics.map((topic) => [topic.id, topic]));
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* Continue with in-memory state. */ } },
  readSet(key, validIds) {
    try {
      const value = JSON.parse(this.get(key));
      return new Set(Array.isArray(value) ? value.filter((id) => validIds.has(id)) : []);
    } catch { return new Set(); }
  },
};
const language = 'en';
const dutch = $('#dutch');
dutch.checked = storage.get('nlhacks-dutch') !== 'off';
dutch.addEventListener('change', () => storage.set('nlhacks-dutch', dutch.checked ? 'on' : 'off'));
const state = { saved: storage.readSet('nlhacks-saved', guideById) };
const t = (key, values) => translate(language, key, values);
// Visible English copy, with any Dutch words marked. Attributes use escapeHTML.
const copy = value => markBrand(markDutch(escapeHTML(value)));
const arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const bookmark = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1V21l-6-4-6 4Z"/></svg>';
const search = $('#search');
const menuToggle = $('.menu-toggle');
const setMenu = open => menuToggle.setAttribute('aria-expanded', String(open));
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
search.addEventListener('focus', () => setMenu(false));
matchMedia('(max-width: 52em)').addEventListener('change', () => setMenu(false));
let announcementTimer;

function announce(message) {
  clearTimeout(announcementTimer);
  $('#announcement').textContent = '';
  announcementTimer = setTimeout(() => { $('#announcement').textContent = message; }, 180);
}

function readRoute(hash = location.hash.slice(1)) {
  const buy = buyingRoute(hash);
  if (buy) return { view: 'buying', step: buy };
  const move = movingRoute(hash);
  if (move) return { view: 'moving', step: move };
  const hack = hacksRoute(hash);
  if (hack) return { view: 'hacks', hacks: hack };
  const tool = toolsRoute(hash);
  if (tool) return { view: 'tools', ...tool };
  if (hash.startsWith('guide/') && guideById.has(hash.slice(6))) {
    const guide = guideById.get(hash.slice(6));
    if (guide.topic === 'mortgage') return { view:'buying', passage:guide.id };
    return { view:'article', guide:guide.id };
  }
  if (hash.startsWith('topic/') && topicById.has(hash.slice(6))) return { view: 'directory', topic: hash.slice(6) };
  if (hash === 'search') return { view: 'directory', query: '' };
  if (hash === 'glossary') return { view: 'glossary' };
  if (hash.startsWith('glossary/') && letters.includes(hash.slice(9))) return { view: 'glossary', letter: hash.slice(9) };
  if (hash.startsWith('term/') && termById.has(hash.slice(5))) return { view: 'term', term: termById.get(hash.slice(5)) };
  if (hash.startsWith('search/')) {
    try { return { view: 'directory', query: decodeURIComponent(hash.slice(7)) }; } catch { return { view: 'directory', query: hash.slice(7) }; }
  }
  if (hash === 'saved') return { view: 'directory', saved: true };
  if (hash === 'guides') return { view: 'directory' };
  if (hash === 'about') return { view: 'about' };
  return { view: ['', 'home', 'main'].includes(hash) ? 'home' : 'missing' };
}

function localize() {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-i18n]').forEach((element) => { element.textContent = t(element.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-aria]').forEach((element) => { element.setAttribute('aria-label', t(element.dataset.i18nAria)); });
}

function renderNavigation(route) {
  const active = route.view === 'hacks' ? '#hacks' : route.view === 'tools' ? '#tools' : route.view === 'moving' ? '#first-steps' : route.view === 'buying' ? '#topic/mortgage' : route.term || route.view === 'glossary' ? '#glossary' :
    route.guide || (route.view === 'directory' && route.query === undefined) ? '#guides' : '';
  $('#personal').hidden = route.view !== 'directory' || Boolean(route.topic) || route.query !== undefined;
  document.querySelectorAll('#main-nav a, #personal a').forEach(link => {
    const current = link.closest('#personal') ? (route.saved ? '#saved' : '#guides') : active;
    link.querySelector('.mark')?.remove();
    if (link.hash === current) {
      link.setAttribute('aria-current', 'page');
      link.insertAdjacentHTML('beforeend', '<span class="mark"></span>');
    } else link.removeAttribute('aria-current');
  });
  const saved = state.saved.size + hacksView.count;
  $('#saved-count').textContent = `(${saved})`;
  $('#saved-count').hidden = saved === 0;
}

function guideLabel(guide) {
  return `<span class="guide-label"><span class="guide-title">${copy(guide.title[language])}</span><span class="dutch" lang="nl" translate="no"><span>${escapeHTML(guide.dutch)}</span></span></span>`;
}

function guideLinks(items) {
  return items.map(guide => `<li><a href="#guide/${guide.id}"><span>${copy(guide.title[language])}</span>${arrow}</a></li>`).join('');
}

function renderGlossary(route) {
  $('#letters').innerHTML = ['', ...letters].map(letter => {
    const href = letter ? '#glossary/' + letter : '#glossary';
    return `<a href="${href}"${letter === (route.letter ?? '') ? ' aria-current="page"' : ''}>${letter || 'All'}</a>`;
  }).join('');
  $('#dictionary').innerHTML = (route.letter ? [route.letter] : letters).map(letter =>
    `<section class="letter-group"><h2>${letter}</h2><div>${termRows(terms.filter(term => initial(term) === letter))}</div></section>`).join('');
}

function renderLetter(id) {
  const item = mail.find(letter => letter.id === id);
  $('#letter').innerHTML = item ? `<div><h3>${copy(item.meaning)}</h3><p>${copy(item.how)}</p><ul>${item.links.map((link) =>
    `<li><a ${outside(link)}>${copy(link.label)} ${source(link)}</a></li>`).join('')}
    <li><a href="#guide/${item.guide}">${copy(guideById.get(item.guide).title[language])} <small>Guide</small></a></li></ul></div>` : '';
}
// What is open on the homepage stays open after a reload, for as long as the tab lives.
const tab = {
  get(key) { try { return sessionStorage.getItem(key) ?? undefined; } catch { return undefined; } },
  set(key, value) { try { if (value) sessionStorage.setItem(key, value); else sessionStorage.removeItem(key); } catch { /* It only matters after a reload. */ } },
};
let openLetter = mail.find(({ id }) => id === tab.get('nlhacks-letter'))?.id;
$('#letter-lead').addEventListener('change', ({ target }) => { openLetter = target.value; tab.set('nlhacks-letter', openLetter); resize($('#letter'), () => renderLetter(openLetter)); });

// On a wide screen the houses stand side by side, so one is always open. In the
// list on a phone each one opens and closes in its own place.
const street = matchMedia('(min-width: 62.5625em)');
let openTopic = topicById.has(tab.get('nlhacks-house')) ? tab.get('nlhacks-house') : street.matches ? topics[0].id : undefined;
function openHouse(button) {
  const list = $('#' + button.getAttribute('aria-controls'));
  const opening = list.hidden;
  if (!opening && street.matches) return;
  if (street.matches) for (const other of document.querySelectorAll('#topic-grid [aria-expanded=true]')) {
    other.setAttribute('aria-expanded', 'false');
    $('#' + other.getAttribute('aria-controls')).hidden = true;
  }
  button.setAttribute('aria-expanded', String(opening));
  list.hidden = !opening;
  openTopic = opening ? button.dataset.topic : undefined;
  tab.set('nlhacks-house', openTopic);
  sail();
  if (!opening) return;
  // The guides move, the water under them does not.
  for (const item of list.children) enter(item, street.matches ? 6 : -6);
  if (!street.matches) moor($('.boat'));
}
// The barge lies at the open house. In the list the water comes to that house.
function sail() {
  const water = $('.canal');
  const at = topics.findIndex(({ id }) => id === openTopic);
  water.hidden = at < 0;
  water.style.setProperty('--at', Math.max(at, 0));
  for (const reflection of water.querySelectorAll('[data-reflection]')) reflection.toggleAttribute('data-open', reflection.dataset.reflection === openTopic);
  if (at >= 0 && !street.matches) $('#guides-' + openTopic).before(water);
}
// The barge can be pulled along too, and opens each house it passes.
$('#topic-grid').addEventListener('pointerdown', (down) => {
  const water = down.target.closest('.canal');
  if (!water || !street.matches || down.button) return;
  down.preventDefault();
  water.setPointerCapture(down.pointerId);
  const houseAt = ({ clientX }) => {
    const { left, width } = water.getBoundingClientRect();
    return Math.min(topics.length - 1, Math.max(0, (clientX - left) / width * topics.length - .5));
  };
  const open = (at) => openHouse(document.querySelectorAll('#topic-grid .house')[Math.round(at)]);
  const pull = (event) => {
    if (!('pulled' in water.dataset) && Math.abs(event.clientX - down.clientX) < 5) return;
    water.dataset.pulled = '';
    open(houseAt(event));
    water.style.setProperty('--at', houseAt(event));
  };
  const release = (event) => {
    water.removeEventListener('pointermove', pull);
    delete water.dataset.pulled;
    if (event.type === 'pointerup') open(houseAt(event));
    sail();
  };
  water.addEventListener('pointermove', pull);
  water.addEventListener('pointerup', release, { once: true });
  water.addEventListener('pointercancel', release, { once: true });
});
$('#topic-grid').addEventListener('click', ({ target }) => { const button = target.closest('.house'); if (button) openHouse(button); });
street.addEventListener('change', () => {
  if (street.matches) openTopic ??= topics[0].id;
  if (shownHash === '#home') renderHome();
});

function renderHome() {
  moving.renderHome();
  $('#letter-senders').innerHTML = mail.map(({ id, sender }) => `<label class="chip"><input type="radio" name="letter" value="${id}" ${id === openLetter ? 'checked' : ''}><span lang="nl" translate="no" data-text="${sender}">${sender}</span></label>`).join('');
  renderLetter(openLetter);
  buying.renderHome();
  hacksView.renderHome();
  $('#tool-lead').innerHTML = toolTiles();
  renderNextDay();
  $('#topic-grid').innerHTML = topics.map(({ id, title }, i) => `<h2 style="--i:${i + 1}"><button class="house" type="button" data-topic="${id}" aria-expanded="${id === openTopic}" aria-controls="guides-${id}">${house(id)}${smallHouse(id)}<span class="house-name">${copy(title[language])}</span></button></h2>
    <ul id="guides-${id}" ${id === openTopic ? '' : 'hidden'}>${guides.filter((guide) => guide.topic === id && (!guide.ref || ['buying', 'mortgage', 'buying-costs'].includes(guide.id))).map((guide) => `<li><a href="${guide.id === 'buying' ? '#topic/mortgage' : '#guide/' + guide.id}">${guideLabel(guide)}</a></li>`).join('')}${hackLink(id)}</ul>`).join('') + canal(topics.map(({ id }) => id), today());
  sail();
}

// The one day to know about now. Without one, the line stays away.
function renderNextDay() {
  const now = today();
  const event = nextUp(now);
  $('#next-day').innerHTML = event ? `<a href="${event.guide ? '#guide/' + event.guide : '#tools/year'}"><b>${showDate(event.date).replace(/ \d{4}$/, '')}</b><span>${copy(event.title)} <small>${away(event.date, now)}</small></span>${arrow}</a>` : '';
}

// The hacks of a topic, at the end of its guides.
function hackLink(topic) {
  const found = hacksView.forTopic(topic).length;
  return found ? `<li class="hacks-link"><a href="#hacks/${topic}"><span class="guide-label"><span class="guide-title">${found} ${found === 1 ? 'hack' : 'hacks'}</span></span></a></li>` : '';
}

// Every guide, under the house it lives in.
const guideIndex = () => topics.map(({ id, title }) => `<section><h2><a href="#topic/${id}">${smallHouse(id)}<span>${copy(title[language])}</span></a></h2>
  <ul>${guides.filter(guide => guide.topic === id).map(guide => `<li><a href="#guide/${guide.id}">${copy(guide.title[language])}</a></li>`).join('')}</ul></section>`).join('');

// Straight answers above the results. They load with the first search, and never hold up the rest.
let quickly;
const loadQuick = () => import('./tools/quick.js').then(module => { quickly = module; }, () => { /* The results stand without them. */ });
search.addEventListener('focus', () => { if (!quickly) loadQuick(); });

function renderDirectory(route) {
  const searching = route.query !== undefined;
  const all = !searching && !route.topic && !route.saved;
  $('#guide-index').hidden = !all;
  $('#guide-index').innerHTML = all ? guideIndex() : '';
  renderDirectoryHacks(route, searching);
  $('#guide-list').hidden = all;
  $('#empty-state').hidden = true;
  $('#quick-results').replaceChildren();
  if (all) {
    for (const id of ['top-results', 'guide-list', 'letter-results', 'task-results', 'term-results']) $('#' + id).replaceChildren();
    return;
  }
  const found = searching ? lookUp(route.query) : { lists: [], topics: [], tasks: [], terms: [], hacks: [], guides: guides.filter(guide =>
    (!route.topic || guide.topic === route.topic) && (!route.saved || state.saved.has(guide.id))) };
  const filtered = found.guides;
  const others = found.lists.length + found.topics.length + found.tasks.length + found.terms.length + found.hacks.length + (found.tools?.length ?? 0) + (found.letters?.length ?? 0) + (found.term ? 1 : 0) + (route.saved ? hacksView.count : 0);
  $('#letter-results').innerHTML = found.letters?.length ? `<h2>Letters to send</h2>${found.letters.map(letter => letterLink(letter)).join('')}` : '';
  $('#hack-results').innerHTML = found.hacks.length ? `<h2>Hacks</h2>${found.hacks.map(hackRow).join('')}` : '';
  // The Dutch word someone looked up, or the topic they named, then guides, tasks and other words.
  $('#top-results').innerHTML = (found.term ? termRows([found.term]) : '') + found.lists.map(({ hash, title }) =>
    `<a class="topic-row" href="${hash}">${svg('<path d="M4 8.500 12 4.500l8 4v8l-8 4-8-4zM4 8.500l8 4 8-4M12 12.500v8"/>')}<span>${copy(title)}</span>${arrow}</a>`).join('') + found.topics.map(({ id, title }) =>
    `<a class="topic-row" href="#topic/${id}">${smallHouse(id)}<span>${copy(title[language])}</span>${arrow}</a>`).join('') + (found.tools ?? []).map(({ id, title, icon }) =>
    `<a class="topic-row" href="#tools/${id}">${svg(icon)}<span>${title}</span>${arrow}</a>`).join('');
  $('#task-results').innerHTML = found.tasks.length ? `<h2>To arrange</h2>${gapList(found.tasks.map(({ href, label, list }) => ({ href, label, note: list })))}` : '';
  $('#term-results').innerHTML = found.terms.length ? `<h2>Dutch terms</h2>${termRows(found.terms)}` : '';
  const alone = !others && !filtered.length;
  const answers = searching && route.query && quickly ? quickly.quick(route.query, { named: Boolean(found.term), alone }) : [];
  if (answers.length) $('#quick-results').innerHTML = quickly.quickHtml(answers);
  if (searching && route.query && !quickly) loadQuick().then(() => { if (quickly && shownHash === location.hash && readRoute().query === route.query) renderDirectory(route); });
  const meant = searching && route.query && alone && !answers.length ? correction(route.query) : undefined;
  $('#suggestions').innerHTML = meant ? `<p>Did you mean <a href="#search/${encodeURIComponent(meant)}">${escapeHTML(meant)}</a>?</p>` : '';
  $('#guide-list').innerHTML = filtered.map((guide) => {
    const saved = state.saved.has(guide.id);
    const title = guide.title[language];
    return `<li class="guide-row" data-key="${guide.id}"><a class="guide-link" href="#guide/${guide.id}"><span class="guide-entry">${guideLabel(guide)}</span>${!route.topic ? `<span class="guide-topic">${escapeHTML(topicById.get(guide.topic).title[language])}</span>` : ''}</a><button class="icon-button save-button" type="button" data-save="${guide.id}" aria-pressed="${saved}" aria-label="${escapeHTML(t(saved ? 'unsaveGuide' : 'saveGuide', { title }))}">${bookmark}</button></li>`;
  }).join('');
  $('#empty-state').hidden = Boolean(filtered.length || others || answers.length || (searching && !route.query));
  $('#empty-message').textContent = searching ? t('noMatches', { query: route.query }) : t('noSaved');
  $('#directory-tools').hidden = !filtered.length;
  $('#result-count').hidden = false;
  $('#result-count').textContent = t(filtered.length === 1 ? 'oneGuide' : 'guideCount', { count: filtered.length });
  if (route.query) announce(t('resultsAnnouncement', { count: filtered.length + others + answers.length }));
}

// A topic shows its first hacks after its guides. Saved shows the saved hacks.
function renderDirectoryHacks(route, searching) {
  const list = route.saved ? hacksView.saved() : route.topic && !searching ? hacksView.forTopic(route.topic) : [];
  const shown = route.saved ? list : list.slice(0, 3);
  $('#directory-hacks').hidden = !list.length;
  $('#directory-hacks').innerHTML = list.length ? `<h2>Hacks</h2><ul class="hack-grid">${shown.map(hack => hacksView.card(hack)).join('')}</ul>
    ${shown.length < list.length ? `<a class="all-hacks" href="#hacks/${route.topic}">All ${list.length} hacks${arrow}</a>` : ''}` : '';
}

function updateArticleSave(id) {
  const saved = state.saved.has(id);
  $('#article-save').textContent = t(saved ? 'unsave' : 'save');
  $('#article-save').setAttribute('aria-pressed', String(saved));
}

function renderArticle(id) {
  const guide = guideById.get(id);
  $('#guide-status').textContent = !guide.groups ? t('articleNotice') : guide.reviewedOn ? `Checked ${guide.reviewedOn}` : '';
  $('#guide-body').hidden = !guide.groups;
  $('#guide-body').innerHTML = guide.groups ? signpostHtml(guide) : '';
  $('#guide-terms').innerHTML = termRows(guideTerms.get(id));
  const mails = lettersOf(id);
  $('#guide-letters').hidden = !mails;
  $('#guide-letter-list').innerHTML = mails;
  const tips = hacksView.forGuide(id);
  $('#guide-hacks').hidden = !tips;
  $('#guide-hack-list').innerHTML = tips;
  $('#related-list').innerHTML = guideLinks(guides.filter(item => item.topic === guide.topic && item.id !== id));
  updateArticleSave(id);
}

const buying = createBuying({ navigate, saved:state.saved, bookmark, guideTerms, announce, storage, termRows, escapeHTML, home: $('#buy-lead') });
const moving = createMoving({ announce, storage, home: $('#move-lead') });
const hacksView = createHacks({ storage, announce, $, onSave: () => {
  const route = readRoute(shownHash.slice(1));
  renderNavigation(route);
  if (route.saved) reflow($('#directory-hacks'), '.hack', () => renderDirectory(route));
} });
const toolsView = createTools({ root: $('#tools'), announce });
// The guided flows bring their own headings and manage their own focus.
const flows = { buying, moving };

function pageTitle(route) {
  if (route.view === 'buying') return 'Buying a home';
  if (route.view === 'hacks') return 'Hacks';
  if (route.view === 'tools') return route.tool === 'write' && route.part ? letterById.get(route.part).title : route.tool ? toolById.get(route.tool).title : 'Tools';
  if (route.view === 'moving') return 'Moving here';
  if (route.guide) return guideById.get(route.guide).title[language];
  if (route.topic) return topicById.get(route.topic).title[language];
  if (route.term) return route.term.nl;
  if (route.view === 'glossary') return 'Dutch A–Z';
  if (route.view === 'about') return 'About nlhacks';
  if (route.view === 'missing') return 'This page does not exist';
  if (route.query !== undefined) return route.query ? t('searchResults') : 'Search';
  if (route.saved) return t('savedGuides');
  return t(route.view === 'home' ? 'homeTitle' : 'allGuides');
}

// A home-buying guide opens over the page it was opened from. Only a direct
// visit, with no page behind it, falls back to the guide list.
let shownHash;
function renderPage({ focus = false, scroll = false, restore = false } = {}) {
  const { passage } = readRoute();
  if (!passage) {
    buying.closeTopic();
    renderView(location.hash, { focus, scroll, restore });
    return;
  }
  const base = history.state?.base ?? buying.hashFor(passage);
  if (base !== shownHash) renderView(base, { restore });
  buying.openTopic(passage);
  ownPage(guideById.get(passage));
  document.title = `${guideById.get(passage).title[language]} · Buying a home · nlhacks`;
}

// Sharing a guide from here sends people, and search engines, to its own page.
function ownPage(guide, path) {
  $('link[rel=canonical]').href = 'https://nlhacks.loc.cc' + (guide ? pageOf(guide) : path ?? '/');
}

function renderView(hash, { focus = false, scroll = false, restore = false } = {}) {
  shownHash = hash || '#home';
  setMenu(false);
  const route = readRoute(hash.slice(1));
  const searching = route.query !== undefined;
  const home = route.view === 'home';
  $('#main').dataset.pageKind = searching ? 'search' : route.view;
  document.querySelectorAll('[data-view]').forEach(element => { element.hidden = element.dataset.view !== route.view; });
  const title = pageTitle(route);
  if (route.term) $('#page-title').textContent = title;
  else $('#page-title').innerHTML = copy(title);
  $('#page-title').lang = route.term ? 'nl' : language;
  $('#page-title').translate = !route.term;
  $('#meaning').hidden = !route.term;
  $('#meaning').innerHTML = copy(route.term?.[language] ?? '');
  ownPage(guideById.get(route.guide), route.view === 'hacks' ? '/hacks/' : route.view === 'tools' ? `/tools/${route.tool ? route.tool + '/' : ''}` : undefined);
  document.title = home ? t('pageTitle') : `${title} · nlhacks`;
  $('#breadcrumb').hidden = home || searching;
  $('#breadcrumb-topic').innerHTML = route.term ? '<a href="#glossary">Dutch A–Z</a>' : route.tool ? `<a href="#tools${route.tool === 'write' && route.part ? '/write' : ''}">${route.tool === 'write' && route.part ? toolById.get('write').title : 'Tools'}</a>` : route.guide ?
    `<a href="#topic/${guideById.get(route.guide).topic}">${escapeHTML(topicById.get(guideById.get(route.guide).topic).title[language])}</a>` : '';
  $('#leads').hidden = !home;
  $('#next-day').hidden = !home;
  // The house of a topic stands beside the titles of its pages.
  const topic = route.topic ?? guideById.get(route.guide)?.topic;
  $('#title-house').hidden = !topic;
  $('#title-house').innerHTML = topic ? house(topic) : '';
  $('#search-form').hidden = !(home || searching || route.view === 'missing');
  $('#examples').hidden = !(home || (searching && !route.query));
  $('#directory-tools').hidden = true;
  $('#result-count').hidden = true;
  if (search.value !== (route.query ?? '')) search.value = route.query ?? '';
  $('#clear-search').hidden = !search.value;
  renderNavigation(route);
  buying.render(route.view === 'buying' ? route.step : undefined);
  moving.render(route.view === 'moving' ? route.step : undefined);
  if (!home) ['#move-lead', '#buy-lead'].forEach(id => $(id).replaceChildren());
  if (home || (searching && !route.query)) renderHome();
  if (route.view === 'glossary') renderGlossary(route);
  if (route.term) $('#term-guides').innerHTML = route.term.guides.map(guide =>
    `<li><a href="#guide/${guide.id}"><span>${copy(guide.title[language])}</span>${arrow}</a><p>${copy(guide.intro ?? '')}</p></li>`).join('');
  if (route.view === 'directory') renderDirectory(route);
  if (route.view === 'article') renderArticle(route.guide);
  if (route.view === 'hacks') hacksView.render(route.hacks);
  toolsView.render(route.view === 'tools' ? route : undefined);
  if (flows[route.view] && !restore) {
    flows[route.view].focusPage(route.step);
    return;
  }
  if (focus) (searching ? search : $('#page-title')).focus({ preventScroll: true });
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  // A link to one hack shows it in its place among the others.
  if (route.hacks?.hack && (focus || !restore)) hacksView.show(route.hacks.hack);
}

// The title of the current page, wherever that kind of page shows it.
const shownTitle = () => $('[data-view]:not([hidden]) .flow-title') ?? $('#page-title');
// The words of a link that become the title of the page it opens.
function titleIn(link) {
  const title = shownHash && link?.hash && !link.closest('dialog') && pageTitle(readRoute(link.hash.slice(1)));
  const panel = link?.closest('#leads section');
  return title && [panel?.querySelector('h2'), link.querySelector('.guide-title'), ...link.querySelectorAll('span'), link].find(element => element?.textContent.trim() === title);
}

const linksTo = href => [...document.querySelectorAll('a[href]')].filter(link => link.getAttribute('href') === href);

let asked = 0;
function navigate(hash, { replace = false, focus = true, opener = null } = {}) {
  if (location.hash === hash) {
    if (focus) renderPage({ focus: true, scroll: true });
    return;
  }
  const passage = Boolean(readRoute(hash.slice(1)).passage);
  const overlay = Boolean(readRoute().passage);
  // Moving between guides inside the panel keeps one history entry, so closing
  // the panel always returns to the page behind it.
  if (passage && overlay) replace = true;
  if (!replace) {
    const focusHref = opener?.getAttribute('href');
    const focusIndex = opener ? linksTo(focusHref).indexOf(opener) : 0;
    history.replaceState({ ...history.state, scrollY: window.scrollY, focusHref, focusIndex }, '');
  }
  const state = !passage ? null : overlay ? history.state : { base: shownHash };
  // A tool that is still on its way gets a moment to arrive, so the page turns once.
  const mine = ++asked;
  const route = readRoute(hash.slice(1));
  const wait = route.view === 'tools' && toolsView.ready(route);
  if (wait && wait !== true) {
    Promise.race([wait, new Promise(resolve => setTimeout(resolve, 400))]).then(() => { if (mine === asked) go(); });
    return;
  }
  go();
  function go() {
    const typing = location.hash.startsWith('#search') && hash.startsWith('#search');
    const from = titleIn(opener);
    history[replace ? 'replaceState' : 'pushState'](state, '', hash);
    const draw = () => renderPage({ focus, scroll: focus });
    // The panel moves by itself, and results keep up with typing.
    if (passage || overlay || typing) draw();
    else turn(draw, { from, to: shownTitle });
  }
}

function setSearchQuery(query) {
  const replacingSearch = location.hash.startsWith('#search');
  if (!query.trim() && !replacingSearch) return;
  navigate(query.trim() ? `#search/${encodeURIComponent(query)}` : '#search', { replace: replacingSearch, focus: false });
}

// Guides saved in another tab, or on the page of a guide, count here too.
function readSaved() {
  if (storage.get('nlhacks-saved') === null) return;
  const stored = storage.readSet('nlhacks-saved', guideById);
  state.saved.clear();
  for (const id of stored) state.saved.add(id);
}
function sync() {
  moving.sync();
  buying.sync();
  const before = [...state.saved].join();
  readSaved();
  const hacksChanged = hacksView.sync();
  if (before === [...state.saved].join() && !hacksChanged) return;
  const route = readRoute(shownHash.slice(1));
  renderNavigation(route);
  if (route.view === 'directory') renderDirectory(route);
  if (route.guide) updateArticleSave(route.guide);
  if (hacksChanged && (route.view === 'hacks' || route.view === 'home' || route.guide)) renderView(shownHash, { restore: true });
}
addEventListener('storage', sync);
addEventListener('pageshow', (event) => { if (event.persisted) sync(); });

function toggleSaved(id, button) {
  if (!guideById.has(id)) return;
  const wasSaved = state.saved.has(id);
  readSaved();
  if (wasSaved) state.saved.delete(id); else state.saved.add(id);
  storage.set('nlhacks-saved', JSON.stringify([...state.saved]));
  const route = readRoute(shownHash.slice(1));
  const inPanel = Boolean(button?.closest('dialog'));
  const previousIndex = [...document.querySelectorAll('[data-save]')].findIndex((element) => element === button);
  renderNavigation(route);
  if (button) {
    button.setAttribute('aria-pressed', String(!wasSaved));
    button.setAttribute('aria-label', t(wasSaved ? 'saveGuide' : 'unsaveGuide', { title: guideById.get(id).title[language] }));
  }
  if (route.saved) {
    reflow($('#guide-list'), '.guide-row', () => renderDirectory(route));
    const focusTarget = $(`[data-save="${id}"]`) ?? [...document.querySelectorAll('[data-save]')][Math.max(0, previousIndex - 1)] ?? $('#page-title');
    if (!inPanel) focusTarget.focus({ preventScroll: true });
  }
  if (route.guide) updateArticleSave(route.guide);
  announce(t(wasSaved ? 'unsavedAnnouncement' : 'savedAnnouncement'));
}

// Native links retain their URLs, modifier-click behavior and browser history.
document.addEventListener('click', (event) => {
  // The pay page opens with the salary someone searched for.
  const paid = event.target.closest('[data-pay]');
  if (paid) tab.set('nlhacks-pay', paid.dataset.pay);
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) { toggleSaved(saveButton.dataset.save, saveButton); return; }
  const link = event.target.closest('a[href^="#"]');
  if (link?.hash === '#main') {
    event.preventDefault();
    $('#main').focus();
    return;
  }
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault(); navigate(link.getAttribute('href'), { opener: link });
  }
});
search.addEventListener('input', () => setSearchQuery(search.value));
$('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  setSearchQuery(search.value);
  if (!search.value.trim()) { search.focus(); return; }
  const first = $('[data-view=directory] a');
  first?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
});
$('#clear-search').addEventListener('click', () => { setSearchQuery(''); search.value = ''; search.focus(); });
$('#article-save').addEventListener('click', () => toggleSaved(readRoute().guide));
window.addEventListener('popstate', (event) => {
  asked++;
  // An entry without saved state was typed or reached for the first time.
  const restore = Boolean(event.state);
  // Closing or opening the panel is not a new page. Some browsers already animate a swipe back.
  const still = $('#buy-topic').open || readRoute().passage || event.hasUAVisualTransition;
  const from = event.state?.focusHref === shownHash ? shownTitle() : undefined;
  let opener;
  const draw = () => { opener = goBack(event, restore); };
  if (still) draw(); else turn(draw, { from, to: () => titleIn(opener), back: true });
});
function goBack(event, restore) {
  renderPage({ restore, focus: !restore });
  const route = readRoute();
  if (route.passage || (!restore && flows[route.view])) return;
  const openers = linksTo(event.state?.focusHref);
  const opener = [openers[event.state?.focusIndex], ...openers].find(link => link?.checkVisibility());
  (opener ?? $(flows[route.view] ? `[data-view=${route.view}] h2` : '#page-title')).focus({ preventScroll: true });
  window.scrollTo({ top: event.state?.scrollY ?? 0, behavior: 'instant' });
  return opener;
}
// Positions are restored above, together with the page. A reload still uses the browser's own.
history.scrollRestoration = 'manual';
addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
// History traversal fires both popstate and hashchange. A second render would
// remove the link that just regained keyboard focus.
document.addEventListener('keydown', (event) => {
  if ($('dialog[open]') || event.metaKey || event.ctrlKey || event.altKey || event.isComposing || event.target.isContentEditable) return;
  const inInput = event.target.matches('input, textarea, select');
  if (event.key === '/' && !inInput) {
    event.preventDefault();
    if ($('#search-form').hidden) navigate('#search');
    else search.focus();
  }
  if (event.key === 'Escape' && event.target === search) {
    event.preventDefault();
    if (location.hash.startsWith('#search')) navigate('#home', { replace: true });
    else search.blur();
  }
});
$('#year').textContent = new Date().getFullYear();
localize();
// Same task as the render, so nothing paints in between and focus still works.
document.documentElement.className = 'arriving';
setTimeout(() => document.documentElement.classList.remove('arriving'), 1200);
renderPage({ focus: location.hash === '#search' });
