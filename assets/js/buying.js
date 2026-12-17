import { buyingSteps, taskGuides } from './buying-steps.js';
import { checkHash, gaps, renderCheck, renderLibrary, renderPlan, renderStep, renderTopic, stepFor, stepHash } from './buying-reader.js';
import { bindPayments } from './payments.js';
import { articles, questions, validAnswers } from './buyer-model.js';

const home = 'topic/mortgage';
// Earlier versions had these as tabs. Keep the links working.
const moved = new Map([['buying/checklist', home], ['buying/terms', 'buying/guides'], ['buying/tools', 'buying/step/2']]);
const routes = /^(topic\/mortgage|buying\/check\/[1-5]|buying\/step\/[1-7](\/\d\d-\d)?|buying\/guides(\/[1-7])?)$/;
export const buyingRoute = hash => routes.test(hash) ? hash : moved.get(hash);

export function createBuying(helpers) {
  const { announce, storage, escapeHTML: esc } = helpers;
  const topic = document.querySelector('#buy-topic');
  const hub = document.querySelector('#buying-hub');
  const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.2,0,0,1)';

  const taskKey = 'nlhacks-buying-tasks';
  const answerKey = 'nlhacks-buying-answers';
  const checkedKey = 'nlhacks-buying-checked';
  const done = storage.readSet(taskKey, new Set(Object.keys(taskGuides).map(id => 'CHK-' + id)));
  let answers = {};
  try { answers = validAnswers(JSON.parse(storage.get(answerKey))); } catch { /* Start without answers. */ }
  let checked = storage.get(checkedKey) === 'yes';
  let undo;
  let shown;
  const openTasks = new Map();

  function saveAnswers(next, finished = checked) {
    answers = next;
    checked = finished;
    storage.set(answerKey, JSON.stringify(answers));
    storage.set(checkedKey, checked ? 'yes' : 'no');
  }

  hub.addEventListener('submit', event => { if (event.target.matches('.flow-form')) event.preventDefault(); });

  hub.addEventListener('change', ({target}) => {
    if (target.type === 'radio') {
      undo = undefined;
      saveAnswers({...answers, [target.name]:Number(target.value)});
      hub.querySelectorAll('[data-question]').forEach(field => {
        const {applies} = questions.find(question => question.id === field.dataset.question);
        if (applies) field.hidden = !applies(answers);
      });
      return;
    }
    if (target.type !== 'checkbox') return;
    if (target.checked) done.add(target.value); else done.delete(target.value);
    storage.set(taskKey, JSON.stringify([...done]));
    const row = target.closest('.task');
    if (!row) return;
    const step = buyingSteps(answers)[shown.index];
    const complete = step.actions.every(item => done.has(item.id));
    const item = hub.querySelector('.rail [aria-current]').closest('li');
    item.classList.toggle('is-complete', complete);
    item.querySelector('.rail-mark').textContent = complete ? '✓' : shown.index + 1;
    const count = hub.querySelector('.rail-count');
    if (count) count.textContent = gaps(answers, done, buyingSteps(answers)).missing.length || '✓';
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
    if (target.closest('[data-clear]')) {
      undo = answers;
      saveAnswers({}, false);
      helpers.navigate(checkHash(0));
    }
    if (target.closest('[data-undo]')) {
      saveAnswers(undo, true);
      undo = undefined;
      helpers.navigate('#' + home);
    }
  });

  hub.addEventListener('toggle', ({target}) => {
    if (target.dataset.task && target.open && target.isConnected) openTasks.set(shown.index, target.dataset.task);
  }, true);

  function dismiss() {
    if (history.state?.base) history.back();
    else helpers.navigate(topic.querySelector('header a').getAttribute('href'), {replace:true});
  }
  topic.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  topic.addEventListener('click', event => {
    if (event.target.closest('[data-dismiss]')) dismiss();
    if (event.target === topic && event.clientX < topic.getBoundingClientRect().left) dismiss();
  });

  function openTopic(id) {
    const guide = [...articles.values()].find(item => item.id === id);
    topic.innerHTML = renderTopic(guide, helpers);
    const entering = !topic.open;
    if (entering) topic.showModal();
    topic.scrollTop = 0;
    topic.querySelector('h2').focus({preventScroll:true});
    if (entering && motion()) topic.animate([{opacity:.5,transform:'translateX(26px)'},{opacity:1,transform:'none'}], {duration:350,easing:ease});
  }
  function closeTopic() {
    if (topic.open) topic.close();
    topic.replaceChildren();
  }

  function render(section, {restore = false} = {}) {
    if (!section) { hub.replaceChildren(); shown = undefined; return; }
    const steps = buyingSteps(answers);
    const [, kind, number, task] = section.split('/');
    const page = section === home ? (checked ? 'plan' : 'check') : kind;
    const index = number && section !== home ? Number(number) - 1 : 0;
    const previous = shown;
    shown = {page, index, chapter:number};
    const state = {answers, done, checked, steps, undo, esc};
    if (page === 'check') hub.innerHTML = renderCheck(index, state);
    if (page === 'plan') hub.innerHTML = renderPlan(steps, state);
    if (page === 'guides') hub.innerHTML = renderLibrary(steps, state);
    if (page === 'step') {
      const {actions} = steps[index];
      const wanted = [!restore && task && 'CHK-' + task, openTasks.get(index), actions.find(item => !done.has(item.id))?.id, actions[0].id];
      hub.innerHTML = renderStep(steps, index, {...state, openTask:wanted.find(id => actions.some(item => item.id === id))});
      const payments = hub.querySelector('.payments');
      if (payments) bindPayments(payments);
    }
    if (previous && !restore && motion()) {
      const forward = previous.page !== page || index >= previous.index ? 1 : -1;
      hub.querySelector('.flow-main').animate([{opacity:0,transform:`translateX(${8 * forward}px)`},{opacity:1,transform:'none'}], {duration:220,easing:ease});
    }
  }

  function focusPage() {
    const chapter = shown.page === 'guides' && shown.chapter && hub.querySelector(`[data-chapter="${shown.index}"]`);
    if (chapter) {
      chapter.querySelector('h3').focus({preventScroll:true});
      chapter.scrollIntoView({block:'start', behavior:'instant'});
      return;
    }
    hub.querySelector('h2').focus({preventScroll:true});
    window.scrollTo({top:0, behavior:'instant'});
  }

  // The homepage picks up where the buyer left off.
  function summary() {
    if (!checked) return null;
    const {missing, goal} = gaps(answers, done, buyingSteps(answers));
    return {missing:missing.length, goal};
  }

  return {render, focusPage, openTopic, closeTopic, summary, stepHashFor: id => stepHash(stepFor(id))};
}
