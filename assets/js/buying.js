import { buyingSteps } from './buying-steps.js';
import { renderReader, renderTopic, stepFor, stepHash } from './buying-reader.js';
import { paymentForm, bindPayments } from './payments.js';
import { checklistGroups } from './buying-data.js';
import { articles, buyingTerms, chapters, plan, questions } from './buyer-model.js';

const pages = new Map([
  ['topic/mortgage', 'Guide'], ['buying/guides', 'Index'], ['buying/checklist', 'Checklist'],
  ['buying/terms', 'Terms'], ['buying/tools', 'Tools'],
]);
export const buyingRoute = hash => pages.has(hash) || /^buying\/step\/[2-7]$/.test(hash) ? hash : undefined;

export function createBuying(helpers) {
  const { announce, storage, termRows, guideLabel, arrow, chevron, escapeHTML } = helpers;
  const topic = document.querySelector('#buy-topic');

  let step = 0;
  let viewingGuide = false;
  const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  const hub = document.querySelector('#buying-hub');
  const edit = document.querySelector('#personalise');
  const dialog = document.querySelector('#buyer-dialog');
  const ids = new Set(checklistGroups.flatMap(group => group.tasks.map(task => task.id)));
  const key = 'nlhacks-buying-tasks';
  const done = storage.readSet(key, ids);
  let answers = {};
  let section;

  const link = guide => `<a class="buy-link" href="#guide/${guide.id}">${guideLabel(guide)}
    ${arrow}</a>`;
  const number = i => String(i + 1).padStart(2, '0');
  const summary = (label, i, count = '') => `<summary><span class="stage-index">${number(i)}</span>
    <span class="stage-title">${escapeHTML(label)}</span><span class="stage-completed">${count}</span>${chevron}</summary>`;

  const count = group => group.tasks.filter(task => done.has(task.id)).length + ' / ' + group.tasks.length;
  let showAll = false;
  function checklist({ groups }) {
    const personalised = Object.keys(answers).length > 0;
    const filtered = personalised && !showAll;
    if (filtered) {
      const tasks = new Map(buyingSteps(answers).flatMap(step => step.actions.map(item => [item.id,item.label])));
      groups = groups.map(group => ({...group, tasks:group.tasks
        .filter(task => tasks.has(task.id))
        .map(task => ({...task,label:tasks.get(task.id)}))
      })).filter(group => group.tasks.length);
    }
    const visible = groups.flatMap(group => group.tasks);
    const completed = visible.filter(task => done.has(task.id)).length;
    return `<div class="buy-spread"><div class="buy-side"><h2>${filtered ? 'Your checklist' : 'Buying checklist'}</h2>
      <div class="checklist-progress"><progress aria-label="Buying checklist" value="${completed}" max="${visible.length}"></progress>
      <span class="buy-progress">${completed} / ${visible.length}</span></div>
      ${personalised ? `<button class="checklist-switch" type="button">${filtered ? 'Show all tasks' : 'Show my tasks'}</button>` : ''}
      <p>Progress is stored in this browser.</p></div>
      <div>${groups.map((group,i) => `<details class="stage" data-group="${group.id}" ${i === 0 ? 'open' : ''}>
        ${summary(group.name, i, count(group))}<div class="stage-tasks">${group.tasks.map(task => {
          const guide = articles.get(task.ref);
          return `<div class="task-row"><label><input type="checkbox" value="${task.id}" ${done.has(task.id) ? 'checked' : ''}>
            <span class="guide-title">${escapeHTML(task.label)}</span></label>
            <a class="icon-button" href="#guide/${guide.id}" aria-label="${escapeHTML(guide.title.en)}">${arrow}</a></div>`;
        }).join('')}</div></details>`).join('')}</div></div>`;
  }

  hub.addEventListener('click', ({target}) => {
    if (!target.matches('.checklist-switch')) return;
    showAll = !showAll;
    render(section);
    hub.querySelector('.checklist-switch').focus({preventScroll:true});
  });

  hub.addEventListener('change', ({target}) => {
    if (!ids.has(target.value)) return;
    if (target.checked) done.add(target.value);
    else done.delete(target.value);
    storage.set(key, JSON.stringify([...done]));
    if (target.closest('.walk')) {
      const row = target.closest('.walk-task');
      const details = row.querySelector('details');
      if (target.checked && details.open) {
        const following = [...hub.querySelectorAll('.walk-task')].find(item => !item.querySelector('input').checked);
        details.open = false;
        if (following) following.querySelector('details').open = true;
      }
      announce(target.getAttribute('aria-label') + (target.checked ? ' completed' : ' unchecked'));
      return;
    }
    const row = target.closest('details');
    const completed = hub.querySelectorAll('.stage-tasks input:checked').length;
    const progress = hub.querySelector('progress');
    row.querySelector('.stage-completed').textContent =
      row.querySelectorAll('input:checked').length + ' / ' + row.querySelectorAll('input').length;
    progress.value = completed;
    hub.querySelector('.buy-progress').textContent = completed + ' / ' + progress.max;
    announce(completed + ' of ' + progress.max + ' buying tasks complete');
  });

  function content() {
    switch (section) {
      case 'buying/guides':
        return `<div class="buy-index">${chapters.map(item => `<section><h2>${item.label}</h2>${item.guides.map(guide => link(guide)).join('')}</section>`).join('')}</div>`;
      case 'buying/checklist': return checklist(plan(answers));
      case 'buying/terms': return '<h2>Dutch terms</h2>' + termRows(buyingTerms);
      case 'buying/tools':
        return paymentForm;
      default: return renderReader(step, answers, done, escapeHTML);
    }
  }

  function focusStep() {
    hub.querySelector('.walk h2')?.focus({preventScroll:true});
    const walk = hub.querySelector('.walk');
    if (!walk) return;
    const navTop = window.scrollY + hub.getBoundingClientRect().top;
    const end = window.scrollY + walk.getBoundingClientRect().bottom;
    const headingTop = window.scrollY + document.querySelector('.page-intro').getBoundingClientRect().top;
    const top = step === 0 || end <= innerHeight ? 0 : end - headingTop <= innerHeight ? headingTop : navTop;
    window.scrollTo({top, behavior:'instant'});
  }

  hub.addEventListener('toggle', event => {
    const details = event.target;
    if (!details.matches('.walk-task details[open]') || !motion()) return;
    details.querySelector('.walk-instructions').animate([
      {opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}
    ],{duration:190,easing:ease});
  }, true);

  function dismiss() {
    helpers.navigate(stepHash(step), {replace:true});
  }
  topic.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  topic.addEventListener('click', event => {
    if (event.target.closest('[data-dismiss]')) dismiss();
    if (event.target === topic && event.clientX < topic.getBoundingClientRect().left) dismiss();
  });

  function render(page, passage) {
    if (dialog.open) dialog.close();
    if (topic.open && !passage) topic.close();
    if (!passage) topic.replaceChildren();
    const previous = step;
    const wasGuide = viewingGuide;
    viewingGuide = page === 'topic/mortgage' || !!page?.startsWith('buying/step/');
    if (viewingGuide) {
      if (passage) step = wasGuide ? previous : stepFor(passage);
      else step = page === 'topic/mortgage' ? 0 : Number(page.split('/').pop())-1;
    }
    section = viewingGuide ? 'topic/mortgage' : page;
    edit.hidden = !viewingGuide && section !== 'buying/checklist';
    if (!section) {
      hub.replaceChildren();
      return;
    }
    edit.textContent = Object.keys(answers).length ? 'Edit answers' : 'Personalise your guide';
    hub.innerHTML = `<nav class="buy-nav" aria-label="Buying a home">${[...pages].map(([path,label]) =>
      `<a href="${path === 'topic/mortgage' ? stepHash(step) : '#' + path}" ${path === section ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>${content()}`;
    if (page === 'buying/tools') bindPayments(hub.querySelector('.payments'));
    if (passage) {
      const guide = chapters[stepFor(passage)].guides.find(g => g.id === passage);
      topic.innerHTML = renderTopic(guide,helpers,step);
      if (!topic.open) topic.showModal();
      topic.scrollTop = 0;
      topic.querySelector('h2').focus({preventScroll:true});
      if (motion()) topic.animate([{opacity:.5,transform:'translateX(26px)'},{opacity:1,transform:'none'}], {duration:230,easing:ease});
    } else if (viewingGuide && wasGuide && step !== previous && motion()) {
      const direction = step > previous ? 1 : -1;
      const body = hub.querySelector('.walk-body');
      [...body.children].forEach((el,i) => el.animate([
        {opacity:0,transform:`translateX(${direction * 20}px)`},{opacity:1,transform:'none'}
      ], {duration:300,delay:i*45,fill:'backwards',easing:ease}));
      hub.querySelector('.walk-track i').animate([
        {transform:`scaleX(${(previous+1)/chapters.length})`},{transform:`scaleX(${(step+1)/chapters.length})`}
      ], {duration:350,easing:ease});
    }
  }

  let draft;
  let questionIndex;
  function showQuestion(index) {
    const direction = index > questionIndex ? 1 : -1;
    questionIndex = index;
    const {id,title,options} = questions[index];
    const form = dialog.querySelector('form');
    form.innerHTML = `
      <header><span>Question ${index+1} of ${questions.length}</span>
      <button class="icon-button" type="button" aria-label="Close" data-action="close">×</button></header>
      <div class="buyer-prompt">
        <h2 tabindex="-1" id="buyer-question">${escapeHTML(title)}</h2>
        <fieldset aria-labelledby="buyer-question">
          ${options.map(([label],i) => `<label><input type="radio" name="${id}" value="${i}" ${draft[id] === i ? 'checked' : ''}><span>${escapeHTML(label)}</span></label>`).join('')}
          <label><input type="radio" name="${id}" value="" ${draft[id] === undefined ? 'checked' : ''}><span>Skip</span></label>
        </fieldset>
      </div>
      <footer>
        <button type="button" class="text-button" data-action="clear">Clear all</button>
        ${index ? '<button type="button" class="text-button" data-action="back">Back</button>' : ''}
        ${index < questions.length-1 ? '<button type="button" class="text-button" data-action="apply">Apply now</button>' : ''}
        <button type="submit">${index < questions.length-1 ? 'Next →' : 'Apply answers'}</button>
      </footer>`;
    if (dialog.open) {
      form.querySelector('h2').focus({preventScroll:true});
      if (motion()) form.querySelector('.buyer-prompt').animate([
        {opacity:0,transform:`translateX(${12*direction}px)`},{opacity:1,transform:'none'}
      ],{duration:210,easing:ease});
    }
    dialog.scrollTop = 0;
  }
  edit.addEventListener('click', () => {
    draft = {...answers};
    dialog.innerHTML = '<form></form><p>Optional. Answers clear on reload.</p>';
    showQuestion(0);
    dialog.showModal();
  });
  function applyAnswers() {
    answers = draft;
    showAll = false;
    if (viewingGuide) {
      dialog.close();
      helpers.navigate(stepHash(answers.stage ?? step));
    } else {
      render(section);
      announce('Buying checklist updated');
    }
  }
  dialog.addEventListener('change', ({target}) => {
    if (target.value === '') delete draft[target.name];
    else draft[target.name] = Number(target.value);
  });
  dialog.addEventListener('click', ({target}) => {
    switch (target.dataset.action) {
      case 'close': dialog.close(); break;
      case 'back': showQuestion(questionIndex-1); break;
      case 'apply': applyAnswers(); break;
      case 'clear':
        answers = {};
        render(viewingGuide ? stepHash(step).slice(1) : section);
        announce('Answers cleared');
        break;
    }
  });
  dialog.addEventListener('submit', event => {
    event.preventDefault();
    if (questionIndex === questions.length-1) applyAnswers();
    else showQuestion(questionIndex+1);
  });
  dialog.addEventListener('close', () => { if (!dialog.open) dialog.replaceChildren(); });
  return {render, focusStep};
}
