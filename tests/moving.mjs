import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lastDay, validDate } from '../assets/js/dates.js';
import { letters } from '../assets/js/letters.js';
import { allTasks, chips, dueDate, movingStages, otherDates, questions, stages, validAnswers } from '../assets/js/moving-tasks.js';
import { checkedOn, companies, figures, limits, links, official, taxYear, unopened } from '../assets/js/official.js';
import { outside, signpostHtml, source } from '../assets/js/flow-ui.js';
import { plan, renderList, renderSentence, when } from '../assets/js/list.js';
import { moving, movingRoute } from '../assets/js/moving.js';
import { allTasks as buyingTasks } from '../assets/js/buying-steps.js';
import { countries, group } from '../assets/js/passports.js';
import { guideText } from '../assets/js/moving-guides.js';
import { lifeText } from '../assets/js/life-guides.js';
import { buyingText } from '../assets/js/buying-guides.js';
import { guides } from '../assets/js/content.js';
import { hacks } from '../assets/js/hacks.js';
import { kinds } from '../assets/js/tools/reader.js';
import { templates } from '../assets/js/tools/templates.js';
import { events } from '../assets/js/tools/year.js';

const ids = answers => movingStages(answers).flatMap(stage => stage.tasks.map(task => task.id));
const find = (answers, id) => movingStages(answers).flatMap(stage => stage.tasks).find(task => task.id === id);
const allText = {...guideText, ...lifeText, ...buyingText};
const guideIds = new Set(guides.map(guide => guide.id));
const everything = chips.items.map(item => item.id);

// Every combination of the choices, with one country for each group of rules.
function* everyAnswer([question, ...rest] = questions.filter(question => question.options)) {
  if (!question) { yield {}; yield {bring: everything}; return; }
  const values = question.id === 'passport' ? ['DE', 'GB', 'CN'] : question.options.map(option => option.id);
  for (const others of everyAnswer(rest)) for (const value of [undefined, ...values]) yield value === undefined ? others : {...others, [question.id]: value};
}

test('a country leads to the right permit rules', () => {
  const inGroup = name => countries.filter(({id}) => group(id) === name).map(({id}) => id).sort().join(' ');
  assert.equal(inGroup('free').split(' ').length, 31, 'EU 27, Iceland, Liechtenstein, Norway and Switzerland');
  assert.equal(inGroup('permit'), 'AU CA GB JP KR MC NZ US VA');
  for (const id of ['CN', 'IN', 'TR', 'ZA', 'BR', 'UA']) assert.equal(group(id), 'mvv', id);
  assert.equal(new Set(countries.map(({label}) => label)).size, countries.length);
  assert(countries.every(({id, label}) => label && label !== id));
  assert.equal(group(undefined), undefined);
});

test('every set of answers gives complete tasks without duplicates', () => {
  const known = new Map(allTasks.map(task => [task.id, task]));
  for (const answers of everyAnswer()) {
    const own = ids(answers);
    assert.equal(new Set(own).size, own.length, JSON.stringify(answers));
    movingStages(answers).forEach(stage => {
      for (const task of stage.tasks) {
        assert(known.has(task.id), task.id);
        assert(task.label && task.how && task.documents && task.due && task.links.length, task.id);
        assert(task.links.every(({url, label, provider}) => url.startsWith('https://') && label && provider), task.id);
        assert(!task.guide || guideIds.has(task.guide), task.guide);
        if (task.deadline) assert(limits[task.deadline.limit] && (task.deadline.from === 'arrival' || otherDates[task.deadline.from]), task.id);
      }
    });
  }
});

// A question whose answer changes nothing wastes the visitor's time.
test('every option changes the list', () => {
  const list = answers => JSON.stringify(movingStages(answers));
  const contexts = {job: {reason: 'study'}, sponsor: {reason: 'family', passport: 'CN', stay: 'long'}};
  for (const {id, options} of questions.filter(question => question.options)) {
    const values = id === 'passport' ? ['DE', 'GB', 'CN'] : options.map(option => option.id);
    const base = contexts[id] ?? {passport: 'CN', reason: 'other', ...(id === 'reason' ? {stay: 'long'} : {})};
    const lists = values.map(value => list({...base, [id]: value}));
    // Joining a Dutch citizen follows the same rules as joining someone from outside the EU.
    const same = id === 'sponsor' ? 1 : 0;
    assert.equal(new Set(lists).size, values.length - same, id);
  }
  for (const {id} of chips.items) assert.notEqual(list({bring: [id]}), list({}), id);
});

test('answers decide which tasks appear', () => {
  const eu = ids({passport: 'DE', stay: 'long', reason: 'job', home: 'rent'});
  for (const id of ['permit', 'card', 'tb', 'exam', 'integration']) assert(!eu.includes(id), id);
  for (const id of ['documents', 'home', 'bsn', 'insurance', 'ruling', 'digid', 'tax']) assert(eu.includes(id), id);

  const partner = ids({passport: 'CN', stay: 'long', reason: 'family', sponsor: 'dutch', home: 'own'});
  for (const id of ['permit', 'exam', 'card', 'tb', 'integration']) assert(partner.includes(id), id);
  assert(!partner.includes('rent'));
  // No MVV means no exam abroad, but still a permit.
  const british = ids({passport: 'GB', stay: 'long', reason: 'family', sponsor: 'dutch'});
  assert(british.includes('permit') && !british.includes('exam') && !british.includes('tb'));
  // Family of an EU citizen follows EU rules, whatever passport they have.
  const family = {passport: 'CN', stay: 'long', reason: 'family', sponsor: 'eu'};
  assert(!ids(family).includes('exam'));
  assert.match(find(family, 'permit').how, /do not need an MVV/);
  assert.match(find({reason: 'job'}, 'permit').label, /whether you need/);
});

test('a stay under four months does not lead to the municipal register', () => {
  for (const stay of ['short', 'mid']) {
    const answers = {passport: 'CN', stay, reason: 'other'};
    assert.match(find(answers, 'bsn').how, /Breda or Venlo/);
    assert.equal(movingStages(answers)[2].tasks.length, 0);
  }
  assert.doesNotMatch(find({passport: 'DE', stay: 'mid'}, 'bsn').how, /Breda/);
  // A permit depends on the shorter limit.
  assert.match(find({passport: 'CN', stay: 'mid'}, 'permit').label, /Arrange/);
  assert.match(find({passport: 'CN', stay: 'short'}, 'permit').label, /visa/);
});

test('insurance advice follows the reason for moving', () => {
  const label = answers => find({stay: 'long', ...answers}, 'insurance').label;
  assert.equal(label({reason: 'study', job: 'no'}), 'Check your student health cover');
  for (const answers of [{reason: 'study', job: 'yes'}, {reason: 'job'}, {reason: 'family'}]) assert.equal(label(answers), 'Take out health insurance');
  assert.match(label({reason: 'posting'}), /which country/);
  assert.match(label({reason: 'exchange'}), /whether/);
});

test('periods end on the last day that is safe', () => {
  // The example of Dienst Toeslagen: care from 1 May, apply by 31 July.
  assert.equal(lastDay('2027-05-01', '3 months'), '2027-07-31');
  assert.equal(lastDay('2027-01-11', '5 days'), '2027-01-15');
  assert.equal(lastDay('2027-12-30', '5 days'), '2028-01-03');
  assert.equal(lastDay('2026-10-31', '4 months'), '2027-02-28');
  assert.equal(lastDay('2027-10-31', '4 months'), '2028-02-29');
  assert.equal(lastDay('2028-02-29', '12 months'), '2029-02-28');
  assert.equal(lastDay('2027-03-28', '1 week'), '2027-04-03');
  for (const value of ['2027-02-30', '2027-13-01', '0202-01-01', '', undefined, 5]) assert(!validDate(value), String(value));
});

test('a date counts from the right day, or is not shown', () => {
  const answers = {reason: 'job', arrival: '2027-01-11', home: 'rent'};
  const due = (id, extra) => dueDate(find(answers, id), {...answers, ...extra});
  assert.equal(due('bsn'), '2027-01-15');
  assert.equal(due('insurance'), '2027-05-10');
  // These two do not start on arrival, so they need their own day.
  assert.equal(due('ruling'), undefined);
  assert.equal(due('rent'), undefined);
  assert.equal(due('ruling', {work: '2027-02-01'}), '2027-05-31');
  assert.equal(due('rent', {contract: '2027-01-01'}), '2027-06-30');
  assert.equal(when({due: 'Within 4 months'}, '2027-01-01'), 'Within 4 months');
  assert.equal(when({date: '2027-01-15'}, '2027-01-15'), 'By 15 Jan 2027');
  assert.equal(when({date: '2027-01-15'}, '2027-01-16'), 'Was due 15 Jan 2027');
});

test('after arrival, what belongs before the move is set apart', () => {
  const answers = {arrival: '2027-01-11'};
  const early = plan(moving, answers, new Set(), '2027-01-10');
  assert(!early.past.length);
  const here = plan(moving, answers, new Set(['bsn']), '2027-01-11');
  assert(here.past.some(task => task.id === 'budget') && !here.current.some(task => task.id === 'budget'));
  assert.equal(here.missing.length, here.current.length - 1);
  // A link to one of them still opens it, also when the answers leave it out.
  assert(plan(moving, answers, new Set(), '2027-01-11', 'budget').current.some(task => task.id === 'budget'));
  assert(plan(moving, {passport: 'DE'}, new Set(), '2027-01-11', 'permit').current.some(task => task.id === 'permit'));
});

test('old progress, old answers and old links are safe', () => {
  for (const id of ['permit', 'home', 'budget', 'bsn', 'bank', 'digid', 'insurance', 'gp', 'tax']) assert(allTasks.some(task => task.id === id), id);
  assert.deepEqual(validAnswers({passport: 2, stay: 0, reason: 1, job: 1, rent: 0, who: 2, bring: [0, 4], stage: 1}),
    {reason: 'study', job: 'no', stay: 'long', home: 'rent', bring: ['kids', 'car', 'medicine']});
  assert.deepEqual(validAnswers({passport: 'XX', reason: 'job', arrival: '2027-02-30', work: '2027-02-01', bring: ['cat', 'lion']}),
    {reason: 'job', work: '2027-02-01', bring: ['cat']});
  for (const broken of [null, [], 'x', {}, {bring: 'cat'}]) assert.deepEqual(validAnswers(broken), {});

  for (const hash of ['first-steps', 'first-steps/check/1', 'first-steps/check/5']) assert.deepEqual(movingRoute(hash), {}, hash);
  for (const {id} of stages) assert.equal(movingRoute('first-steps/' + id).stage, id);
  assert.equal(movingRoute('first-steps/before/permit').task, 'permit');
  for (const hash of ['first-steps/', 'first-steps/check', 'first-steps/check/6', 'first-steps/before/nothing', 'first-steps/x', 'first-steps/check/1/2', 'home']) assert.equal(movingRoute(hash), undefined, hash);
});

test('the sentence names every choice and hides what does not apply', () => {
  const html = renderSentence(moving, {passport: 'CN', reason: 'job'});
  for (const {label} of questions) assert(html.includes(`aria-label="${label}"`), label);
  assert.match(html, /data-question="sponsor" hidden/);
  assert.doesNotMatch(renderSentence(moving, {passport: 'CN', reason: 'family'}), /data-question="sponsor" hidden/);
  assert.match(renderSentence(moving, {passport: 'DE', reason: 'family'}), /data-question="sponsor" hidden/);
  assert.match(renderList(moving, {answers: {}, done: new Set(allTasks.map(task => task.id))}), /Nothing left/);
});

test('every letter explains itself and leads somewhere', () => {
  assert.deepEqual(letters.map(({sender}) => sender), letters.map(({sender}) => sender).toSorted((a, b) => a.localeCompare(b)));
  for (const {id, meaning, how, links, guide} of letters) assert(meaning && how && links.length && guideIds.has(guide), id);
});

test('guides point to official pages', () => {
  for (const id of Object.keys(allText).filter(id => !id.startsWith('ART-'))) assert(guideIds.has(id), id);
  for (const [id, guide] of Object.entries(allText)) {
    assert(guide.intro && guide.watch.length, id);
    for (const {title, links} of guide.groups) {
      assert(title && links.length, id);
    }
    const urls = guide.groups.flatMap(({links}) => links.map(link => link.url));
    assert.equal(new Set(urls).size, urls.length, id + ' repeats a link');
    for (const table of guide.tables) assert(table.rows.every(row => row.length === table.head.length) && table.head.every(Boolean), id);
  }
  for (const guide of guides.filter(guide => guide.topic !== 'mortgage')) assert(allText[guide.id], guide.id);
});

test('a guide shows a date only if all its official pages have been opened', () => {
  const byUrl = new Map(Object.entries(links).map(([key, link]) => [link[2], key]));
  for (const key of unopened) assert(links[key], key);
  for (const [id, guide] of Object.entries(allText)) {
    const closed = guide.groups.some(group => group.links.some(link => unopened.has(byUrl.get(link.url))));
    assert.equal(guide.reviewedOn, closed ? undefined : checkedOn, id);
  }
});

test('links to pages in Dutch say so', () => {
  for (const [key, [, , , lang]] of Object.entries(links)) assert([undefined, 'nl'].includes(lang), key);
  assert.match(source({provider: 'DUO', lang: 'nl'}), /in Dutch/);
  assert.doesNotMatch(source({provider: 'DUO', lang: 'en'}), /in Dutch/);
  assert.match(outside({url: 'https://example.nl', lang: 'nl'}), /hreflang="nl"/);
});

// The site guides people to the right page. It does not copy what is on it.
test('guides stay short and copy no amounts, rates or years', () => {
  for (const [id, {intro, watch, tables}] of Object.entries(allText)) {
    const words = [intro, ...watch].join(' ').split(/\s+/).length;
    assert(words <= 130, `${id} has ${words} words. Link to the official page instead of explaining it.`);
    for (const table of tables) assert(table.rows.length <= 6, `${id}: a table of more than six rows belongs on the official page`);
    assert(watch.length <= 4, `${id} has more than four warnings`);
  }
  for (const file of ['moving-guides.js', 'life-guides.js', 'buying-guides.js', 'moving-tasks.js', 'buying-steps.js', 'letters.js', 'hacks.js']) {
    // The words a hack is checked against are copied from its page on purpose: they are in lower case.
    const source = readFileSync(new URL('../assets/js/' + file, import.meta.url), 'utf8').replace(/30%( ruling|-regeling)|\b0[89]00-\d{4}/g, '')
      .replace(/'[^'\n]*'/g, quoted => file === 'hacks.js' && quoted === quoted.toLowerCase() ? "''" : quoted);
    assert.deepEqual(source.match(/€\s?\d[\d.,]*|\d\s?%|\b20\d\d\b/g) ?? [], [], `${file}: link to the official page instead`);
    assert.deepEqual(source.match(/\b(\d+|one|two|three|four|five|six|eight|twelve) (day|week|month|year)s?\b/gi) ?? [], [], `${file}: put time limits in official.js`);
  }
});

// The tools show pages of their own: under a letter, a day, a kind of letter and the pay.
const toolLinks = [...Object.values(templates).flatMap(letter => letter.keys), ...events.map(event => event.key), ...kinds.flatMap(kind => kind.keys), taxYear.link, 'expat', 'holidayPayRule'].map(official);
// Pages that carry a year in their address or name. Replace them every 1 December.
const yearly = new Set([...events.map(event => event.key), 'rentFree', 'rentIncrease']);

test('every official link and limit is used, and every limit names its source', () => {
  const used = new Set([...Object.values(allText).flatMap(guide => guide.groups.flatMap(group => group.links)),
    ...letters.flatMap(letter => letter.links), ...buyingTasks.flatMap(task => task.links), ...hacks.flatMap(hack => [hack.link, ...hack.others]), ...toolLinks, ...[...everyAnswer()].flatMap(a => movingStages(a).flatMap(s => s.tasks.flatMap(t => t.links)))].map(link => link.url));
  const source = ['moving-guides.js', 'life-guides.js', 'moving-tasks.js', 'letters.js', 'passports.js', 'buying-steps.js', 'buying-guides.js', 'hacks.js', 'tools/templates.js', 'tools/reader.js', 'tools/year.js'].map(file => readFileSync(new URL('../assets/js/' + file, import.meta.url), 'utf8')).join();
  for (const [key, [provider, label, url]] of Object.entries(links)) {
    assert(provider && label && url.startsWith('https://'), key);
    assert(used.has(url) || [...Object.values(limits), ...Object.values(figures)].some(item => item[1] === key), `${key} is not used`);
    // A yearly figure's own page may carry the year. It is replaced every 1 December.
    if (!yearly.has(key) && !Object.values(figures).some(item => item[1] === key)) assert.doesNotMatch(label + url, /20(2[4-9]|3\d)/, `${key} goes out of date. Find the page that is kept up to date.`);
  }
  for (const [key, [text, link, proof]] of Object.entries(limits)) {
    assert(text && links[link] && (proof === null || proof === proof.toLowerCase()), key);
    assert(source.includes('limit.' + key) || source.includes('limits.' + key) || source.includes(`deadline: {limit: '${key}'`), `${key} is not used`);
  }
  // A figure says its year and where it comes from, and a table of figures shows that page.
  const shown = new Set(Object.values(allText).flatMap(guide => guide.tables.flatMap(table => table.source.map(link => link.url))));
  for (const [key, [text, link, proof, year]] of Object.entries(figures)) {
    assert(text && links[link] && (proof === null || proof === proof.toLowerCase()) && Number.isInteger(year), key);
    assert(source.includes('figure.' + key), `${key} is not used`);
    assert(shown.has(links[link][2]), `${key}: show ${link} under its table`);
  }
});

test('a table of figures names its year and shows its source', () => {
  const html = signpostHtml(allText.pay);
  assert.match(html, /Income tax in 20\d\d/);
  assert.match(html, /<p class="table-source">Source: <a href="https:\/\/www\.belastingdienst\.nl\//);
  for (const table of Object.values(allText).flatMap(guide => guide.tables))
    if (table.rows.some(row => Object.values(figures).some(([text]) => row.join().includes(text)))) assert(/20\d\d/.test(table.title) && table.source.length, table.title);
  // A table with a limit in it shows where that limit comes from.
  for (const table of Object.values(allText).flatMap(guide => guide.tables))
    if (table.rows.some(row => /%/.test(row.join()))) assert(table.source.length, table.title);
});

test('companies are listed by name, alphabetically, and never in a task', () => {
  for (const key of companies) assert(links[key], key);
  for (const [id, guide] of Object.entries(allText)) for (const {links: items} of guide.groups) {
    const names = items.filter(item => item.company).map(item => item.provider);
    assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', {sensitivity: 'base'})), id);
  }
  const tasks = [...everyAnswer()].flatMap(a => movingStages(a).flatMap(s => s.tasks.flatMap(t => t.links)));
  assert(!tasks.some(link => link.company));
  assert.match(signpostHtml(allText['bank-account']), /<span>ABN AMRO<\/span> <small>Start without a <i lang="nl"/);
});

test('what is late or due soon comes first', () => {
  const answers = {passport: 'CN', reason: 'family', arrival: '2026-11-20', bring: ['dog', 'goods']};
  const {missing, urgent} = plan(moving, answers, new Set(), '2026-12-17');
  assert.deepEqual(missing.slice(0, 2).map(task => task.id), ['bsn', 'dog']);
  assert(urgent.every(task => task.date <= '2026-12-31'));
  assert(missing.every(task => task.stage > 0), 'nothing is left under “Before you move” after arrival');
  assert.equal(plan(moving, answers, new Set(['bsn', 'dog']), '2026-12-17').urgent.length, 0);
});
