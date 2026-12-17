import { createBuying, buyingRoute } from './buying.js';
import { terms, termById, guideTerms, initial, letters, findTerms, matchesGuide, suggestions } from './glossary.js';
import { topics, guides, stages } from './content.js';
import { translate } from './i18n.js';
import { escapeHTML } from './html.js';
import { markDutch } from './dutch.js';

const $ = (selector) => document.querySelector(selector);
const guideById = new Map(guides.map((guide) => [guide.id, guide]));
const topicById = new Map(topics.map((topic) => [topic.id, topic]));
const taskIds = new Set(stages.flatMap((stage) => stage.tasks.map((task) => task.id)));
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
const state = {
  saved: storage.readSet('nlhacks-saved', guideById),
  completed: storage.readSet('nlhacks-checklist', taskIds),
};
const t = (key, values) => translate(language, key, values);
// Visible English copy, with any Dutch words marked. Attributes use escapeHTML.
const copy = value => markDutch(escapeHTML(value));
const arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const bookmark = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1V21l-6-4-6 4Z"/></svg>';
const chevron = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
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
matchMedia('(max-width: 650px)').addEventListener('change', () => setMenu(false));
let announcementTimer;

function announce(message) {
  clearTimeout(announcementTimer);
  $('#announcement').textContent = '';
  announcementTimer = setTimeout(() => { $('#announcement').textContent = message; }, 180);
}

function readRoute(hash = location.hash.slice(1)) {
  const section = buyingRoute(hash);
  if (section) return { view: 'buying', section };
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
  if (hash.startsWith('first-steps/') && stages.some(stage => stage.id === hash.slice(12))) return { view: 'checklist', stage: hash.slice(12) };
  if (hash.startsWith('search/')) {
    try { return { view: 'directory', query: decodeURIComponent(hash.slice(7)) }; } catch { return { view: 'directory', query: hash.slice(7) }; }
  }
  if (hash === 'saved') return { view: 'directory', saved: true };
  if (hash === 'guides') return { view: 'directory' };
  if (hash === 'first-steps') return { view: 'checklist' };
  return { view: 'home' };
}

function localize() {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-i18n]').forEach((element) => { element.textContent = t(element.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-aria]').forEach((element) => { element.setAttribute('aria-label', t(element.dataset.i18nAria)); });
}

function renderNavigation(route) {
  const personal = route.saved || route.view === 'checklist';
  const active = personal ? '#first-steps' : route.term || route.view === 'glossary' ? '#glossary' :
    route.guide || route.view === 'buying' || (route.view === 'directory' && route.query === undefined) ? '#guides' : '';
  $('#personal').hidden = !personal;
  $('#print').hidden = route.view !== 'checklist';
  document.querySelectorAll('#main-nav a, #personal a').forEach(link => {
    const current = link.closest('#personal') ? (route.saved ? '#saved' : '#first-steps') : active;
    if (link.hash === current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  $('#saved-count').textContent = `(${state.saved.size})`;
  $('#saved-count').hidden = state.saved.size === 0;
}

function guideLabel(guide) {
  return `<span class="guide-label"><span class="guide-title">${copy(guide.title[language])}</span><span class="dutch" lang="nl" translate="no"><span>${escapeHTML(guide.dutch)}</span></span></span>`;
}

function termRows(items) {
  return items.map(term => `<a class="term-row" href="#term/${term.id}"><span lang="nl" translate="no">${escapeHTML(term.nl)}</span><span>${copy(term[language])}</span>${arrow}</a>`).join('');
}

function guideLinks(items) {
  return items.map(guide => `<li><a href="#guide/${guide.id}">${copy(guide.title[language])}${arrow}</a></li>`).join('');
}

function renderGlossary(route) {
  $('#letters').innerHTML = ['', ...letters].map(letter => {
    const href = letter ? '#glossary/' + letter : '#glossary';
    return `<a href="${href}"${letter === (route.letter ?? '') ? ' aria-current="page"' : ''}>${letter || 'All'}</a>`;
  }).join('');
  $('#dictionary').innerHTML = (route.letter ? [route.letter] : letters).map(letter =>
    `<section class="letter-group"><h2>${letter}</h2><div>${termRows(terms.filter(term => initial(term) === letter))}</div></section>`).join('');
}

function renderHome() {
  const plan = buying.summary();
  $('#buy-lead').innerHTML = `<h2>${plan ? (plan.missing ? `${plan.missing} ${plan.missing === 1 ? 'thing' : 'things'} to sort out ${plan.goal}` : `Nothing missing ${plan.goal}`) : 'Buying a home? See what you’re missing'}</h2>
    <a class="button" href="#topic/mortgage">${plan ? 'Continue' : 'Start the check'}</a>`;
  $('#move-count').textContent = state.completed.size ? `${state.completed.size} of ${taskIds.size} done` : 'View checklist';
  $('#stage-links').innerHTML = stages.map((stage,index) => {
    const done = stage.tasks.filter(task => state.completed.has(task.id)).length;
    return `<a href="#first-steps/${stage.id}"><span class="stage-index">${done === stage.tasks.length ? '✓' : '0' + (index + 1)}</span>${stage.title[language]}${arrow}</a>`;
  }).join('');
  $('#examples').innerHTML = ['gemeente','zorgtoeslag','belastingdienst'].map(id =>
    `<a lang="nl" translate="no" href="#term/${id}">${escapeHTML(termById.get(id).nl)}</a>`).join('');

  $('#topic-grid').innerHTML = topics.map((topic) => `<section class="topic-group" aria-labelledby="topic-${topic.id}">
    <h2 id="topic-${topic.id}"><a class="topic-heading-link" href="#topic/${topic.id}"><span>${copy(topic.title[language])}</span><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></a></h2>
    <ul>${guides.filter((guide) => guide.topic === topic.id && (!guide.ref || ['buying', 'mortgage', 'buying-costs'].includes(guide.id))).map((guide) => `<li><a href="${guide.id === 'buying' ? '#topic/mortgage' : '#guide/' + guide.id}">${guideLabel(guide)}</a></li>`).join('')}</ul>
  </section>`).join('');
}

function renderDirectory(route) {
  const searching = route.query !== undefined;
  const results = route.query ? findTerms(route.query) : [];
  const filtered = guides.filter(guide => (!route.topic || guide.topic === route.topic) &&
    (!route.saved || state.saved.has(guide.id)) &&
    (!searching || (route.query && matchesGuide(guide, topicById.get(guide.topic), route.query))));
  const alternatives = searching && !results.length && !filtered.length ? suggestions(route.query) : [];
  $('#term-results').hidden = !results.length;
  $('#term-results').innerHTML = results.length ? `<h2>Dutch terms</h2>${termRows(results)}` : '';
  $('#suggestions').innerHTML = alternatives.length ? `<h2>Similar terms</h2>${termRows(alternatives)}` : '';
  $('#guide-list').innerHTML = filtered.map((guide) => {
    const saved = state.saved.has(guide.id);
    const title = guide.title[language];
    return `<li class="guide-row"><a class="guide-link" href="#guide/${guide.id}"><span class="guide-entry">${guideLabel(guide)}</span>${!route.topic ? `<span class="guide-topic">${escapeHTML(topicById.get(guide.topic).title[language])}</span>` : ''}</a><button class="icon-button save-button" type="button" data-save="${guide.id}" aria-pressed="${saved}" aria-label="${escapeHTML(t(saved ? 'unsaveGuide' : 'saveGuide', { title }))}">${bookmark}</button></li>`;
  }).join('');
  $('#empty-state').hidden = Boolean(filtered.length || results.length || (searching && !route.query));
  $('#empty-message').textContent = searching ? t('noMatches', { query: route.query }) : t('noSaved');
  $('#directory-tools').hidden = !filtered.length;
  $('#result-count').hidden = false;
  $('#result-count').textContent = t(filtered.length === 1 ? 'oneGuide' : 'guideCount', { count: filtered.length });
  if (route.query) announce(t('resultsAnnouncement', { count: filtered.length + results.length }));
}

function renderChecklist(route) {
  $('#checklist').innerHTML = stages.map((stage, index) => {
    const done = stage.tasks.filter((task) => state.completed.has(task.id)).length;
    return `<details class="stage" data-stage="${stage.id}"${(!route.stage || route.stage === stage.id) ? ' open' : ''}><summary><span class="stage-number" aria-hidden="true">${index + 1}</span><span class="stage-title">${copy(stage.title[language])}</span><span class="stage-completed" aria-label="${escapeHTML(t('stageCount', { done, total: stage.tasks.length }))}">${done} / ${stage.tasks.length}</span>${chevron}</summary><ul class="stage-tasks">${stage.tasks.map((task) => `<li class="task-row"><label><input type="checkbox" data-task="${task.id}"${state.completed.has(task.id) ? ' checked' : ''}>${guideLabel(guideById.get(task.guide))}</label><a class="task-guide icon-button" href="#guide/${task.guide}" aria-label="${escapeHTML(t('viewGuide', { title: guideById.get(task.guide).title[language] }))}">Guide${arrow}</a></li>`).join('')}</ul></details>`;
  }).join('');
  updateProgress();
}

function updateProgress() {
  $('#checklist-progress').max = taskIds.size;
  $('#checklist-progress').value = state.completed.size;
  $('#progress-label').textContent = `${state.completed.size} of ${taskIds.size} done`;
  stages.forEach((stage) => {
    const label = $(`[data-stage="${stage.id}"] .stage-completed`);
    if (!label) return;
    const done = stage.tasks.filter((task) => state.completed.has(task.id)).length;
    label.textContent = done === stage.tasks.length ? 'Done' : `${stage.tasks.length - done} left`;
    label.setAttribute('aria-label', t('stageCount', { done, total: stage.tasks.length }));
  });
}

function updateArticleSave(id) {
  const saved = state.saved.has(id);
  $('#article-save').textContent = t(saved ? 'unsave' : 'save');
  $('#article-save').setAttribute('aria-pressed', String(saved));
}

function renderArticle(id) {
  const guide = guideById.get(id);
  const sections = guide.sections ?? [];
  const sources = (guide.sources ?? []).filter(source => /^https:\/\//.test(source.url));
  const published = sections.length && sources.length && guide.reviewedOn;
  $('#guide-status').textContent = published ? `Reviewed ${guide.reviewedOn}` : t('articleNotice');
  $('#guide-body').hidden = !published && !sources.length;
  $('#guide-body').innerHTML = (published ? sections.map(section =>
    `<section><h2>${copy(section.title)}</h2><p>${copy(section.body)}</p></section>`).join('') : '') +
    (sources.length ? '<h2>Sources</h2>' + sources.map(source =>
      `<a href="${escapeHTML(source.url)}">${copy(source.name)} ↗</a>`).join('') : '');
  $('#guide-terms').innerHTML = termRows(guideTerms.get(id));
  $('#related-list').innerHTML = guideLinks(guides.filter(item => item.topic === guide.topic && item.id !== id));
  updateArticleSave(id);
}

const buying = createBuying({ navigate, saved:state.saved, bookmark, guideTerms, announce, storage, termRows, escapeHTML });

function pageTitle(route) {
  if (route.view === 'buying') return 'Buying a home';
  if (route.guide) return guideById.get(route.guide).title[language];
  if (route.topic) return topicById.get(route.topic).title[language];
  if (route.term) return route.term.nl;
  if (route.view === 'glossary') return 'Dutch A–Z';
  if (route.query !== undefined) return route.query ? t('searchResults') : 'Search';
  if (route.saved || route.view === 'checklist') return 'My move';
  return t(route.view === 'home' ? 'homeTitle' : 'allGuides');
}

// A home-buying guide opens over the page it was opened from. Only a direct
// visit, with no page behind it, falls back to the step it belongs to.
let shownHash;
function renderPage({ focus = false, scroll = false, restore = false } = {}) {
  const { passage } = readRoute();
  if (!passage) {
    buying.closeTopic();
    renderView(location.hash, { focus, scroll, restore });
    return;
  }
  const base = history.state?.base ?? buying.stepHashFor(passage);
  if (base !== shownHash) renderView(base, { restore });
  buying.openTopic(passage);
  document.title = `${guideById.get(passage).title[language]} · Buying a home · nlhacks`;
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
  document.title = home ? t('pageTitle') : `${route.saved ? t('savedGuides') : title} · nlhacks`;
  $('#breadcrumb').hidden = home || searching;
  $('#breadcrumb-topic').innerHTML = route.term ? '<a href="#glossary">Dutch A–Z</a>' : route.guide ?
    `<a href="#topic/${guideById.get(route.guide).topic}">${escapeHTML(topicById.get(guideById.get(route.guide).topic).title[language])}</a>` : '';
  $('#move').hidden = !home;
  $('#buy-lead').hidden = !home;
  $('#search-form').hidden = !(home || searching);
  $('#examples').hidden = !(home || (searching && !route.query));
  $('#term-results').hidden = true;
  $('#directory-tools').hidden = !(home || route.view === 'checklist');
  $('#all-guides').hidden = !home;
  $('#result-count').hidden = true;
  if (search.value !== (route.query ?? '')) search.value = route.query ?? '';
  $('#clear-search').hidden = !search.value;
  renderNavigation(route);
  buying.render(route.section, { restore });
  if (home || (searching && !route.query)) renderHome();
  if (route.view === 'glossary') renderGlossary(route);
  if (route.term) $('#term-guides').innerHTML = guideLinks(route.term.guides);
  if (route.view === 'directory') renderDirectory(route);
  if (route.view === 'checklist') renderChecklist(route);
  if (route.view === 'article') renderArticle(route.guide);
  if (route.view === 'buying' && !restore) {
    if (focus || scroll || route.section !== 'topic/mortgage') buying.focusPage();
    return;
  }
  if (focus) (searching ? search : $('#page-title')).focus({ preventScroll: true });
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
}

const linksTo = href => [...document.querySelectorAll('a[href]')].filter(link => link.getAttribute('href') === href);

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
  history[replace ? 'replaceState' : 'pushState'](state, '', hash);
  renderPage({ focus, scroll: focus });
}

function setSearchQuery(query) {
  const replacingSearch = location.hash.startsWith('#search');
  if (!query.trim() && !replacingSearch) return;
  navigate(query.trim() ? `#search/${encodeURIComponent(query)}` : '#search', { replace: replacingSearch, focus: false });
}

function toggleSaved(id, button) {
  if (!guideById.has(id)) return;
  const wasSaved = state.saved.has(id);
  if (wasSaved) state.saved.delete(id); else state.saved.add(id);
  storage.set('nlhacks-saved', JSON.stringify([...state.saved]));
  const route = readRoute(shownHash.slice(1));
  const inPanel = Boolean(button?.closest('dialog'));
  const previousIndex = [...document.querySelectorAll('[data-save]')].findIndex((element) => element === button);
  renderNavigation(route);
  if (route.view === 'directory') {
    renderDirectory(route);
    const focusTarget = $(`[data-save="${id}"]`) ?? [...document.querySelectorAll('[data-save]')][Math.max(0, previousIndex - 1)] ?? $('#page-title');
    if (!inPanel) focusTarget.focus({ preventScroll: true });
  }
  if (inPanel) button.setAttribute('aria-pressed', String(!wasSaved));
  if (route.guide) updateArticleSave(route.guide);
  announce(t(wasSaved ? 'unsavedAnnouncement' : 'savedAnnouncement'));
}

// Native links retain their URLs, modifier-click behavior and browser history.
document.addEventListener('click', (event) => {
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
  const first = $('#term-results a') ?? $('#guide-list a') ?? $('#empty-state a');
  first?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
});
$('#clear-search').addEventListener('click', () => { setSearchQuery(''); search.value = ''; search.focus(); });
$('#article-save').addEventListener('click', () => toggleSaved(readRoute().guide));
$('#checklist').addEventListener('change', (event) => {
  const id = event.target.dataset.task;
  if (!taskIds.has(id)) return;
  if (event.target.checked) state.completed.add(id); else state.completed.delete(id);
  storage.set('nlhacks-checklist', JSON.stringify([...state.completed]));
  updateProgress();
  announce(t('stageCount', { done: state.completed.size, total: taskIds.size }));
});
window.addEventListener('popstate', (event) => {
  // An entry without saved state was typed or reached for the first time.
  const restore = Boolean(event.state);
  renderPage({ restore, focus: !restore });
  const route = readRoute();
  if (route.passage || (!restore && route.view === 'buying')) return;
  const openers = linksTo(event.state?.focusHref);
  const opener = [openers[event.state?.focusIndex], ...openers].find(link => link?.checkVisibility());
  (opener ?? $(route.view === 'buying' ? '#buying-hub h2' : '#page-title')).focus({ preventScroll: true });
  window.scrollTo({ top: event.state?.scrollY ?? 0, behavior: 'instant' });
});
// History traversal fires both popstate and hashchange. A second render would
// remove the link that just regained keyboard focus.
let collapsedForPrint = [];
$('#print').addEventListener('click', () => window.print());
window.addEventListener('beforeprint', () => {
  collapsedForPrint = [...document.querySelectorAll('.stage:not([open])')];
  collapsedForPrint.forEach(stage => { stage.open = true; });
});
window.addEventListener('afterprint', () => {
  collapsedForPrint.forEach(stage => { stage.open = false; });
  collapsedForPrint = [];
});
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
renderPage({ focus: location.hash === '#search' });
