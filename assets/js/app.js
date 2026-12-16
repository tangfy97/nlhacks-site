import { topics, guides, stages } from './content.js';
import { translate } from './i18n.js';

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
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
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
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let announcementTimer;

function announce(message) {
  clearTimeout(announcementTimer);
  $('#announcement').textContent = '';
  announcementTimer = setTimeout(() => { $('#announcement').textContent = message; }, 180);
}

function readRoute() {
  const hash = location.hash.slice(1);
  if (hash.startsWith('guide/') && guideById.has(hash.slice(6))) return { view: 'article', guide: hash.slice(6) };
  if (hash.startsWith('topic/') && topicById.has(hash.slice(6))) return { view: 'directory', topic: hash.slice(6) };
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
  const topic = route.topic ?? (route.guide ? guideById.get(route.guide).topic : null);
  $('#main-nav').innerHTML = topics.map((item) => `<a href="#topic/${item.id}"${topic === item.id ? ' aria-current="page"' : ''}>${escapeHTML(item.nav[language])}</a>`).join('');
  document.querySelectorAll('.utility-nav a').forEach((link) => {
    const active = (route.saved && link.hash === '#saved') || (route.view === 'checklist' && link.hash === '#first-steps');
    if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  $('#saved-count').textContent = `(${state.saved.size})`;
  $('#saved-count').hidden = state.saved.size === 0;
}

function guideLabel(guide) {
  return `<span class="guide-label"><span class="guide-title">${escapeHTML(guide.title[language])}</span><span class="dutch" lang="nl" translate="no"><span>${escapeHTML(guide.dutch)}</span></span></span>`;
}

function renderHome() {
  $('#topic-grid').innerHTML = topics.map((topic) => `<section class="topic-group" aria-labelledby="topic-${topic.id}">
    <h2 id="topic-${topic.id}"><a class="topic-heading-link" href="#topic/${topic.id}"><span>${escapeHTML(topic.title[language])}</span><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></a></h2>
    <ul>${guides.filter((guide) => guide.topic === topic.id).map((guide) => `<li><a href="#guide/${guide.id}">${guideLabel(guide)}</a></li>`).join('')}</ul>
  </section>`).join('');
}

const normalize = value => value.normalize('NFKC').toLowerCase().trim();
const termText = term => normalize(`${term.nl} ${term[language]}`);

const abbreviations = new Set(['ind', 'mvv', 'twv', 'gvva', 'bsn', 'brp', 'gp', 'iban']);
function containsWords(text, query) {
  return normalize(query).split(/\s+/).every(word => abbreviations.has(word)
    ? text.split(/[^a-z0-9]+/).includes(word)
    : text.includes(word));
}

function matchesQuery(guide, query) {
  const haystack = normalize([
    guide.title[language], guide.dutch, guide.keywords,
    topicById.get(guide.topic).title[language], ...(guide.terms ?? []).map(termText),
  ].join(' '));
  return containsWords(haystack, query);
}

function matchingTerms(guide, query) {
  if (!query) return '';
  return (guide.terms ?? []).filter(term => containsWords(termText(term), query))
    .map(term => `<span class="term-match"><i lang="nl" translate="no">${escapeHTML(term.nl)}</i> · ${escapeHTML(term[language])}</span>`).join('');
}

function renderDirectory(route) {
  const filtered = guides.filter((guide) => (!route.topic || guide.topic === route.topic) && (!route.saved || state.saved.has(guide.id)) && (!route.query || matchesQuery(guide, route.query)));
  $('#guide-list').innerHTML = filtered.map((guide) => {
    const saved = state.saved.has(guide.id);
    const title = guide.title[language];
    return `<li class="guide-row"><a class="guide-link" href="#guide/${guide.id}"><span class="guide-entry">${guideLabel(guide)}${matchingTerms(guide, route.query)}</span>${!route.topic ? `<span class="guide-topic">${escapeHTML(topicById.get(guide.topic).title[language])}</span>` : ''}</a><button class="icon-button save-button" type="button" data-save="${guide.id}" aria-pressed="${saved}" aria-label="${escapeHTML(t(saved ? 'unsaveGuide' : 'saveGuide', { title }))}">${bookmark}</button></li>`;
  }).join('');
  $('#empty-state').hidden = filtered.length !== 0;
  $('#empty-message').textContent = route.query ? t('noMatches', { query: route.query }) : t('noSaved');
  $('#directory-tools').hidden = !filtered.length;
  $('#result-count').hidden = false;
  const countKey = route.query ? 'resultCount' : 'guideCount';
  $('#result-count').textContent = t(filtered.length === 1 ? (route.query ? 'oneResult' : 'oneGuide') : countKey, { count: filtered.length });
  if (route.query) announce(t('resultsAnnouncement', { count: filtered.length }));
}

function renderChecklist() {
  const openStages = new Set([...document.querySelectorAll('.stage[open]')].map((element) => element.dataset.stage));
  const initialized = $('#checklist').childElementCount > 0;
  $('#checklist').innerHTML = stages.map((stage, index) => {
    const done = stage.tasks.filter((task) => state.completed.has(task.id)).length;
    return `<details class="stage" data-stage="${stage.id}"${!initialized || openStages.has(stage.id) ? ' open' : ''}><summary><span class="stage-number" aria-hidden="true">${index + 1}</span><span class="stage-title">${escapeHTML(stage.title[language])}</span><span class="stage-completed" aria-label="${escapeHTML(t('stageCount', { done, total: stage.tasks.length }))}">${done} / ${stage.tasks.length}</span>${chevron}</summary><ul class="stage-tasks">${stage.tasks.map((task) => `<li class="task-row"><label><input type="checkbox" data-task="${task.id}"${state.completed.has(task.id) ? ' checked' : ''}>${guideLabel(guideById.get(task.guide))}</label><a class="task-guide icon-button" href="#guide/${task.guide}" aria-label="${escapeHTML(t('viewGuide', { title: guideById.get(task.guide).title[language] }))}">${arrow}</a></li>`).join('')}</ul></details>`;
  }).join('');
  updateProgress();
}

function updateProgress() {
  $('#checklist-progress').value = state.completed.size;
  $('#progress-label').textContent = `${state.completed.size} / ${taskIds.size}`;
  stages.forEach((stage) => {
    const label = $(`[data-stage="${stage.id}"] .stage-completed`);
    if (!label) return;
    const done = stage.tasks.filter((task) => state.completed.has(task.id)).length;
    label.textContent = `${done} / ${stage.tasks.length}`;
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
  const terms = [{ nl: guide.dutch, ...guide.title }, ...(guide.terms ?? [])];
  $('#guide-terms').innerHTML = terms.map(term => `<div><dt lang="nl" translate="no">${escapeHTML(term.nl)}</dt><dd>${escapeHTML(term[language])}</dd></div>`).join('');
  $('#related-list').innerHTML = guides.filter((item) => item.topic === guide.topic && item.id !== id).map((item) => `<li><a href="#guide/${item.id}">${escapeHTML(item.title[language])}</a></li>`).join('');
  updateArticleSave(id);
}

function pageTitle(route) {
  if (route.guide) return guideById.get(route.guide).title[language];
  if (route.topic) return topicById.get(route.topic).title[language];
  if (route.query) return t('searchResults');
  if (route.saved) return t('savedGuides');
  if (route.view === 'checklist') return t('firstSteps');
  return t(route.view === 'home' ? 'homeTitle' : 'allGuides');
}

function renderPage({ focus = false, scroll = false } = {}) {
  setMenu(false);
  const route = readRoute();
  $('#main').dataset.pageKind = route.query ? 'search' : route.view;
  document.querySelectorAll('[data-view]').forEach((element) => { element.hidden = element.dataset.view !== route.view; });
  const title = pageTitle(route);
  $('#page-title').textContent = route.query ? t('homeTitle') : title;
  document.title = route.view === 'home' ? t('pageTitle') : `${title} · nlhacks`;
  $('#breadcrumb').hidden = route.view === 'home' || Boolean(route.query);
  $('#breadcrumb-topic').innerHTML = route.guide ? `<a href="#topic/${guideById.get(route.guide).topic}">${escapeHTML(topicById.get(guideById.get(route.guide).topic).title[language])}</a>` : '';
  $('#directory-tools').hidden = route.view === 'article';
  $('#all-guides').hidden = route.view === 'directory';
  $('#result-count').hidden = true;
  if (search.value !== (route.query ?? '')) search.value = route.query ?? '';
  $('#clear-search').hidden = !search.value;
  renderNavigation(route);
  if (route.view === 'home') renderHome();
  if (route.view === 'directory') renderDirectory(route);
  if (route.view === 'checklist') renderChecklist();
  if (route.view === 'article') renderArticle(route.guide);
  if (focus) $('#page-title').focus({ preventScroll: true });
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
}

function navigate(hash, { replace = false, focus = true, opener = null } = {}) {
  if (location.hash === hash) {
    if (focus) renderPage({ focus: true, scroll: true });
    return;
  }
  if (!replace) history.replaceState({ ...history.state, scrollY: window.scrollY, focusHref: opener?.getAttribute('href') }, '');
  history[replace ? 'replaceState' : 'pushState'](null, '', hash);
  renderPage({ focus, scroll: focus });
}

function setSearchQuery(query) {
  const replacingSearch = location.hash.startsWith('#search/');
  navigate(query.trim() ? `#search/${encodeURIComponent(query)}` : '#home', { replace: replacingSearch, focus: false });
}

function toggleSaved(id, button) {
  if (!guideById.has(id)) return;
  const wasSaved = state.saved.has(id);
  if (wasSaved) state.saved.delete(id); else state.saved.add(id);
  storage.set('nlhacks-saved', JSON.stringify([...state.saved]));
  const route = readRoute();
  const previousIndex = [...document.querySelectorAll('[data-save]')].findIndex((element) => element === button);
  renderNavigation(route);
  if (route.view === 'directory') {
    renderDirectory(route);
    const focusTarget = $(`[data-save="${id}"]`) ?? [...document.querySelectorAll('[data-save]')][Math.max(0, previousIndex - 1)] ?? $('#page-title');
    focusTarget.focus({ preventScroll: true });
  }
  if (route.guide) updateArticleSave(route.guide);
  announce(t(wasSaved ? 'unsavedAnnouncement' : 'savedAnnouncement'));
}

// Native links retain their URLs, modifier-click behavior and browser history.
document.addEventListener('click', (event) => {
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) { toggleSaved(saveButton.dataset.save, saveButton); return; }
  const articleSection = event.target.closest('[data-article-section]');
  if (articleSection && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    const section = $(`#${articleSection.dataset.articleSection}`);
    section.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
    section.focus({ preventScroll: true });
    return;
  }
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0 && link.hash !== '#main') {
    event.preventDefault(); navigate(link.getAttribute('href'), { opener: link });
  }
});
search.addEventListener('input', () => setSearchQuery(search.value));
$('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  setSearchQuery(search.value);
  $('#page-title').focus({ preventScroll: true });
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
  renderPage();
  const opener = [...document.querySelectorAll('a[href]')].find((link) => link.getAttribute('href') === event.state?.focusHref && link.getClientRects().length);
  (opener ?? $('#page-title')).focus({ preventScroll: true });
  window.scrollTo({ top: event.state?.scrollY ?? 0, behavior: 'instant' });
});
window.addEventListener('hashchange', () => renderPage());
document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing || event.target.isContentEditable) return;
  const inInput = event.target.matches('input, textarea, select');
  if (event.key === '/' && !inInput) { event.preventDefault(); search.focus(); }
  if (event.key === 'Escape' && event.target === search) { setSearchQuery(''); search.value = ''; search.focus(); }
});
$('#year').textContent = new Date().getFullYear();
localize();
renderPage();
