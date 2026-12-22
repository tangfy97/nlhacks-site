import test from 'node:test';
import assert from 'node:assert/strict';
import { barge, loadOn } from '../assets/js/houses.js';
import { taxYear } from '../assets/js/official.js';
import { pay } from '../assets/js/tools/pay.js';
import { situations } from '../assets/js/tools/phrases.js';
import { quick, quickHtml } from '../assets/js/tools/quick.js';
import { euro } from '../assets/js/tools/ui.js';
import { events, nextUp } from '../assets/js/tools/year.js';

const now = '2026-12-22';
const ask = (query, more) => quick(query, { now, ...more });
const answers = query => ask(query).map(({ answer }) => answer);

test('a salary gets the sum of the pay page, with its year', () => {
  for (const query of ['4000', '€4000', '€ 4.000,00', '4k', '4000 a month', 'salary 4000', '4000 euro per maand', '48000', '€48k a year']) {
    const [found, more] = ask(query);
    assert.equal(found?.answer, euro(pay({ month: 4000 }).month), query);
    assert.match(found.note, new RegExp(`estimate for ${taxYear.year}`));
    assert.equal(found.pay.month, 4000);
    assert.equal(more, undefined);
  }
  for (const query of ['2027', '112', '0612345678', '4', '1012 ab', '4000 5000', 'form 4000']) assert.deepEqual(ask(query), [], query);
});

test('a day gets its next date, never one that is over', () => {
  assert.deepEqual(answers('king’s day'), ['27 Apr']);
  assert.deepEqual(answers('koningsdag'), ['27 Apr']);
  assert.deepEqual(answers('when is easter?'), ['28 Mar', '29 Mar']);
  assert.deepEqual(answers('holiday'), ['25 Dec']);
  assert.deepEqual(answers('christmas'), ['25 Dec', '26 Dec']);
  assert.match(ask('christmas')[0].note, /Friday, in 3 days/);
  assert.deepEqual(quick('king’s day', { now: '2027-04-28' }).map(({ answer }) => answer), []);
  for (const query of ['day', 'tax', 'rent', 'health', 'school']) assert.deepEqual(ask(query), [], query);
});

test('a sentence gets its Dutch, a Dutch word its meaning', () => {
  assert.equal(ask('thank you')[0].answer, 'Dank u wel.');
  assert.equal(ask('how do I say thank you in Dutch?')[0].answer, 'Dank u wel.');
  assert.equal(ask('dank u wel')[0].answer, 'Dank u wel.');
  assert.deepEqual(answers('uiterlijk'), ['at the latest']);
  assert.deepEqual(ask('uiterlijk', { named: true }), []);
  for (const { href } of ask('thank you')) assert(situations.some(({ id }) => href === `#tools/say/${id}`));
  assert(ask('thank you').length <= 3);
});

test('what someone types never becomes markup', () => {
  assert.deepEqual(ask('<img src=x onerror=alert(1)>'), []);
  assert.doesNotMatch(quickHtml([{ ask: '<b>x</b>', answer: '<i>', dutch: 'ask' }]), /<i>|<b>x/);
});

test('the homepage names the deadline that is close, else the next day', () => {
  assert.match(nextUp('2026-12-22').title, /health insurer/);
  assert.equal(nextUp('2027-04-26').date >= '2027-04-26', true);
  for (let day = Date.parse('2026-12-01'); day <= Date.parse('2027-11-30'); day += 864e5) {
    const date = new Date(day).toISOString().slice(0, 10);
    const next = nextUp(date);
    assert(next?.date >= date, date);
    assert(events.includes(next));
  }
});

test('the barge carries something every day of the year, and the season decides what', () => {
  const seen = new Set();
  for (let day = Date.parse('2027-01-01'); day <= Date.parse('2027-12-31'); day += 864e5) seen.add(loadOn(new Date(day).toISOString().slice(0, 10)));
  assert(!seen.has(undefined));
  assert(seen.size >= 5);
  assert.notEqual(loadOn('2027-04-27'), loadOn('2027-07-01'));
  assert.notEqual(barge('2027-12-20'), barge('2027-07-01'));
});
