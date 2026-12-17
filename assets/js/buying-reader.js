import { chapters, article, questions, screens } from './buyer-model.js';
import { keyTasks, stageOf } from './buying-steps.js';
import { passages, checkpoints } from './buying-flow.js';
import { paymentForm } from './payments.js';
import { markDutch } from './dutch.js';
import { escapeHTML } from './html.js';

export const planHash = '#topic/mortgage';
export const libraryHash = '#buying/guides';
export const checkHash = index => '#buying/check/' + (index + 1);
export const stepHash = (index, task) => '#buying/step/' + (index + 1) + (task ? '/' + task.slice(4) : '');
export const stepFor = id => chapters.findIndex(c => c.guides.some(g => g.id === id));

// Visible copy. Attributes use plain esc().
const text = value => markDutch(escapeHTML(value));
const svg = path => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
const chevron = svg('<path d="m9 5 7 7-7 7"/>');
const back = svg('<path d="m15 5-7 7 7 7"/>');
const person = x => `<circle cx="${x}" cy="8" r="3"/><path d="M${x - 5} 20v-2a5 5 0 0 1 10 0v2"/>`;
const icons = {
  buyers: [svg(person(12)), svg(person(7) + person(17))],
  property: [
    svg('<path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-6h4v6"/>'),
    svg('<path d="M5 20V4h14v16M3 20h18M9 8h1.5M13.5 8H15M9 12h1.5M13.5 12H15M10.5 20v-4h3v4"/>'),
    svg('<path d="M6 21V3M3 21h6M3 7h18M6 3l10 4M17 7v5M14.5 12h5v4h-5z"/>'),
  ],
};
const isDone = (step, done) => step.actions.every(item => done.has(item.id));

// The same numbered rail leads through the check and then through the purchase.
function rail(items, label) {
  return `<ol class="rail" aria-label="${label}">${items.map(({href, name, current, complete, note}, i) =>
    `<li class="${complete ? 'is-complete' : ''}"><a href="${href}" ${current ? 'aria-current="step"' : ''}>
      <span class="rail-mark" aria-hidden="true">${complete ? '✓' : i + 1}</span><span>${name}</span>
      ${complete ? '<span class="sr-only">Done</span>' : note ? `<span class="rail-note">${note}</span>` : ''}</a></li>`).join('')}</ol>`;
}
function topbar(text, value, max) {
  return `<div class="flow-top">${text}<progress value="${value}" max="${max}" aria-label="Progress"></progress></div>`;
}

export function renderCheck(index, {answers, done, steps, undo, esc}) {
  const screen = screens[index];
  const last = index === screens.length - 1;
  const items = [...screens.map(({label}, i) => ({href:checkHash(i), name:label, current:i === index, complete:i < index})),
    {href:planHash, name:'What’s missing'}];
  const fields = screen.questions.map(id => questions.find(question => question.id === id)).map(({id, title, options, applies}) =>
    `<fieldset data-question="${id}" ${applies && !applies(answers) ? 'hidden' : ''}><legend>${text(title)}</legend>
      <div class="choices ${id === 'stage' ? 'is-list' : options.length === 3 ? 'is-three' : ''}">${options.map((label, i) => `<label class="choice"><input type="radio" name="${id}" value="${i}" ${answers[id] === i ? 'checked' : ''}>
        ${icons[id]?.[i] ?? ''}<span>${text(label)}</span></label>`).join('')}</div></fieldset>`).join('');
  const tasks = last ? `<fieldset><legend>What have you already done?</legend>
      <div class="choices is-list">${keyTasks(answers, steps).map(task => `<label class="choice"><input type="checkbox" value="${task.id}" ${done.has(task.id) ? 'checked' : ''}>
        <span>${text(task.label)}</span></label>`).join('')}</div></fieldset>` : '';
  return `<div class="flow">
    <div class="flow-side"><p class="flow-title">Buying a home</p>${rail(items, 'Self-check')}</div>
    <div class="flow-main">
      ${topbar(`<span>Buying a home · ${index + 1} of ${screens.length}</span>`, index + 1, screens.length)}
      ${undo ? '<p class="flow-notice" role="status">Answers cleared. <button class="text-button" type="button" data-undo>Undo</button></p>' : ''}
      <h2 tabindex="-1" class="flow-heading ${last || screen.questions.length === 1 ? 'sr-only' : ''}">${esc(screen.label)}</h2>
      <form class="flow-form">${fields}${tasks}</form>
      <div class="flow-actions">
        <a class="button" href="${last ? planHash : checkHash(index + 1)}" ${last ? 'data-finish' : ''}>${last ? 'See what’s missing' : 'Next'}</a>
        ${index ? `<a href="${checkHash(index - 1)}">Back</a>` : `<a href="${libraryHash}">Browse all guides</a>`}
      </div>
    </div></div>`;
}

function stepRail(steps, done, current, here) {
  return rail(steps.map((step, i) => ({
    href:stepHash(i), name:step.label, current:i === current, complete:isDone(step, done),
    note:i === here ? 'You are here' : '',
  })), 'Buying steps');
}
function stepSide(steps, {answers, done, checked}, current, page) {
  return `<div class="flow-side"><p class="flow-title">Buying a home</p>
    <a class="rail-plan" href="${planHash}" ${page === 'plan' ? 'aria-current="page"' : ''}>${checked ? `What’s missing<span class="rail-count">${gaps(answers, done, steps).missing.length || '✓'}</span>` : 'Check what’s missing'}</a>
    ${stepRail(steps, done, current, checked ? stageOf(answers).step : -1)}
    <a class="rail-plan" href="${libraryHash}" ${page === 'library' ? 'aria-current="page"' : ''}>All guides</a></div>`;
}

export function gaps(answers, done, steps) {
  const tasks = keyTasks(answers, steps);
  return {tasks, missing:tasks.filter(task => !done.has(task.id)), goal:stageOf(answers).goal};
}

export function renderPlan(steps, state) {
  const {answers, done, esc} = state;
  const {tasks, missing, goal} = gaps(answers, done, steps);
  const here = stageOf(answers).step;
  const ready = tasks.length - missing.length;
  return `<div class="flow">
    ${stepSide(steps, state, -1, 'plan')}
    <div class="flow-main">
      <h2 tabindex="-1" class="plan-result">${missing.length ?
        `<strong>${missing.length}</strong><span>${missing.length === 1 ? 'thing' : 'things'} to sort out ${goal}</span>` :
        `<strong>✓</strong><span>Nothing missing ${goal}</span>`}</h2>
      <a class="button" href="${missing.length ? stepHash(missing[0].step, missing[0].id) : stepHash(here)}">${missing.length ? 'Start with the first' : `Go to ${esc(steps[here].label)}`}</a>
      ${missing.length ? `<ol class="gap-list">${missing.map(task => `<li><a href="${stepHash(task.step, task.id)}">
        <span>${text(task.label)}</span><span class="gap-step">${esc(steps[task.step].label)}</span>${chevron}</a></li>`).join('')}</ol>` : ''}
      ${ready ? `<details class="plan-done"><summary>${ready} already done</summary><ul>${tasks.filter(task => done.has(task.id)).map(task =>
        `<li><a href="${stepHash(task.step, task.id)}">${text(task.label)}</a></li>`).join('')}</ul></details>` : ''}
      <div class="plan-steps"><h3>All steps</h3>${stepRail(steps, done, -1, here)}</div>
      <div class="plan-links"><a href="${checkHash(0)}">Change answers</a><button class="text-button" type="button" data-clear>Clear answers</button><a class="plan-library" href="${libraryHash}">All guides</a></div>
      <p class="flow-storage">Answers and progress stay in this browser.</p>
    </div></div>`;
}

export function renderStep(steps, index, state) {
  const {answers, done, openTask, esc} = state;
  const {title, actions, trap} = steps[index];
  const next = steps[index + 1];
  return `<div class="flow">
    ${stepSide(steps, state, index)}
    <div class="flow-main">
      ${topbar(`<a href="${planHash}">${back}${state.checked ? 'What’s missing' : 'Check what’s missing'}</a><span>Step ${index + 1} of ${steps.length}</span>`, index + 1, steps.length)}
      <h2 tabindex="-1" class="flow-heading">${text(title)}</h2>
      <div class="tasks">${actions.map(item => `<div class="task">
        <label><input type="checkbox" value="${item.id}" ${done.has(item.id) ? 'checked' : ''} aria-label="${esc(item.label)}"></label>
        <details name="step-tasks" data-task="${item.id}" ${item.id === openTask ? 'open' : ''}>
          <summary>${text(item.label)}</summary>
          <div class="task-body"><p>${text(item.how)}</p>
            <p class="task-prepare"><strong>Prepare</strong> ${text(item.documents)}</p>
            <ul>${item.links.map(({provider, label, url}) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text(label)} <small>${text(provider)} ↗</small></a></li>`).join('')}
              <li><a href="#guide/${article(item.guide).id}">${text(article(item.guide).title.en)} <small>Guide</small></a></li></ul></div>
        </details></div>`).join('')}</div>
      <p class="watch-out"><strong>Watch out</strong> ${text(trap)}</p>
      ${index === 1 && answers.funding !== 1 ? `<details class="calculator"><summary>Compare monthly payments</summary>${paymentForm}</details>` : ''}
      <div class="flow-actions">
        <a class="button" href="${next ? stepHash(index + 1) : planHash}">${next ? `Next: ${esc(next.label)}` : 'Back to what’s missing'}</a>
        <a href="${libraryHash}/${index + 1}">${esc(chapters[index].label)} guides</a>
      </div>
    </div></div>`;
}

export function renderLibrary(steps, state) {
  return `<div class="flow">
    ${stepSide(steps, state, -1, 'library')}
    <div class="flow-main">
      ${topbar(`<a href="${planHash}">${back}${state.checked ? 'What’s missing' : 'Check what’s missing'}</a>`, 0, 1)}
      <h2 tabindex="-1" class="flow-heading">All guides</h2>
      <div class="library">${chapters.map(({label, guides}, i) => `<section data-chapter="${i}"><h3 tabindex="-1">${state.esc(label)}</h3>
        <ul>${guides.map(guide => `<li><a href="#guide/${guide.id}">${text(guide.title.en)}</a></li>`).join('')}</ul></section>`).join('')}</div>
    </div></div>`;
}

export function renderTopic(guide, helpers) {
  const {escapeHTML:esc, saved, bookmark, guideTerms, termRows} = helpers;
  const {id,ref,sections,sources,title} = guide;
  const index = stepFor(id);
  const other = chapters[index].guides.filter(g=>g.id !== id);
  return `<header><a href="${stepHash(index)}">Step ${index+1} · ${chapters[index].label}</a><button type="button" class="icon-button save-button" aria-label="Bookmark ${esc(title.en)}" aria-pressed="${saved.has(id)}" data-save="${id}">${bookmark}</button>
    <button type="button" class="icon-button" data-dismiss aria-label="Close">×</button></header>
    <h2 id="topic-heading" tabindex="-1">${text(title.en)}</h2>
    ${passages[ref] ? `<p>${text(passages[ref])}</p>` : ''}
    ${sections.map(({title,body})=>`<h3>${text(title)}</h3><p>${text(body)}</p>`).join('')}
    ${(checkpoints[ref] ?? []).map(([title,body])=>`<h3>${text(title)}</h3><p>${text(body)}</p>`).join('')}
    <details><summary>Dutch terms</summary>${termRows(guideTerms.get(id))}</details>
    <details><summary>Sources</summary>${sources.map(source=>`<a href="${esc(source.url)}">${text(source.name)} ↗</a>`).join('')}</details>
    <details><summary>More ${chapters[index].label.toLowerCase()} guides</summary>${other.map(g=>`<a href="#guide/${g.id}">${text(g.title.en)}</a>`).join('')}</details>`;
}
