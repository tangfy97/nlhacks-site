import { allTasks, keyTasks, movingStages, questions, screens, stageIndex, stages, validAnswers } from './moving-tasks.js';
import { back, clearedNotice, doneFields, doneList, gapList, person, planResult, questionFields, rail, svg, taskRow, text, topbar } from './flow-ui.js';
import { guides } from './content.js';

const planHash = '#first-steps';
const checkHash = index => `#first-steps/check/${index + 1}`;
export const stageHash = (index, task) => `#first-steps/${stages[index].id}${task ? '/' + task : ''}`;
const guideById = new Map(guides.map(guide => [guide.id, guide]));

/** Splits a route into a page, or returns undefined if it is not one of ours. */
export function movingRoute(hash) {
  const [root, kind, item, extra] = hash.split('/');
  if (root !== 'first-steps' || extra !== undefined) return;
  if (!kind) return hash === root ? {page: 'plan'} : undefined;
  if (kind === 'check') return /^[1-5]$/.test(item) ? {page: 'check', index: item - 1} : undefined;
  const index = stages.findIndex(stage => stage.id === kind);
  if (index < 0 || item !== undefined && !allTasks.some(task => task.id === item && task.stage === index)) return;
  return {page: 'stage', index, task: item};
}

export function gaps(answers, done) {
  const tasks = keyTasks(answers);
  return {tasks, missing: tasks.filter(task => !done.has(task.id)), goal: stages[stageIndex(answers)].goal};
}

const people = [svg(person(12)), svg(person(7) + person(17)), svg(person(8) + '<circle cx="18" cy="12" r="2"/><path d="M15 20v-1a3 3 0 0 1 6 0v1"/>'),
  svg(person(6) + person(16) + '<circle cx="11" cy="14.5" r="1.6"/>')];
const complete = (stage, done) => stage.tasks.length > 0 && stage.tasks.every(task => done.has(task.id));

function stageRail(steps, {answers, done, checked}, current) {
  return rail(steps.map((stage, index) => ({href: stageHash(index), name: stage.label, current: index === current,
    complete: complete(stage, done), note: checked && index === stageIndex(answers) ? 'You are here' : ''})), 'Moving stages');
}
function side(steps, state, current) {
  const {answers, done, checked} = state;
  return `<div class="flow-side"><p class="flow-title">Moving here</p>
    <a class="rail-plan" href="${planHash}" ${current < 0 ? 'aria-current="page"' : ''}>${checked ? `What’s missing<span class="rail-count">${gaps(answers, done).missing.length || '✓'}</span>` : 'Check what’s missing'}</a>
    ${stageRail(steps, state, current)}</div>`;
}

export function renderCheck(index, {answers, done, undo}) {
  const screen = screens[index];
  const last = index === screens.length - 1;
  const items = [...screens.map(({label}, i) => ({href: checkHash(i), name: label, current: i === index, complete: i < index})), {href: planHash, name: 'What’s missing'}];
  return `<div class="flow">
    <div class="flow-side"><p class="flow-title">Moving here</p>${rail(items, 'Self-check')}</div>
    <div class="flow-main">
      ${topbar(`<span>Moving here · ${index + 1} of ${screens.length}</span>`, index + 1, screens.length)}
      ${undo ? clearedNotice : ''}
      <h2 tabindex="-1" class="flow-heading ${last || screen.questions.length === 1 ? 'sr-only' : ''}">${text(screen.label)}</h2>
      <form class="flow-form">${questionFields(screen.questions.map(id => questions.find(question => question.id === id)), answers, {who: people})}${last ? doneFields(keyTasks(answers), done) : ''}</form>
      <div class="flow-actions">
        <a class="button" href="${last ? planHash : checkHash(index + 1)}" ${last ? 'data-finish' : ''}>${last ? 'See what’s missing' : 'Next'}</a>
        ${index ? `<a href="${checkHash(index - 1)}">Back</a>` : `<a href="${stageHash(0)}">Skip to the steps</a>`}
      </div>
    </div></div>`;
}

export function renderPlan(steps, state) {
  const {answers, done} = state;
  const {tasks, missing, goal} = gaps(answers, done);
  const here = stageIndex(answers);
  const row = task => ({href: stageHash(task.stage, task.id), label: task.label, note: task.due});
  return `<div class="flow">
    ${side(steps, state, -1)}
    <div class="flow-main">
      ${planResult(missing.length, goal)}
      <a class="button" href="${missing.length ? stageHash(missing[0].stage, missing[0].id) : stageHash(here)}">${missing.length ? 'Start with the first' : `Go to ${stages[here].label}`}</a>
      ${gapList(missing.map(row))}
      ${doneList(tasks.filter(task => done.has(task.id)).map(row))}
      <div class="plan-steps"><h3>All steps</h3>${stageRail(steps, state, -1)}</div>
      <div class="plan-links"><a href="${checkHash(0)}">Change answers</a><button class="text-button" type="button" data-clear>Clear answers</button><button class="text-button" type="button" data-print>Print checklist</button></div>
      <p class="flow-storage">Answers and progress stay in this browser.</p>
      <div class="print-list">${steps.filter(stage => stage.tasks.length).map(stage => `<h3>${stage.label}</h3><ul>${stage.tasks.map(task =>
        `<li>${done.has(task.id) ? '☑' : '☐'} ${text(task.label)} <span>${text(task.due)}</span></li>`).join('')}</ul>`).join('')}</div>
    </div></div>`;
}

export function renderStage(steps, index, state) {
  const {done, openTask, checked} = state;
  const {label, tasks, trap} = steps[index];
  const next = steps[index + 1]?.tasks.length ? steps[index + 1] : undefined;
  return `<div class="flow">
    ${side(steps, state, index)}
    <div class="flow-main">
      ${topbar(`<a href="${planHash}">${back}${checked ? 'What’s missing' : 'Check what’s missing'}</a><span>Step ${index + 1} of ${steps.length}</span>`, index + 1, steps.length)}
      <h2 tabindex="-1" class="flow-heading">${label}</h2>
      ${tasks.length ? `<div class="tasks">${tasks.map(task => taskRow({...task, guide: guideById.get(task.guide)}, done.has(task.id), task.id === openTask)).join('')}</div>
      <p class="watch-out"><strong>Watch out</strong> ${text(trap)}</p>` : '<p>Nothing to do here for a short stay.</p>'}
      <div class="flow-actions"><a class="button" href="${next ? stageHash(index + 1) : planHash}">${next ? `Next: ${next.label}` : checked ? 'Back to what’s missing' : 'Check what’s missing'}</a></div>
    </div></div>`;
}

export function createMoving({announce, navigate, storage}) {
  const hub = document.querySelector('#moving-hub');
  // The first checklist used the same key and task IDs, so old progress counts.
  const done = storage.readSet('nlhacks-checklist', new Set(allTasks.map(task => task.id)));
  let answers = {};
  try { answers = validAnswers(JSON.parse(storage.get('nlhacks-moving-answers'))); } catch { /* Start without answers. */ }
  let checked = storage.get('nlhacks-moving-checked') === 'yes';
  let undo;
  let shown;
  const openTasks = new Map();

  function saveAnswers(next, finished = checked) {
    answers = next;
    checked = finished;
    storage.set('nlhacks-moving-answers', JSON.stringify(answers));
    storage.set('nlhacks-moving-checked', checked ? 'yes' : 'no');
  }

  // A task opened by link still shows if the answers would leave it out.
  function stepsWith(task) {
    const steps = movingStages(answers);
    const extra = allTasks.find(item => item.id === task);
    if (extra && !steps[extra.stage].tasks.some(item => item.id === task)) steps[extra.stage].tasks.push(extra);
    return steps;
  }

  hub.addEventListener('submit', event => event.preventDefault());
  hub.addEventListener('change', ({target}) => {
    const question = questions.find(item => item.id === target.name);
    if (question) {
      undo = undefined;
      const value = question.multiple ? [...hub.querySelectorAll(`[name=${target.name}]:checked`)].map(item => Number(item.value)) : Number(target.value);
      saveAnswers({...answers, [target.name]: value});
      hub.querySelectorAll('[data-question]').forEach(field => {
        const {applies} = questions.find(item => item.id === field.dataset.question);
        if (applies) field.hidden = !applies(answers);
      });
      return;
    }
    if (target.checked) done.add(target.value); else done.delete(target.value);
    storage.set('nlhacks-checklist', JSON.stringify([...done]));
    const row = target.closest('.task');
    if (!row) return;
    const finished = complete(stepsWith(shown.task)[shown.index], done);
    const item = hub.querySelector('.rail [aria-current]').closest('li');
    item.classList.toggle('is-complete', finished);
    item.querySelector('.rail-mark').textContent = finished ? '✓' : shown.index + 1;
    const count = hub.querySelector('.rail-count');
    if (count) count.textContent = gaps(answers, done).missing.length || '✓';
    const details = row.querySelector('details');
    if (target.checked && details.open) {
      details.open = false;
      const following = [...hub.querySelectorAll('.task')].find(task => !task.querySelector('input').checked);
      if (following) following.querySelector('details').open = true;
    }
    announce(`${target.getAttribute('aria-label')} ${target.checked ? 'completed' : 'unchecked'}`);
  });

  // Runs before the page-level link handler, so the plan renders with the result.
  hub.addEventListener('click', ({target}) => {
    if (target.closest('[data-finish]')) saveAnswers(answers, true);
    if (target.closest('[data-print]')) window.print();
    if (target.closest('[data-clear]')) {
      undo = answers;
      saveAnswers({}, false);
      navigate(checkHash(0));
    }
    if (target.closest('[data-undo]')) {
      saveAnswers(undo, true);
      undo = undefined;
      navigate(planHash);
    }
  });
  hub.addEventListener('toggle', ({target}) => {
    if (target.dataset.task && target.open && target.isConnected) openTasks.set(shown.index, target.dataset.task);
  }, true);

  function render(route, {restore = false} = {}) {
    if (!route) { hub.replaceChildren(); shown = undefined; return; }
    const {index = 0, task} = route;
    const page = route.page === 'plan' && !checked ? 'check' : route.page;
    const previous = shown;
    shown = {page, index, task};
    const steps = stepsWith(task);
    const state = {answers, done, checked, undo};
    if (page === 'check') hub.innerHTML = renderCheck(index, state);
    if (page === 'plan') hub.innerHTML = renderPlan(steps, state);
    if (page === 'stage') {
      const {tasks} = steps[index];
      const wanted = [!restore && task, openTasks.get(index), tasks.find(item => !done.has(item.id))?.id, tasks[0]?.id];
      hub.innerHTML = renderStage(steps, index, {...state, openTask: wanted.find(id => tasks.some(item => item.id === id))});
    }
    if (previous && !restore && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const forward = previous.page !== page || index >= previous.index ? 1 : -1;
      hub.querySelector('.flow-main').animate([{opacity: 0, transform: `translateX(${8 * forward}px)`}, {opacity: 1, transform: 'none'}], {duration: 220, easing: 'cubic-bezier(.2,0,0,1)'});
    }
  }

  function focusPage() {
    hub.querySelector('h2').focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: 'instant'});
  }

  // For the homepage, once the check is finished.
  function summary() {
    if (!checked) return;
    const {missing, goal} = gaps(answers, done);
    return {missing: missing.length, goal};
  }

  return {render, focusPage, summary};
}
