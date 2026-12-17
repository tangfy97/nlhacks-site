import test from 'node:test';
import assert from 'node:assert/strict';
import { allTasks, keyTasks, movingStages, questions, screens, stages, validAnswers } from '../assets/js/moving-tasks.js';
import { gaps, movingRoute, renderCheck, renderPlan } from '../assets/js/moving.js';
import { guideText } from '../assets/js/moving-guides.js';
import { guides } from '../assets/js/content.js';

const ids = answers => movingStages(answers).flatMap(stage => stage.tasks.map(task => task.id));
const guideIds = new Set(guides.map(guide => guide.id));

// Every combination of the single-answer questions, with nothing and everything packed.
function* everyAnswer([question, ...rest] = questions) {
  if (!question) { yield {}; return; }
  const values = question.multiple ? [undefined, [], question.options.map((_, i) => i)] : [undefined, ...question.options.keys()];
  for (const others of everyAnswer(rest)) for (const value of values) yield value === undefined ? others : {...others, [question.id]: value};
}

test('every set of answers gives complete tasks without duplicates', () => {
  const known = new Map(allTasks.map(task => [task.id, task.stage]));
  for (const answers of everyAnswer()) {
    movingStages(answers).forEach((stage, index) => {
      const own = stage.tasks.map(task => task.id);
      assert.equal(new Set(own).size, own.length);
      for (const task of stage.tasks) {
        assert.equal(known.get(task.id), index, task.id);
        assert(task.label && task.how && task.documents && task.due && task.links.length, task.id);
        assert(task.links.every(({url, label, provider}) => url.startsWith('https://') && label && provider), task.id);
        assert(!task.guide || guideIds.has(task.guide), task.guide);
      }
    });
  }
});

test('answers decide which tasks appear', () => {
  const eu = ids({passport: 0, stay: 0, reason: 0, rent: 0});
  for (const id of ['permit', 'card', 'tb', 'exam', 'integration']) assert(!eu.includes(id), id);
  for (const id of ['documents', 'home', 'bsn', 'insurance', 'ruling', 'digid', 'tax']) assert(eu.includes(id), id);

  const partner = ids({passport: 2, stay: 0, reason: 2, rent: 1});
  for (const id of ['permit', 'exam', 'card', 'tb', 'integration']) assert(partner.includes(id), id);
  assert(!partner.includes('rent'));
  // No MVV means no exam abroad and no TB test, but still a permit.
  const british = ids({passport: 1, stay: 0, reason: 2});
  assert(british.includes('permit') && !british.includes('exam') && !british.includes('tb'));

  const all = ids({who: 3, bring: [0, 1, 2, 3, 4, 5]});
  for (const id of ['school', 'childbenefit', 'car', 'pet', 'dog', 'goods', 'medicine', 'licence']) assert(all.includes(id), id);
  assert(!ids({who: 0, bring: []}).some(id => ['school', 'childbenefit', 'car', 'pet', 'dog'].includes(id)));
});

test('a short stay is not sent to the municipality', () => {
  const steps = movingStages({passport: 2, stay: 1, reason: 0});
  assert.match(steps[1].tasks.find(task => task.id === 'bsn').how, /Breda or Venlo/);
  assert.equal(steps[2].tasks.length, 0);
  assert.equal(gaps({stay: 1, stage: 2}, new Set()).goal, 'as you settle in');
});

test('someone who only studies is not told to buy Dutch insurance', () => {
  const insurance = answers => movingStages(answers)[1].tasks.find(task => task.id === 'insurance').label;
  assert.equal(insurance({reason: 1, job: 1}), 'Check your student health cover');
  assert.equal(insurance({reason: 1, job: 0}), 'Take out health insurance');
  assert.doesNotMatch(movingStages({reason: 1, job: 1})[1].trap, /insurance/);
});

test('the result counts up to the current stage and skips what only fits before the move', () => {
  assert(keyTasks({stage: 0}).every(task => task.stage === 0));
  assert(keyTasks({stage: 0}).some(task => task.id === 'budget'));
  const settled = keyTasks({stage: 2});
  assert(settled.some(task => task.stage === 2) && !settled.some(task => task.id === 'budget'));
  const {tasks, missing} = gaps({stage: 1}, new Set(['bsn']));
  assert.equal(missing.length, tasks.length - 1);
});

test('old progress, old links and broken answers are safe', () => {
  for (const id of ['permit', 'home', 'budget', 'bsn', 'bank', 'digid', 'insurance', 'gp', 'tax']) assert(allTasks.some(task => task.id === id), id);
  assert.deepEqual(validAnswers({passport: 9, stay: '1', who: 2, bring: [0, 7]}), {who: 2});
  assert.deepEqual(validAnswers({bring: [0, 5]}), {bring: [0, 5]});
  assert.deepEqual(validAnswers(null), {});
  assert.deepEqual(movingRoute('first-steps'), {page: 'plan'});
  for (const {id} of stages) assert.equal(movingRoute('first-steps/' + id).page, 'stage');
  assert.equal(movingRoute('first-steps/before/permit').task, 'permit');
  for (const hash of ['first-steps/', 'first-steps/check', 'first-steps/check/6', 'first-steps/before/bsn', 'first-steps/x', 'first-steps/check/1/2', 'home']) assert.equal(movingRoute(hash), undefined, hash);
});

test('the check asks every question once and ends with what is done', () => {
  assert.deepEqual(screens.flatMap(screen => screen.questions), questions.map(question => question.id));
  const last = renderCheck(screens.length - 1, {answers: {stage: 0}, done: new Set(['home'])});
  assert.match(last, /value="home" checked/);
  assert.match(renderPlan(movingStages({}), {answers: {}, done: new Set(), checked: true}), /Start with the first/);
});

test('guides for living here are complete and sourced', () => {
  for (const [id, guide] of Object.entries(guideText)) {
    assert(guideIds.has(id), id);
    assert(guide.reviewedOn && guide.sources.length, id);
    for (const source of guide.sources) assert(source.name && source.url.startsWith('https://'), id);
    for (const {title, body, list, table} of guide.sections) {
      assert(title && body, id);
      assert(!list || list.length > 1);
      if (table) assert(table.rows.every(row => row.length === table.head.length), `${id}: ${title}`);
    }
  }
  for (const guide of guides.filter(guide => guide.topic !== 'mortgage')) assert(guideText[guide.id], guide.id);
});
