import { addDays, daysTo, likelyDate, showDate, today, years } from './dates.js';
import { chevron, gapList, taskRow, text } from './flow-ui.js';
import { guides } from './content.js';
import { escapeHTML } from './html.js';
import { count, enter, reflow } from './motion.js';
import { download, ics } from './tools/calendar.js';
import { flash } from './tools/ui.js';

// The sentence people complete and the dated list it changes, shared by moving
// here and buying a home. A `topic` describes one of them:
//   title, hash, taskHash(stage, id)   names and routes
//   questions, chips, otherDates       what we ask; see answers.js
//   stages, stagesFor(answers)         the tasks, grouped by stage
//   allTasks, validAnswers             what saved data may contain
//   dueDate(task, answers)             the last day, if it is known
//   isPast(task, answers, now)         what is behind someone
//   stageOf(task, answers, now)        optional: a later stage it moves to
//   pastLabel                          the heading it folds away under
//   after(stage, answers)              optional content below a stage
const guideById = new Map(guides.map(guide => [guide.id, guide]));

/** Splits the tasks into what still makes sense and what is behind someone. */
export function plan(topic, answers, done, now = today(), wanted) {
  const steps = topic.stagesFor(answers);
  // A task opened by link still shows if the answers would leave it out.
  const extra = topic.allTasks.find(task => task.id === wanted);
  if (extra && !steps.some(stage => stage.tasks.some(task => task.id === wanted))) steps[extra.stage].tasks.push(extra);
  const tasks = steps.flatMap((stage, index) => stage.tasks.map(task => ({...task, stage: index, date: topic.dueDate(task, answers)})))
    .map(task => ({...task, stage: topic.stageOf?.(task, answers, now) ?? task.stage, home: task.stage})).sort((a, b) => a.stage - b.stage || b.home - a.home);
  const past = tasks.filter(task => task.id !== wanted && topic.isPast(task, answers, now));
  const current = tasks.filter(task => !past.includes(task));
  // What is late or due soon comes before the order in which things happen.
  const soon = addDays(now, 14);
  const open = current.filter(task => !done.has(task.id));
  const urgent = open.filter(task => task.date && task.date <= soon).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  return {past, current, urgent, missing: [...urgent, ...open.filter(task => !urgent.includes(task))], now};
}

/** The date if we know it, or the rule in words if we do not. */
export const when = ({date, due = '', over = 'Was due'}, now) => !date ? due : `${date < now ? over : 'By'} ${showDate(date)}`;

const applies = (question, answers) => !question.applies || question.applies(answers);
const before = (question, answers, now = today()) => typeof question.before === 'function' ? question.before(answers, now) : question.before;

function pick({id, label, empty, options}, answers) {
  const chosen = options.find(option => option.id === answers[id]);
  return `<span class="pick ${chosen ? '' : 'is-empty'}"><span class="pick-text" aria-hidden="true">${text(chosen?.say ?? empty)}</span>${chevron}
    <select name="${id}" aria-label="${escapeHTML(label)}"><option value="">Not chosen</option>${options.map(option =>
      `<option value="${option.id}" ${option === chosen ? 'selected' : ''}>${escapeHTML(option.label)}</option>`).join('')}</select></span>`;
}

export function renderSentence({questions}, answers) {
  return `<form class="sentence">${questions.map(question => `<span class="clause" data-question="${question.id}" ${applies(question, answers) ? '' : 'hidden'}><span class="clause-start">${before(question, answers)}</span>
    ${question.type === 'date' ? `<input type="date" name="${question.id}" aria-label="${question.label}" value="${answers[question.id] ?? ''}">` : pick(question, answers)}</span>`).join(' ')}</form>`;
}

const lower = label => label[0].toLowerCase() + label.slice(1);
function packed({id, none, items}, answers) {
  const chosen = items.filter(item => answers[id]?.includes(item.id)).map(({label}) => lower(label));
  // The options below show every choice, so a long list stays short here.
  const named = chosen.length > 3 ? [...chosen.slice(0, 2), `${chosen.length - 2} more`] : chosen;
  return chosen.length ? new Intl.ListFormat('en', {type: 'conjunction'}).format(named) : none;
}

const renderChips = (chips, answers, open) => `<details class="more" ${open ? 'open' : ''}><summary><span class="clause-start">${chips.lead}</span> <span class="pick"><span class="packed">${packed(chips, answers)}</span>${chevron}</span></summary>
    <form><fieldset class="chips" aria-label="${chips.lead}">${chips.items.map(({id, label}) =>
    `<label class="chip"><input type="checkbox" name="${chips.id}" value="${id}" ${answers[chips.id]?.includes(id) ? 'checked' : ''}><span>${label}</span></label>`).join('')}</fieldset></form></details>`;

/** The first answers in a short line, once there are no questions left. */
function summary({questions, chips}, answers) {
  const asked = questions.filter(question => applies(question, answers));
  if (!asked.every(({id}) => answers[id])) return;
  // A date without its question says little, so dates are only counted.
  const said = asked.filter(({type}) => type !== 'date').slice(0, 3).map(({id, options}) => options.find(option => option.id === answers[id]).say);
  const rest = asked.length - said.length + (answers[chips.id]?.length ?? 0);
  const line = new Intl.ListFormat('en', {type: 'conjunction'}).format([...said, ...(rest ? [`${rest} more`] : [])]);
  return text(line[0].toUpperCase() + line.slice(1));
}

const things = count => `${count} ${count === 1 ? 'thing' : 'things'} to arrange`;

function rows({otherDates}, tasks, {answers, done, openTask}, now) {
  return `<div class="tasks">${tasks.map(task => {
    const name = task.deadline?.from;
    return taskRow({...task, guide: task.guide}, done.has(task.id), task.id === openTask, {
      when: when(task, now),
      late: Boolean(task.date) && task.date < now && !done.has(task.id),
      ask: otherDates[name] && {name, label: otherDates[name], value: answers[name]},
    });
  }).join('')}</div>`;
}

export function renderList(topic, state, wanted, now) {
  const {past, current, urgent, missing, now: day} = plan(topic, state.answers, state.done, now, wanted);
  const left = past.filter(task => !state.done.has(task.id)).length;
  const withGuide = tasks => tasks.map(task => ({...task, guide: topic.guideOf ? topic.guideOf(task) : guideById.get(task.guide)}));
  return `${urgent.length ? `<section data-stage="urgent"><h3>Do first</h3>${rows(topic, withGuide(urgent), state, day)}</section>` : ''}
    ${topic.stages.map((stage, index) => {
    const tasks = current.filter(task => task.stage === index && !urgent.includes(task));
    return tasks.length ? `<section data-stage="${stage.id}"><h3>${stage.label}</h3>${rows(topic, withGuide(tasks), state, day)}${topic.after?.(stage, state.answers) ?? ''}</section>` : '';
  }).join('')}
    ${past.length ? `<details class="past"><summary>${topic.pastLabel}${left ? ` (${left} not ticked)` : ''}</summary>${rows(topic, withGuide(past), state, day)}</details>` : ''}
    ${missing.length ? '' : '<p class="all-done">Nothing left to arrange.</p>'}`;
}

/** On the homepage: what comes next. */
export function renderNext(topic, answers, done, now) {
  const {missing, now: day} = plan(topic, answers, done, now);
  const label = missing.length ? `See all ${missing.length}` : 'See your list';
  return `${gapList(missing.slice(0, 3).map(task => ({href: topic.taskHash(task.stage, task.id), label: task.label, note: when(task, day)})))}
    <a class="button ${topic.quiet ? 'is-quiet' : ''}" href="${topic.hash}" aria-label="${label}: ${topic.title}">${label}</a>`;
}

/**
 * Runs one topic in `hub`, with a summary of it in `home`.
 * `answerKey` and `doneKey` name where this browser keeps the answers and ticks.
 */
export function createList(topic, {hub, home, announce, storage, answerKey, doneKey, changed}) {
  const done = storage.readSet(doneKey, new Set(topic.allTasks.map(task => task.id)));
  let answers = {};
  try { answers = topic.validAnswers(JSON.parse(storage.get(answerKey))); } catch { /* Start without answers. */ }
  let openTask;
  let undo;
  let wanted;

  const now = () => plan(topic, answers, done, undefined, wanted);

  // What still has to be done by a day we know. Without any there is nothing to put in a calendar.
  const dated = ({missing, now: day} = now()) => missing.filter(task => task.date >= day);

  function updateHead() {
    const {current, missing} = now();
    count(hub.querySelector('.flow-heading'), missing.length ? things(missing.length) : 'All done');
    const progress = hub.querySelector('.list-progress');
    progress.max = current.length || 1;
    progress.value = current.length - missing.length;
    hub.querySelector('[data-clear]').hidden = !Object.keys(answers).length;
    hub.querySelector('[data-undo]').hidden = !undo;
    hub.querySelector('[data-dates]').hidden = !dated().length;
  }

  // Rebuilds only the list. The sentence stays, so the control keeps its focus.
  function updateList() {
    const {missing, current} = now();
    if (!current.some(task => task.id === openTask)) openTask = missing[0]?.id;
    reflow(hub.querySelector('.list'), 'h3, .task, .calculator, .past > summary', () => {
      hub.querySelector('.list').innerHTML = renderList(topic, {answers, done, openTask}, wanted);
      changed?.();
    });
    updateHead();
  }

  function updateSentence(root) {
    for (const question of topic.questions) {
      const clause = root.querySelector(`[data-question="${question.id}"]`);
      if (!clause) continue;
      const hidden = !applies(question, answers);
      const appears = clause.hidden && !hidden;
      clause.hidden = hidden;
      if (appears) enter(clause, -4);
      clause.querySelector('.clause-start').textContent = before(question, answers);
      if (question.type === 'date') continue;
      const chosen = question.options.find(option => option.id === answers[question.id]);
      clause.querySelector('.pick').classList.toggle('is-empty', !chosen);
      const words = clause.querySelector('.pick-text');
      const say = text(chosen?.say ?? question.empty);
      if (words.innerHTML !== say) { words.innerHTML = say; enter(words, 4); }
    }
  }

  function updateNext() {
    const next = home.querySelector('.next');
    const old = next.querySelector('.button').textContent;
    reflow(next, 'li', () => { next.innerHTML = renderNext(topic, answers, done); });
    const button = next.querySelector('.button');
    const label = button.textContent;
    button.textContent = old;
    count(button, label);
  }

  function save(next) {
    answers = topic.validAnswers(next);
    storage.set(answerKey, JSON.stringify(answers));
  }

  // Another tab may have changed the same list, so start from what the browser holds.
  function readAgain() {
    if (storage.get(doneKey) !== null) {
      const stored = storage.readSet(doneKey, new Set(topic.allTasks.map(task => task.id)));
      done.clear();
      for (const id of stored) done.add(id);
    }
    const stored = storage.get(answerKey);
    if (stored !== null) try { answers = topic.validAnswers(JSON.parse(stored)); } catch { /* Keep what is on the screen. */ }
  }
  function sync() {
    const before = JSON.stringify([answers, [...done].sort()]);
    readAgain();
    if (before === JSON.stringify([answers, [...done].sort()])) return;
    if (hub.hasChildNodes()) render({task: wanted});
    if (home.hasChildNodes()) renderHome();
  }

  function changeAnswer(root, {name, value, type}) {
    readAgain();
    undo = undefined;
    if (type === 'checkbox') save({...answers, [name]: [...root.querySelectorAll(`[name=${name}]:checked`)].map(item => item.value)});
    else save({...answers, [name]: value});
    updateSentence(root);
    if (root === home) updateNext();
    else {
      hub.querySelector('.packed').textContent = packed(topic.chips, answers);
      updateList();
    }
    announce(things(now().missing.length));
  }

  // Typing a date fires once per part, so change only the text it affects.
  function changeDate(target) {
    readAgain();
    save({...answers, [target.name]: target.value});
    const {current, past, now: day} = now();
    for (const input of hub.querySelectorAll(`.task-ask [name=${target.name}]`)) {
      if (input !== target) input.value = target.value;
      const row = input.closest('.task');
      const task = [...current, ...past].find(item => item.id === row.querySelector('[data-task]').dataset.task);
      row.querySelector('.task-when').innerHTML = text(when(task, day));
    }
    hub.querySelector('[data-dates]').hidden = !dated().length;
  }

  function tick(target) {
    readAgain();
    if (target.checked) done.add(target.value); else done.delete(target.value);
    storage.set(doneKey, JSON.stringify([...done]));
    const row = target.closest('.task');
    const details = row.querySelector('details');
    if (target.checked) {
      row.querySelector('.task-when')?.classList.remove('is-late');
      if (details.open) {
        details.open = false;
        const next = [...hub.querySelectorAll('section .task')].find(task => !task.querySelector('label input').checked);
        if (next) next.querySelector('details').open = true;
      }
    }
    updateHead();
    announce(`${target.getAttribute('aria-label')} ${target.checked ? 'done' : 'not done'}`);
  }

  // A year is typed digit by digit, so wait until someone leaves the field.
  function checkDate(input, leaving) {
    const wrong = Boolean(input.value) && !likelyDate(input.value);
    const note = input.parentElement.querySelector('.date-note');
    if (!wrong) { note?.remove(); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
    if (!leaving || note) return;
    const [first, last] = years();
    input.insertAdjacentHTML('afterend', `<span class="date-note" id="note-${input.name}">Enter a year from ${first} to ${last}</span>`);
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', 'note-' + input.name);
    announce(`Enter a year from ${first} to ${last}`);
  }

  for (const root of [hub, home]) {
    root.addEventListener('focusout', ({target}) => { if (target.type === 'date') checkDate(target, true); });
    root.addEventListener('submit', event => { if (event.target.matches('.sentence, .more form')) event.preventDefault(); });
    root.addEventListener('change', ({target}) => {
      if (target.type === 'date') checkDate(target);
      if (target.closest('.sentence, .chips')) changeAnswer(root, target);
      else if (target.matches('.task-ask input')) changeDate(target);
      else if (target.matches('.task input[type=checkbox]')) tick(target);
    });
  }
  hub.addEventListener('click', ({target}) => {
    if (target.closest('[data-print]')) window.print();
    const dates = target.closest('[data-dates]');
    if (dates) {
      const day = today();
      download(topic.title.toLowerCase().replaceAll(' ', '-') + '.ics', ics(dated().map(({id, label, how, links, date}) => (
        {id, date, title: 'Last day: ' + label, note: how, url: links[0]?.url, alarm: Math.min(3, Math.max(0, daysTo(day, date) - 1))}))));
      announce('Calendar file made');
      flash(dates, 'Calendar file made');
      return;
    }
    const fold = target.closest('.side-fold');
    if (fold) {
      const opening = fold.getAttribute('aria-expanded') !== 'true';
      const line = summary(topic, answers);
      // With a question open again there is nothing to fold to.
      if (!opening && !line) return;
      fold.setAttribute('aria-expanded', String(opening));
      fold.querySelector('span').innerHTML = opening ? 'Show less' : line;
      return;
    }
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
    const {missing} = now();
    openTask = route.task ?? missing.find(task => topic.stages[task.stage].id === route.stage)?.id ?? (missing.some(task => task.id === openTask) ? openTask : missing[0]?.id);
    const line = summary(topic, answers);
    hub.innerHTML = `<div class="flow">
      <div class="flow-side"><p class="flow-title">${topic.title}</p>
        ${line ? `<button class="side-fold" type="button" aria-expanded="false" aria-controls="${hub.id}-answers"><span>${line}</span>${chevron}</button>` : ''}
        <div class="side-answers" id="${hub.id}-answers">${renderSentence(topic, answers)}${renderChips(topic.chips, answers, matchMedia('(min-width: 56.3125em)').matches)}
        <div class="side-actions"><button class="text-button" type="button" data-clear>Clear answers</button><button class="text-button" type="button" data-undo>Undo</button></div></div></div>
      <div class="flow-main"><div class="flow-head"><h2 tabindex="-1" class="flow-heading"></h2><progress class="list-progress" aria-label="Done"></progress></div>
        <div class="list"></div>
        <div class="plan-links"><button class="text-button" type="button" data-dates hidden>Add dates to my calendar</button><button class="text-button" type="button" data-print>Print list</button>${topic.more ?? ''}</div>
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
    home.innerHTML = `<div><h2>${topic.title}</h2>${topic.quiet ? '' : renderSentence(topic, answers)}</div><div class="next">${renderNext(topic, answers, done)}</div>`;
  }

  return {render, focusPage, renderHome, sync};
}
