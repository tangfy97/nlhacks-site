import test from 'node:test';
import assert from 'node:assert/strict';
import { buyingGuides, checklistGroups, vocabulary } from '../assets/js/buying-data.js';
import { article, articles, buyingTerms, chapters, plan, questions, relatedGuides, tools } from '../assets/js/buyer-model.js';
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

test('each answer works independently and leaves the full checklist available', () => {
  assert.equal(plan({}).picks.size, 0);
  assert.equal(plan({age:-1, history:null}).picks.size, 0);
  for (const question of questions) {
    question.options.forEach(([label,guide], index) => {
      const result = plan({[question.id]:index});
      assert(buyingGuides.includes(guide), label);
      assert.deepEqual([...result.picks.keys()], [guide]);
      assert.deepEqual(new Set(result.groups), new Set(checklistGroups));
    });
  }
});

test('stage changes priorities without treating ownership history as age', () => {
  const result = plan({stage:3, buyers:1, history:0, age:1});
  assert.equal(result.groups[0].id, 'CHK-04');
  assert.equal(result.chapter, chapters[3]);
  assert.deepEqual([...result.picks.keys()], [19,6,1,12].map(article));
  assert(!plan({history:0}).picks.has(article(4)));
  assert(!plan({age:1}).picks.has(article(4)));
  assert.equal(plan({}).groups[0].id, 'CHK-01');
});

test('tasks and previews link to real entries without invoking calculations', () => {
  const tasks = checklistGroups.flatMap(group => group.tasks);
  assert.equal(new Set(tasks.map(task => task.id)).size, 37);
  assert(tasks.every(task => articles.has(task.ref)));
  assert.equal(new Set(tools.map(tool => tool.id)).size, 9);
  assert(tools.every(tool => buyingGuides.includes(tool.guide)));
  assert.equal(buyingRoute('topic/mortgage'), 'topic/mortgage');
  assert.equal(buyingRoute('buying/unknown'), undefined);
});

test('young buyer prompts require an explicit main residence, irrespective of past ownership', () => {
  for (const use of [undefined,0,1,2,3]) {
    for (const age of [undefined,0,1,2]) {
      for (const history of [undefined,0,1,2]) {
        const {picks} = plan({use, age, history});
        assert.equal(picks.has(article(4)), age === 1 && use === 0);
        assert.equal(picks.has(article(11)), history === 0 && use === 0);
        assert.equal(picks.has(article(7)), history === 1 || history === 2);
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
