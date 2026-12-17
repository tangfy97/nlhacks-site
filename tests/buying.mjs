import test from 'node:test';
import assert from 'node:assert/strict';
import { buyingGuides, vocabulary } from '../assets/js/buying-data.js';
import { article, articles, buyingTerms, chapters, relatedGuides, tools } from '../assets/js/buyer-model.js';
import { allTasks, buyingStages, chips, dueDate, otherDates, questions, stages, taskGuides, validAnswers } from '../assets/js/buying-steps.js';
import { buying, buyingRoute } from '../assets/js/buying.js';
import { coolingEnd } from '../assets/js/dates.js';
import { plan, renderList, renderNext, renderSentence, when } from '../assets/js/list.js';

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

const tasksFor = answers => buyingStages(answers).flatMap(stage => stage.tasks);
const find = (answers, id) => tasksFor(answers).find(task => task.id === 'CHK-' + id);
const has = (answers, id) => Boolean(find(answers, id));
const asked = questions.filter(question => question.options);
const facts = chips.items.map(item => item.id);

function* everyAnswer([question, ...rest] = asked) {
  if (!question) { yield {}; yield {facts}; return; }
  for (const others of everyAnswer(rest)) for (const value of [undefined, ...question.options.map(option => option.id)]) yield {...others, [question.id]: value};
}

test('every set of answers gives complete tasks without duplicates', () => {
  const known = new Map(allTasks.map(task => [task.id, task]));
  const used = new Set();
  for (const answers of everyAnswer()) {
    const seen = new Set();
    buyingStages(answers).forEach((stage, index) => {
      assert(stage.tasks.length, stage.id);
      for (const task of stage.tasks) {
        assert(!seen.has(task.id), task.id);
        seen.add(task.id);
        used.add(task.id);
        assert.equal(known.get(task.id)?.stage, index, task.id);
        assert(task.label && task.how && task.documents && article(task.guide), task.id);
        assert(task.links.every(({url, label, provider}) => url.startsWith('https://') && label && provider), task.id);
        if (task.deadline) assert(task.due && (otherDates[task.deadline.from] || questions.some(question => question.id === task.deadline.from)), task.id);
      }
    });
  }
  assert.deepEqual([...used].sort(), Object.keys(taskGuides).map(id => 'CHK-' + id).sort());
  assert.equal(new Set(tools.map(tool => tool.id)).size, 9);
  assert(tools.every(tool => buyingGuides.includes(tool.guide)));
});

// A question whose answer changes nothing wastes the visitor's time.
test('every option changes the list', () => {
  const contexts = {age: {use: 'live', property: 'house'}, buyers: {}, stage: {}};
  for (const {id, options} of asked) {
    const seen = options.map(option => {
      const answers = {...contexts[id], [id]: option.id};
      return JSON.stringify([tasksFor(answers), plan(buying, answers, new Set(), '2027-01-01').past.map(task => task.id)]);
    });
    assert.equal(new Set(seen).size, options.length, id);
  }
  const list = answers => JSON.stringify(tasksFor(answers));
  for (const id of facts) assert.notEqual(list({facts: [id]}), list({}), id);
});

test('answers decide which tasks appear', () => {
  const cash = {funding: 'cash', property: 'flat', use: 'let', age: 'young', facts};
  for (const id of ['01-6', '03-1', '02-4', '08-6']) assert(has(cash, id), id);
  for (const id of ['01-1', '01-2', '01-5', '05-2', '05-3', '06-1', '06-2', '07-5', '08-1']) assert(!has(cash, id), id);
  assert.doesNotMatch(JSON.stringify(tasksFor(cash).map(task => [task.label, task.how, task.documents])), /lender|mortgage/i);
  const build = {property: 'newHouse', use: 'live', age: 'young'};
  assert(has(build, '08-7') && !has(build, '07-5') && !has(build, '04-2') && !has(build, '05-1') && !has(build, '03-1'));
  assert.match(find(build, '04-1').label, /payment milestones/);
  assert(has({property: 'newFlat'}, '03-1'));
});

test('the young buyer exemption requires an explicit main residence, irrespective of past ownership', () => {
  for (const use of [undefined, 'live', 'second', 'let'])
  for (const age of [undefined, 'minor', 'young', 'older'])
  for (const history of [undefined, 'never', 'now', 'before']) {
    const tasks = tasksFor({use, age, history});
    const young = age === 'young' && use === 'live';
    assert.equal(tasks.some(task => task.guide === 4), young);
    assert.equal(tasks.some(task => task.id === 'CHK-07-5'), young);
    assert.equal(tasks.some(task => task.guide === 7), history === 'now' || history === 'before');
  }
});

test('the cooling-off period has three days, two of them working days', () => {
  // The first is the example of Rijksoverheid: Thursday to Monday.
  for (const [received, end] of [['2027-01-07', '2027-01-11'], ['2027-01-08', '2027-01-12'], ['2027-01-09', '2027-01-12'], ['2027-01-10', '2027-01-13'], ['2027-01-11', '2027-01-14'], ['2027-01-06', '2027-01-09']])
    assert.equal(coolingEnd(received), end, received);
});

test('a date counts from the right day, or is not shown', () => {
  const answers = {stage: 'signed', signed: '2027-01-07', transfer: '2027-03-01', use: 'live', age: 'young'};
  const due = (id, extra) => dueDate(find({...answers, ...extra}, id), {...answers, ...extra});
  assert.equal(due('04-4'), '2027-01-11');
  assert.equal(due('07-5'), '2027-02-28');
  assert.equal(due('07-4'), '2027-03-01');
  for (const id of ['05-1', '05-3', '05-4', '08-1']) assert.equal(due(id), undefined, id);
  assert.equal(due('05-3', {financing: '2027-02-01'}), '2027-02-01');
  assert.equal(due('08-1', {move: '2027-03-10'}), '2027-03-15');
  // A new home is handed over later than the land.
  assert.equal(due('07-4', {property: 'newHouse'}), undefined);
  assert.equal(due('07-4', {property: 'newHouse', handover: '2028-03-01'}), '2028-03-01');
  // These dates are hidden in the sentence before signing, so they do not count.
  assert.equal(due('04-4', {stage: 'looking'}), undefined);
  assert.equal(when({date: '2027-01-11', over: 'Ended'}, '2027-01-12'), 'Ended 11 Jan 2027');
});

test('signing and the transfer each set apart what came before', () => {
  const at = (answers, now) => plan(buying, answers, new Set(), now);
  const open = result => new Set(result.current.map(task => task.stage));
  assert.equal(at({}, '2027-01-01').past.length, 0);
  const signed = {stage: 'signed', signed: '2027-01-07', transfer: '2027-03-01'};
  assert.deepEqual(open(at(signed, '2027-01-11')), new Set([2, 3]));
  const ended = (now, wanted) => plan(buying, signed, new Set(), now, wanted).past.some(task => task.id === 'CHK-04-4');
  assert(!ended('2027-01-11') && ended('2027-01-12') && !ended('2027-01-12', 'CHK-04-4'));
  assert.deepEqual(open(at(signed, '2027-03-01')), new Set([2, 3]));
  assert.deepEqual(open(at(signed, '2027-03-02')), new Set([3]));
  // With a new build, the finished home still has to be checked after the land transfer.
  assert.deepEqual(open(at({...signed, property: 'newHouse'}, '2027-03-02')), new Set([2, 3]));
  // A link still opens a task that the answers leave out.
  assert(plan(buying, {funding: 'cash'}, new Set(), '2027-01-01', 'CHK-01-1').current.some(task => task.id === 'CHK-01-1'));
});

test('old answers keep their meaning and broken ones are dropped', () => {
  assert.deepEqual(validAnswers({stage: 3, buyers: 1, property: 1, use: 0, age: 1, funding: 0, history: 2, international: 2}),
    {stage: 'signed', buyers: 'together', property: 'flat', use: 'live', age: 'young', funding: 'mortgage', history: 'before', facts: ['permit', 'records']});
  // New build did not say which kind, so it is asked again.
  assert.deepEqual(validAnswers({property: 2, age: 9, stage: 7}), {});
  assert.deepEqual(validAnswers({stage: 'signed', signed: '2027-02-30', transfer: '2027-03-01', use: 'castle', facts: ['debt', 'lion']}), {stage: 'signed', transfer: '2027-03-01', facts: ['debt']});
  for (const broken of [null, [], 'text', {}, {facts: 'debt'}]) assert.deepEqual(validAnswers(broken), {});
});

test('routes open the list, a stage, a task or the guide list', () => {
  for (const hash of ['topic/mortgage', 'buying/check/1', 'buying/check/5', 'buying/checklist', 'buying/tools']) assert.deepEqual(buyingRoute(hash), {}, hash);
  assert.deepEqual(['1', '2', '3', '4', '5', '6', '7'].map(step => buyingRoute('buying/step/' + step).stage), ['look', 'look', 'offer', 'offer', 'signed', 'signed', 'after']);
  assert.equal(buyingRoute('buying/step/1/01-4').task, 'CHK-01-4');
  for (const task of allTasks) {
    const route = buyingRoute(buying.taskHash(task.stage, task.id).slice(1));
    assert.deepEqual(route, {stage: stages[task.stage].id, task: task.id});
  }
  for (const hash of ['buying/terms', 'buying/guides', 'buying/guides/3']) assert(buyingRoute(hash).library, hash);
  assert.equal(buyingRoute('buying/guides/3').chapter, 2);
  for (const hash of ['buying/unknown', 'buying/check/6', 'buying/step/0', 'buying/step/8', 'buying/step/3extra', 'buying/guides/8', 'topic/housing', 'guide/buy-21', 'home']) assert.equal(buyingRoute(hash), undefined, hash);
});

test('the list and sentence show what the answers need', () => {
  const html = renderSentence(buying, {stage: 'looking', use: 'second'});
  for (const {label} of questions) assert(html.includes(`aria-label="${label}"`), label);
  for (const id of ['signed', 'transfer', 'age']) assert(html.includes(`data-question="${id}" hidden`), id);
  const list = answers => renderList(buying, {answers, done: new Set()}, undefined, '2027-01-01');
  assert.match(list({}), /class="payments"/);
  assert.doesNotMatch(list({funding: 'cash'}), /class="payments"/);
  assert.match(list({facts: ['debt']}), /#guide\/buy-/);
  assert.match(renderList(buying, {answers: {}, done: new Set(allTasks.map(task => task.id))}), /Nothing left/);
  assert.match(renderNext(buying, {}, new Set(), '2027-01-01'), /is-quiet.*aria-label="See all \d+: Buying a home"/);
});

test('each published guide has text, attributed links and working onward routes', () => {
  for (const guide of buyingGuides) {
    assert(guide.sections.length >= 2 && guide.reviewedOn);
    assert(guide.sections.every(section => section.title && section.body));
    assert(guide.sources.length && guide.sources.every(source => new URL(source.url).protocol === 'https:'));
    assert(relatedGuides(guide).every(next => buyingGuides.includes(next)));
  }
});
