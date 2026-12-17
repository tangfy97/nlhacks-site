import { showDate, today } from './dates.js';
import { chevron, gapList, taskRow, text } from './flow-ui.js';
import { guides } from './content.js';
import { allTasks, bringing, dueDate, movingStages, otherDates, questions, stages, validAnswers } from './moving-tasks.js';
import { escapeHTML } from './html.js';

const listHash = '#first-steps';
export const stageHash = (index, task) => `#first-steps/${stages[index].id}${task ? '/' + task : ''}`;
const guideById = new Map(guides.map(guide => [guide.id, guide]));
const answerKey = 'nlhacks-moving-answers';

/** Everything is on one page. A route can point at a stage or a task in it. */
export function movingRoute(hash) {
  const [root, kind, item, extra] = hash.split('/');
  if (root !== 'first-steps' || extra !== undefined) return;
  // The five screens of the first version now lead to the list.
  if (!kind) return hash === root ? {} : undefined;
  if (kind === 'check') return /^[1-5]$/.test(item) ? {} : undefined;
  if (!stages.some(stage => stage.id === kind)) return;
  if (item !== undefined && !allTasks.some(task => task.id === item)) return;
  return {stage: kind, task: item};
}

/**
 * Splits the tasks into what still makes sense and what should be behind
 * someone who has already arrived. `now` is a date such as '2027-01-11'.
 */
export function plan(answers, done, now = today(), wanted) {
  const arrived = Boolean(answers.arrival) && answers.arrival <= now;
  const steps = movingStages(answers);
  // A task opened by link still shows if the answers would leave it out.
  const extra = allTasks.find(task => task.id === wanted);
  if (extra && !steps.some(stage => stage.tasks.some(task => task.id === wanted))) steps[extra.stage].tasks.push(extra);
  const tasks = steps.flatMap((stage, index) => stage.tasks.map(task => ({...task, stage: index, date: dueDate(task, answers)})));
  const past = tasks.filter(task => arrived && task.stage === 0 && !task.deadline && task.id !== wanted);
  const current = tasks.filter(task => !past.includes(task));
  return {arrived, past, current, missing: current.filter(task => !done.has(task.id)), now};
}

/** The date if we know it, or the rule in words if we do not. */
export const when = ({date, due}, now) => !date ? due : `${date < now ? 'Was due' : 'By'} ${showDate(date)}`;

const isEmpty = answers => !Object.keys(answers).length;
const applies = (question, answers) => !question.applies || question.applies(answers);

function pick({id, label, empty, options}, answers) {
  const chosen = options.find(option => option.id === answers[id]);
  return `<span class="pick ${chosen ? '' : 'is-empty'}"><span class="pick-text" aria-hidden="true">${text(chosen?.say ?? empty)}</span>${chevron}
    <select name="${id}" aria-label="${escapeHTML(label)}"><option value="">Not chosen</option>${options.map(option =>
      `<option value="${option.id}" ${option === chosen ? 'selected' : ''}>${escapeHTML(option.label)}</option>`).join('')}</select></span>`;
}

const before = ({before, past}, answers) => past && answers.arrival && answers.arrival <= today() ? past : before;

export function renderSentence(answers) {
  return `<form class="sentence">${questions.map(question => `<span class="clause" data-question="${question.id}" ${applies(question, answers) ? '' : 'hidden'}><span class="clause-start">${before(question, answers)}</span>
    ${question.type === 'date' ? `<input type="date" name="${question.id}" aria-label="${question.label}" value="${answers[question.id] ?? ''}">` : pick(question, answers)}</span>`).join(' ')}</form>`;
}

const lower = label => label[0].toLowerCase() + label.slice(1);
const packed = ({bring = []}) => bring.length ? new Intl.ListFormat('en', {type: 'conjunction'}).format(bringing.filter(({id}) => bring.includes(id)).map(({label}) => lower(label))) : 'nothing special';

const renderBringing = (answers, open) => `<details class="bringing" ${open ? 'open' : ''}><summary><span class="clause-start">I’m bringing</span> <span class="pick"><span id="packed">${packed(answers)}</span>${chevron}</span></summary>
    <form><fieldset class="chips" aria-label="I’m bringing">${bringing.map(({id, label}) =>
    `<label class="chip"><input type="checkbox" name="bring" value="${id}" ${answers.bring?.includes(id) ? 'checked' : ''}><span>${label}</span></label>`).join('')}</fieldset></form></details>`;

const things = count => `${count} ${count === 1 ? 'thing' : 'things'} to arrange`;

function rows(tasks, {answers, done, openTask}, now) {
  return `<div class="tasks">${tasks.map(task => taskRow({...task, guide: guideById.get(task.guide)}, done.has(task.id), task.id === openTask, {
    when: when(task, now),
    late: Boolean(task.date) && task.date < now && !done.has(task.id),
    ask: otherDates[task.deadline?.[1]] && {name: task.deadline[1], label: otherDates[task.deadline[1]], value: answers[task.deadline[1]]},
    action: true,
  })).join('')}</div>`;
}

export function renderList(state, wanted, now) {
  const {past, current, missing, now: day} = plan(state.answers, state.done, now, wanted);
  const left = past.filter(task => !state.done.has(task.id)).length;
  return `${stages.map((stage, index) => {
    const tasks = current.filter(task => task.stage === index);
    return tasks.length ? `<section data-stage="${stage.id}"><h3>${stage.label}</h3>${rows(tasks, state, day)}</section>` : '';
  }).join('')}
    ${past.length ? `<details class="past"><summary>Before you moved${left ? ` (${left} not ticked)` : ''}</summary>${rows(past, state, day)}</details>` : ''}
    ${missing.length ? '' : '<p class="all-done">Nothing left to arrange.</p>'}`;
}

/** On the homepage: the same sentence and what comes next. */
export function renderNext(answers, done, now) {
  const {missing, now: day} = plan(answers, done, now);
  return `${gapList(missing.slice(0, 3).map(task => ({href: stageHash(task.stage, task.id), label: task.label, note: when(task, day)})))}
    <a class="button" href="${listHash}">${missing.length ? `See all ${missing.length}` : 'See your list'}</a>`;
}

export function createMoving({announce, storage, home}) {
  const hub = document.querySelector('#moving-hub');
  // The first checklist used the same key and task IDs, so old progress counts.
  const done = storage.readSet('nlhacks-checklist', new Set(allTasks.map(task => task.id)));
  let answers = {};
  try { answers = validAnswers(JSON.parse(storage.get(answerKey))); } catch { /* Start without answers. */ }
  let openTask;
  let undo;
  let wanted;

  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const list = () => hub.querySelector('#moving-list');
  const listed = () => new Set([...hub.querySelectorAll('[data-task]')].map(row => row.dataset.task));

  function updateHead() {
    const {current, missing} = plan(answers, done, undefined, wanted);
    hub.querySelector('#moving-count').textContent = missing.length ? things(missing.length) : 'All done';
    const progress = hub.querySelector('#moving-progress');
    progress.max = current.length || 1;
    progress.value = current.length - missing.length;
    hub.querySelector('[data-clear]').hidden = isEmpty(answers);
    hub.querySelector('[data-undo]').hidden = !undo;
  }

  // Rebuilds only the list. The sentence stays, so the control keeps its focus.
  function updateList() {
    const old = listed();
    const {missing, current} = plan(answers, done, undefined, wanted);
    if (!current.some(task => task.id === openTask)) openTask = missing[0]?.id;
    list().innerHTML = renderList({answers, done, openTask}, wanted);
    updateHead();
    // Show what an answer added.
    if (old.size && !calm()) hub.querySelectorAll('[data-task]').forEach(row => {
      if (!old.has(row.dataset.task)) row.closest('.task').classList.add('is-new');
    });
  }

  function updateSentence(root) {
    for (const question of questions) {
      const clause = root.querySelector(`[data-question="${question.id}"]`);
      clause.hidden = !applies(question, answers);
      clause.querySelector('.clause-start').textContent = before(question, answers);
      if (question.type === 'date') continue;
      const chosen = question.options.find(option => option.id === answers[question.id]);
      clause.querySelector('.pick').classList.toggle('is-empty', !chosen);
      clause.querySelector('.pick-text').innerHTML = text(chosen?.say ?? question.empty);
    }
  }

  function save(next) {
    answers = validAnswers(next);
    storage.set(answerKey, JSON.stringify(answers));
  }

  function refresh(root) {
    updateSentence(root);
    if (root === hub) hub.querySelector('#packed').textContent = packed(answers);
    if (root === home) home.querySelector('#next').innerHTML = renderNext(answers, done);
    else updateList();
    announce(things(plan(answers, done, undefined, wanted).missing.length));
  }

  function changeAnswer(root, {name, value, type}) {
    undo = undefined;
    if (type === 'checkbox') save({...answers, bring: [...root.querySelectorAll('[name=bring]:checked')].map(item => item.value)});
    else save({...answers, [name]: value});
    refresh(root);
  }

  function tick(target) {
    if (target.checked) done.add(target.value); else done.delete(target.value);
    storage.set('nlhacks-checklist', JSON.stringify([...done]));
    const row = target.closest('.task');
    const details = row.querySelector('details');
    if (target.checked) {
      row.querySelector('.task-when').classList.remove('is-late');
      if (details.open) {
        details.open = false;
        const next = [...hub.querySelectorAll('section .task')].find(task => !task.querySelector('label input').checked);
        if (next) next.querySelector('details').open = true;
      }
    }
    updateHead();
    announce(`${target.getAttribute('aria-label')} ${target.checked ? 'done' : 'not done'}`);
  }

  for (const root of [hub, home]) {
    root.addEventListener('submit', event => event.preventDefault());
    root.addEventListener('change', ({target}) => {
      if (target.closest('.sentence, .chips')) changeAnswer(root, target);
      else if (target.matches('.task-ask input')) {
        // Typing a date fires once per part, so change only the text beside it.
        save({...answers, [target.name]: target.value});
        const task = plan(answers, done, undefined, wanted).current.find(item => item.deadline?.[1] === target.name);
        target.closest('.task').querySelector('.task-when').textContent = when(task, today());
      } else if (target.matches('.task input[type=checkbox]')) tick(target);
    });
  }
  hub.addEventListener('click', ({target}) => {
    if (target.closest('[data-print]')) window.print();
    if (!target.closest('[data-clear], [data-undo]')) return;
    const old = answers;
    const clearing = Boolean(target.closest('[data-clear]'));
    save(clearing ? {} : undo);
    undo = clearing ? old : undefined;
    render({});
    hub.querySelector(clearing ? '[data-undo]' : '.sentence select').focus();
    announce(clearing ? 'Answers cleared' : 'Answers restored');
  });
  hub.addEventListener('toggle', ({target}) => {
    if (target.dataset.task && target.open && target.isConnected) openTask = target.dataset.task;
  }, true);

  function render(route) {
    if (!route) { hub.replaceChildren(); undo = undefined; return; }
    wanted = route.task;
    const {missing} = plan(answers, done, undefined, wanted);
    openTask = route.task ?? missing.find(task => stages[task.stage].id === route.stage)?.id ?? (missing.some(task => task.id === openTask) ? openTask : missing[0]?.id);
    hub.innerHTML = `<div class="flow is-list">
      <div class="flow-side"><p class="flow-title">Moving here</p>${renderSentence(answers)}${renderBringing(answers, matchMedia('(min-width: 901px)').matches)}
        <div class="side-actions"><button class="text-button" type="button" data-clear>Clear answers</button><button class="text-button" type="button" data-undo>Undo</button></div></div>
      <div class="flow-main"><h2 tabindex="-1" class="flow-heading" id="moving-count"></h2><progress id="moving-progress" aria-label="Done"></progress>
        <div id="moving-list"></div>
        <div class="plan-links"><button class="text-button" type="button" data-print>Print list</button></div>
        <p class="flow-storage">Answers and progress stay in this browser.</p></div></div>`;
    updateList();
  }

  function focusPage(route = {}) {
    const target = route.task ? hub.querySelector(`[data-task="${route.task}"] summary`) : undefined;
    const section = !target && route.stage && hub.querySelector(`[data-stage="${route.stage}"]`);
    (target ?? hub.querySelector('h2')).focus({preventScroll: true});
    if (target) target.scrollIntoView({block: 'center', behavior: 'instant'});
    else if (section) section.scrollIntoView({block: 'start', behavior: 'instant'});
    else window.scrollTo({top: 0, behavior: 'instant'});
  }

  function renderHome() {
    wanted = undefined;
    home.innerHTML = `<h2>Moving here</h2>${renderSentence(answers)}<div id="next">${renderNext(answers, done)}</div>`;
  }

  return {render, focusPage, renderHome};
}
