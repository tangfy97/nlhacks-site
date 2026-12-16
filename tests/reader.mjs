import test from 'node:test';
import assert from 'node:assert/strict';
import { guideTerms } from '../assets/js/glossary.js';
import { chapters, article, articles } from '../assets/js/buyer-model.js';
import { buyingRoute } from '../assets/js/buying.js';
import { passages, checkpoints } from '../assets/js/buying-flow.js';
import { renderReader, renderTopic, stepFor, stepHash } from '../assets/js/buying-reader.js';

import { buyingSteps } from '../assets/js/buying-steps.js';
import { checklistGroups } from '../assets/js/buying-data.js';
const render = (i,answers = {}) => renderReader(i,answers,new Set(),String);

test('one interactive step at a time, with direct links and a checklist finish', () => {
  for (const [i] of chapters.entries()) {
    const html = render(i);
    assert.equal(html.match(/<h2/g).length, 1);
    assert.equal(html.match(/aria-current="step"/g).length,1);
    assert.equal(buyingRoute(stepHash(i).slice(1)), stepHash(i).slice(1));
    assert(html.includes(i === 6 ? '#buying/checklist' : stepHash(i+1)));
    if (i) assert(html.includes(stepHash(i-1)));
    assert(html.includes('#guide/' + article(buyingSteps()[i].guide).id));
  }
  for (const invalid of ['buying/step/0','buying/step/8','buying/step/3extra']) assert.equal(buyingRoute(invalid), undefined);
});

test('each of the 36 deep links opens its own details within the relevant step', () => {
  for (const guide of articles.values()) {
    const i = stepFor(guide.id);
    assert(chapters[i].guides.includes(guide));
    const html = renderTopic(guide,{escapeHTML:String,guideTerms,saved:new Set([guide.id]),bookmark:'',termRows:()=>''});
    assert(html.includes(guide.title.en) && html.includes(guide.sources[0].url));
    assert(html.includes('aria-pressed="true"'));
    assert(html.includes('Return to step ' + (i+1)));
  }
  for (const key of [...Object.keys(passages), ...Object.keys(checkpoints)]) assert(articles.has(key));
});

test('steps have actionable sources and consistent checklist IDs across each journey', () => {
  const ids = new Set(checklistGroups.flatMap(g=>g.tasks.map(t=>t.id)));
  for (const property of [undefined,0,1,2])
  for (const funding of [undefined,0,1])
  for (const use of [undefined,0,1,2,3])
  for (const international of [undefined,0,1])
  for (const history of [undefined,0,1,2]) {
    const seen = new Map();
    const steps = buyingSteps({property,funding,use,international,history,age:1,buyers:1});
    assert.equal(steps.length,7);
    for (const step of steps) {
      assert(step.trap && step.actions.length && step.links.length && article(step.guide));
      for (const {url,label,provider} of step.links) {
        assert(label && provider && (url.startsWith('https://') || url === '#buying/tools'),JSON.stringify({url,label,provider}));
      }
      for (const item of step.actions) {
        assert(ids.has(item.id) && item.documents && item.how);
        if (seen.has(item.id)) assert.deepEqual(item,seen.get(item.id));
        seen.set(item.id,item);
      }
    }
  }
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

test('reader opens the first unfinished task and restores completed checks', () => {
  const [first,second] = buyingSteps()[0].actions;
  const html = renderReader(0,{},new Set([first.id]),String);
  assert(html.includes(first.id + '" checked'));
  assert(html.split('step-tasks" open>')[1].trimStart().startsWith('<summary>'+second.label));
});
