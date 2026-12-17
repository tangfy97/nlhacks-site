import { article, articles, chapters } from './buyer-model.js';
import { allTasks, buyingStages, chips, dueDate, otherDates, questions, stageOfStep, stages, validAnswers } from './buying-steps.js';
import { renderLibrary, renderTopic } from './buying-reader.js';
import { createList } from './list.js';
import { enter } from './motion.js';
import { bindPayments, paymentForm } from './payments.js';

const home = 'topic/mortgage';
export const libraryHash = '#buying/guides';
const stepHash = (step, id) => `#buying/step/${step + 1}${id ? '/' + id.slice(4) : ''}`;

export const buying = {
  title: 'Buying a home', hash: '#' + home, quiet: true, taskHash: (stage, id) => stepHash(stageOfStep.indexOf(stage), id),
  questions, chips, otherDates, stages, stagesFor: buyingStages, allTasks, validAnswers, dueDate, guideOf: task => article(task.guide),
  // Signing and the transfer each close what came before. So does the end of the cooling-off period.
  isPast(task, {stage, signed, transfer, ...answers}, now) {
    if (stage !== 'signed') return false;
    const keys = answers.property?.startsWith('new') ? answers.handover : transfer;
    const reached = keys && keys < now ? 3 : 2;
    return task.stage < reached || task.deadline?.rule === 'cooling' && Boolean(task.date) && task.date < now;
  },
  pastLabel: 'Earlier steps',
  after: ({id}, {funding}) => id === 'look' && funding !== 'cash' ? `<details class="calculator"><summary>Compare monthly payments</summary>${paymentForm}</details>` : '',
  more: `<a href="${libraryHash}">All guides</a>`,
};

/** The list, one of its stages or tasks, or the guide list. Earlier links still work. */
export function buyingRoute(hash) {
  if (/^(topic\/mortgage|buying\/checklist|buying\/tools|buying\/check\/[1-5])$/.test(hash)) return {};
  if (hash === 'buying/terms') return {library: true};
  const guides = /^buying\/guides(?:\/([1-7]))?$/.exec(hash);
  if (guides) return {library: true, chapter: guides[1] && Number(guides[1]) - 1};
  const [, step, id] = /^buying\/step\/([1-7])(?:\/(\d\d-\d))?$/.exec(hash) ?? [];
  if (!step) return;
  const task = allTasks.find(item => item.id === 'CHK-' + id)?.id;
  return {stage: stages[stageOfStep[step - 1]].id, task};
}

export function createBuying(helpers) {
  const {storage, announce} = helpers;
  const topic = document.querySelector('#buy-topic');
  const hub = document.querySelector('#buying-hub');
  // The list is rebuilt after every answer. What someone typed in the calculator stays.
  let calculator;
  function keepCalculator() {
    const fresh = hub.querySelector('.calculator');
    if (!fresh) return;
    if (calculator) { fresh.replaceWith(calculator); return; }
    calculator = fresh;
    bindPayments(calculator.querySelector('.payments'));
  }
  const list = createList(buying, {hub, home: helpers.home, storage, announce, answerKey: 'nlhacks-buying-answers', doneKey: 'nlhacks-buying-tasks',
    changed: keepCalculator});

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
    if (!entering) topic.querySelectorAll(':scope > :not(header)').forEach(part => enter(part));
  }
  function closeTopic() {
    if (!topic.open) return;
    topic.close();
    // The guide stays in the panel until it has slid away.
    Promise.allSettled(topic.getAnimations().map(animation => animation.finished)).then(() => { if (!topic.open) topic.replaceChildren(); });
  }

  function render(route) {
    if (route?.library) hub.innerHTML = renderLibrary();
    else list.render(route);
  }
  function focusPage(route = {}) {
    if (!route.library) { list.focusPage(route); return; }
    const chapter = route.chapter !== undefined && hub.querySelector(`[data-chapter="${route.chapter}"]`);
    (chapter ? chapter.querySelector('h3') : hub.querySelector('h2')).focus({preventScroll:true});
    if (chapter) chapter.scrollIntoView({block:'start', behavior:'instant'});
    else window.scrollTo({top:0, behavior:'instant'});
  }

  const hashFor = id => `${libraryHash}/${chapters.findIndex(chapter => chapter.guides.some(guide => guide.id === id)) + 1}`;
  return {render, focusPage, openTopic, closeTopic, renderHome: list.renderHome, sync: list.sync, hashFor};
}
