import test from 'node:test';
import assert from 'node:assert/strict';
import { buyingGuides, vocabulary } from '../assets/js/buying-data.js';
import { article, articles, buyingTerms, chapters, questions, relatedGuides, screens, tools, validAnswers } from '../assets/js/buyer-model.js';
import { buyingSteps, keyTasks, stages, taskGuides } from '../assets/js/buying-steps.js';
import { buyingRoute } from '../assets/js/buying.js';

test('journey includes each guide once and resolves the full Dutch index', () => {
  const all = chapters.flatMap(item => item.guides);
  assert.equal(articles.size, 36);
  assert.equal(all.length, 36);
  assert.deepEqual(new Set(all), new Set(buyingGuides));
  assert.equal(buyingTerms.length, 64);
  assert.deepEqual(new Set(buyingTerms.map(t => t.nl)), new Set(Object.values(vocabulary).map(t => t.nl)));
  for (const guide of all) {
    assert(!relatedGuides(guide).includes(guide));
    assert(guide.termIds.every(id => vocabulary[id]));
  }
});

const tasksFor = answers => buyingSteps(answers).flatMap(step => step.actions);

test('saved answers keep known options and drop anything else', () => {
  assert.deepEqual(validAnswers(null), {});
  assert.deepEqual(validAnswers('text'), {});
  assert.deepEqual(validAnswers({funding:1, age:9, history:-1, use:'0', stage:7}), {funding:1});
  for (const {id, title, options} of questions) {
    assert(title && options.length > 1);
    options.forEach((_, i) => assert.deepEqual(validAnswers({[id]:i}), {[id]:i}));
  }
});

test('every task points to a published guide', () => {
  assert.equal(Object.keys(taskGuides).length, 33);
  for (const number of Object.values(taskGuides)) assert(article(number));
  assert.equal(new Set(tools.map(tool => tool.id)).size, 9);
  assert(tools.every(tool => buyingGuides.includes(tool.guide)));
});

test('routes cover the check, steps, tasks and guide list', () => {
  for (const hash of ['topic/mortgage','buying/check/1','buying/check/5','buying/step/1','buying/step/7','buying/step/1/01-4','buying/guides','buying/guides/3']) assert.equal(buyingRoute(hash), hash);
  assert.equal(buyingRoute('buying/checklist'), 'topic/mortgage');
  assert.equal(buyingRoute('buying/terms'), 'buying/guides');
  assert.equal(buyingRoute('buying/tools'), 'buying/step/2');
  for (const hash of ['buying/unknown','buying/check/6','buying/step/0','buying/step/8','buying/step/3extra','buying/guides/8']) assert.equal(buyingRoute(hash), undefined);
});

test('the check asks every question once, at most three to a screen', () => {
  const asked = screens.flatMap(screen => screen.questions);
  assert.deepEqual([...asked].sort(), questions.map(question => question.id).sort());
  assert(screens.every(screen => screen.questions.length <= 3));
  const age = questions.find(question => question.id === 'age');
  assert(age.applies({use:0}) && !age.applies({use:2}) && !age.applies({use:0, property:2}));
});

test('every situation gets a short list of key tasks from its own steps', () => {
  for (const funding of [undefined,0,1])
  for (const property of [undefined,0,1,2])
  for (const international of [undefined,0,1,2,3])
  for (const buyers of [undefined,0,1])
  stages.forEach(({from, to}, stage) => {
    const answers = {funding, property, international, buyers, stage};
    const steps = buyingSteps(answers);
    const tasks = keyTasks(answers, steps);
    assert(tasks.length >= 3 && tasks.length <= 10, `${JSON.stringify(answers)} ${tasks.length}`);
    for (const task of tasks) {
      assert(task.step >= from && task.step <= to);
      assert(steps[task.step].actions.some(item => item.id === task.id));
    }
  });
  assert(!keyTasks({stage:2}).some(task => task.id === 'CHK-04-4'));
  assert(keyTasks({stage:3}).some(task => task.id === 'CHK-04-4'));
});

test('the young buyer exemption requires an explicit main residence, irrespective of past ownership', () => {
  for (const use of [undefined,0,1,2,3]) {
    for (const age of [undefined,0,1,2]) {
      for (const history of [undefined,0,1,2]) {
        const tasks = tasksFor({use, age, history});
        assert.equal(tasks.some(task => task.guide === 4), age === 1 && use === 0);
        assert.equal(tasks.some(task => task.guide === 7), history === 1 || history === 2);
      }
    }
  }
});

test('each published guide has text, attributed links and working onward routes', () => {
  for (const guide of buyingGuides) {
    assert(guide.sections.length >= 2 && guide.reviewedOn);
    assert(guide.sections.every(section => section.title && section.body));
    assert(guide.sources.length && guide.sources.every(source => new URL(source.url).protocol === 'https:'));
    assert(relatedGuides(guide).every(next => buyingGuides.includes(next)));
  }
});
