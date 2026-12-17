import test from 'node:test';
import assert from 'node:assert/strict';
import { guideTerms } from '../assets/js/glossary.js';
import { chapters, article, articles } from '../assets/js/buyer-model.js';
import { buyingRoute } from '../assets/js/buying.js';
import { passages, checkpoints } from '../assets/js/buying-flow.js';
import { gaps, renderCheck, renderLibrary, renderPlan, renderStep, renderTopic, stepFor, stepHash } from '../assets/js/buying-reader.js';
import { markDutch } from '../assets/js/dutch.js';
import { buyingSteps, taskGuides } from '../assets/js/buying-steps.js';

const state = (answers = {}, done = new Set(), extra = {}) => ({answers, done, checked:true, steps:buyingSteps(answers), esc:String, ...extra});
const render = (i, answers = {}, done = new Set(), extra = {}) => renderStep(buyingSteps(answers), i, state(answers, done, extra));

test('each step is its own page with one heading and one way forward', () => {
  for (const [i] of chapters.entries()) {
    const html = render(i);
    assert.equal(html.match(/class="flow-heading"/g).length, 1);
    assert.equal(html.match(/aria-current="step"/g).length, 1);
    assert.equal(html.match(/class="button"/g).length, 1);
    assert.equal(buyingRoute(stepHash(i).slice(1)), stepHash(i).slice(1));
    assert(html.includes(`class="button" href="${i < 6 ? stepHash(i+1) : '#topic/mortgage'}"`));
  }
});

test('the guide list reaches all 36 guides, and steps link only to the guides their tasks need', () => {
  const library = renderLibrary(buyingSteps(), state());
  for (const guide of articles.values()) assert(library.includes(`#guide/${guide.id}"`), guide.title.en);
  assert(render(2).match(/#guide\//g).length <= buyingSteps()[2].actions.length);
});

test('the check shows saved answers, then key tasks', () => {
  const first = renderCheck(0, state({buyers:1}));
  assert.match(first, /name="buyers" value="1" checked/);
  assert.doesNotMatch(first, /type="checkbox"/);
  assert.match(renderCheck(1, state({use:2})), /data-question="age" hidden/);
  const last = renderCheck(4, state({stage:0}, new Set(['CHK-01-1'])));
  assert.match(last, /value="CHK-01-1" checked/);
  assert.match(last, /data-finish/);
});

test('the result counts what is missing and starts with the first gap', () => {
  const steps = buyingSteps({stage:1});
  const {tasks, missing} = gaps({stage:1}, new Set(['CHK-01-5']), steps);
  assert.equal(missing.length, tasks.length - 1);
  const html = renderPlan(steps, state({stage:1}, new Set(['CHK-01-5'])));
  assert(html.includes(`<strong>${missing.length}</strong>`));
  assert(html.includes(`class="button" href="${stepHash(missing[0].step, missing[0].id)}"`));
  const all = renderPlan(steps, state({stage:1}, new Set(tasks.map(task => task.id))));
  assert.match(all, /Nothing missing before you make an offer/);
  assert.doesNotMatch(all, /gap-list/);
});

test('the payment comparison sits in the budget step unless paying without a mortgage', () => {
  assert.match(render(1), /class="payments"/);
  assert.doesNotMatch(render(1, {funding:1}), /class="payments"/);
  assert.doesNotMatch(render(2), /class="payments"/);
});

test('each of the 36 deep links opens its own details within the relevant step', () => {
  for (const guide of articles.values()) {
    const i = stepFor(guide.id);
    assert(chapters[i].guides.includes(guide));
    const html = renderTopic(guide,{escapeHTML:String,guideTerms,saved:new Set([guide.id]),bookmark:'',termRows:()=>''});
    assert(html.includes(guide.title.en) && html.includes(guide.sources[0].url));
    assert(html.includes('aria-pressed="true"'));
    assert(html.includes('Step ' + (i+1)) && html.includes(stepHash(i)));
  }
  for (const key of [...Object.keys(passages), ...Object.keys(checkpoints)]) assert(articles.has(key));
});

test('each journey lists every task once, with actionable sources', () => {
  const ids = new Set(Object.keys(taskGuides).map(id => 'CHK-' + id));
  const used = new Set();
  for (const property of [undefined,0,1,2])
  for (const funding of [undefined,0,1])
  for (const use of [undefined,0,1,2,3])
  for (const international of [undefined,0,1,2,3])
  for (const history of [undefined,0,1,2]) {
    const seen = new Set();
    const steps = buyingSteps({property,funding,use,international,history,age:1,buyers:1});
    assert.equal(steps.length,7);
    for (const step of steps) {
      assert(step.trap && step.actions.length && step.links.length);
      const placed = step.actions.flatMap(item => item.links);
      assert(new Set(placed.map(link => link.url)).size >= step.links.length, step.label);
      for (const {url,label,provider} of placed) {
        assert(label && provider && url.startsWith('https://'),JSON.stringify({url,label,provider}));
      }
      for (const item of step.actions) {
        assert(ids.has(item.id) && item.documents && item.how && article(item.guide));
        assert(!seen.has(item.id), item.id);
        seen.add(item.id);
        used.add(item.id);
      }
    }
  }
  assert.deepEqual(used, ids);
});

test('cash purchases, rental flats and new builds receive relevant tasks', () => {
  const cash = {funding:1,property:1,use:2,age:1,international:0};
  assert.match(render(2,cash),/VvE paperwork/);
  assert.match(render(2,cash),/opkoopbescherming/);
  assert.doesNotMatch(render(4,cash),/UWV|lender|mortgage application/i);
  assert.doesNotMatch(render(6,cash),/Register your move|new municipality/);
  assert.doesNotMatch(render(1,cash),/exemption/);
  assert.match(render(1,{use:0,age:1}),/exemption/);
  assert.doesNotMatch(render(1,{use:0,age:1,property:2}),/exemption/);
  assert.match(render(3,{property:2}),/payment milestones/);
  assert.match(render(4),/UWV/);
});

test('a step shows saved checks and opens the requested task', () => {
  const [first, second] = buyingSteps()[0].actions;
  const html = render(0, {}, new Set([first.id]), {openTask:second.id});
  assert(html.includes(first.id + '" checked'));
  assert(html.includes(`data-task="${second.id}" open`));
});

test('Dutch words in English copy are marked so they show in italics', () => {
  const plain = html => html.replaceAll(' lang="nl" translate="no"', '');
  assert.equal(plain(markDutch('The hypotheekakte and the hypotheek')), 'The <i>hypotheekakte</i> and the <i>hypotheek</i>');
  assert.equal(plain(markDutch('Read the VvE paperwork')), 'Read the <i>VvE</i> paperwork');
  assert.equal(markDutch('Mortgage deed'), 'Mortgage deed');
  // Guides introduce a Dutch word with its English meaning in brackets.
  for (const guide of articles.values()) for (const {body} of guide.sections)
    for (const [, word] of body.matchAll(/([\p{Ll}%-]{9,}) \(/gu))
      if (/(akte|belasting|hypotheek|verklaring|verzekering|stelling|plan|garantie|keuring|overeenkomst|regeling|label|bescherming)$/.test(word))
        assert(markDutch(body).includes(`>${word}</i>`) || markDutch(body).includes(`${word}</i>`), word);
});
