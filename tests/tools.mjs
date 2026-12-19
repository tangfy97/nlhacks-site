import test from 'node:test';
import assert from 'node:assert/strict';
import { guides } from '../assets/js/content.js';
import { addDays } from '../assets/js/dates.js';
import { hackCard } from '../assets/js/hacks-view.js';
import { hackById } from '../assets/js/hacks.js';
import { letters } from '../assets/js/letters.js';
import { limits, links, taxYear } from '../assets/js/official.js';
import { search } from '../assets/js/search.js';
import { letterById, letterForHack, letterList, lettersForGuide, toolPath, tools, toolsRoute } from '../assets/js/tools.js';
import { letterFor, lettersOf } from '../assets/js/tools-view.js';
import { ics } from '../assets/js/tools/calendar.js';
import { examples } from '../assets/js/tools/examples.js';
import { amount, asText, blanks, compose } from '../assets/js/tools/letter.js';
import { due, expatFree, ofNextHundred, pay, tax } from '../assets/js/tools/pay.js';
import { situations } from '../assets/js/tools/phrases.js';
import { resultHtml } from '../assets/js/tools/read-view.js';
import { annotate, kinds, read, validIban } from '../assets/js/tools/reader.js';
import { templates } from '../assets/js/tools/templates.js';
import { words } from '../assets/js/tools/words.js';
import { best, bridges, events, eventsFrom, finalDay, firstDay, nth } from '../assets/js/tools/year.js';
import { files } from '../scripts/pages.mjs';

const guideIds = new Set(guides.map(guide => guide.id));
const now = '2027-01-12';
const from = (text, options) => read(text, {today: now, ...options});
const letter = line => `Gemeente Utrecht\n\nUtrecht, 11 januari 2027\n\nGeachte heer/mevrouw,\n\n${line}\n\nMet vriendelijke groet,`;
const due1 = line => from(letter(line)).deadlines.map(({date, act}) => [date, act]);

test('every tool, letter and situation has an address, and a wrong one is a missing page', () => {
  assert.deepEqual(toolsRoute('tools'), {});
  for (const {id} of tools) {
    assert.equal(toolsRoute('tools/' + id).tool, id);
    assert(files.has(toolPath(id).slice(1) + 'index.html'), id);
  }
  for (const {id} of letterList) assert.deepEqual(toolsRoute('tools/write/' + id), {tool: 'write', part: id});
  for (const wrong of ['tools/nope', 'tools/write/nope', 'tools/read/x', 'tools/pay/x', 'tools/', 'tools/write/constructor']) assert.equal(toolsRoute(wrong), undefined, wrong);
});

test('every letter has a text in both languages, a guide and official pages', () => {
  assert.deepEqual(Object.keys(templates).sort(), letterList.map(item => item.id).sort());
  assert.equal(new Set(letterList.map(item => item.title)).size, letterList.length);
  for (const {id, guide, hacks} of letterList) {
    const template = templates[id];
    assert(guideIds.has(guide), id);
    for (const hack of hacks) assert(hackById.has(hack), `${id}: ${hack}`);
    for (const key of template.keys) assert(links[key], `${id}: ${key}`);
    const fields = new Map(template.fields.map(field => [field.id, field]));
    assert.equal(fields.size, template.fields.length, id);
    const named = at => [template.subject, ...template.body].flatMap(line => [...line.at(at).matchAll(/\{(\w+)\}/g)].map(match => match[1]));
    assert.deepEqual([...new Set(named(-2))].sort(), [...new Set(named(-1))].sort(), `${id}: the two languages ask for other things`);
    const asked = new Set([...named(-2), ...template.body.filter(line => line.length === 3).map(([condition]) => condition.match(/^\w+/)[0])]);
    assert.deepEqual([...asked].sort(), [...fields.keys()].sort(), id);
    for (const [condition] of template.body.filter(line => line.length === 3)) {
      const [, field, wanted] = /^(\w+)(?:=(.*)|!)?$/.exec(condition);
      if (wanted) assert(fields.get(field).options.some(option => option.value === wanted), `${id}: ${condition}`);
    }
  }
});

test('a number in a Dutch letter is the number in its translation', () => {
  const small = {één: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, tien: 10, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, ten: 10};
  const numbers = line => [...line.replace(/\{\w+\}/g, '').matchAll(new RegExp(`\\d+|(?<![\\p{L}])(?:${Object.keys(small).join('|')})(?= (?:dag|week|weken|maand|jaar|day|month|year))`, 'giu'))].map(([found]) => small[found.toLowerCase()] ?? Number(found)).sort();
  for (const [id, template] of Object.entries(templates)) for (const line of [template.subject, ...template.body]) assert.deepEqual(numbers(line.at(-2)), numbers(line.at(-1)), `${id}: ${line.at(-2)}`);
});

test('a letter fills in, keeps its blanks in sight and drops what does not apply', () => {
  const template = templates['deposit-back'];
  assert.deepEqual(blanks(template, {}).sort(), ['amount', 'end', 'home', 'iban']);
  const values = {home: 'Voorbeeldstraat 1', end: '2027-03-31', amount: '1250', iban: 'NL13 TEST 0123 4567 89'};
  assert.deepEqual(blanks(template, values), []);
  const dutch = asText(template, values, 'nl', {name: 'A. Voorbeeld', place: 'Utrecht', date: '2027-04-20'});
  assert.match(dutch.text, /^A\. Voorbeeld\n\nUtrecht, 20 april 2027\n\nOnderwerp: Terugbetaling waarborgsom Voorbeeldstraat 1/);
  assert.match(dutch.text, /Op 31 maart 2027 is de huur/);
  assert.match(dutch.text, /€ 1\.250,00/);
  assert.match(asText(template, values, 'en').text, /On 31 March|31 March 2027[\s\S]*€1,250\.00/);
  assert.match(asText(template, {}, 'nl').text, /\[Address of the home\]/);
  assert.doesNotMatch(asText(templates['report-defects'], {}, 'nl').text, /sinds/);
  assert.match(asText(templates['report-defects'], {since: '2027-01-05', defects: {chosen: ['schimmel', 'een lekkage'], own: 'een kapot slot'}}, 'nl').text, /gebreken: schimmel, een lekkage en een kapot slot\.[\s\S]*sinds 5 januari 2027/);
  // Nothing typed becomes part of the page, only text.
  assert.equal(compose(template, {home: '<b>x</b>'}, 'nl').subject[1].text, '<b>x</b>');
});

test('an amount means the same with a Dutch or an English comma', () => {
  for (const [typed, value] of [['1250', 1250], ['1.250', 1250], ['1,250', 1250], ['1.250,50', 1250.5], ['1,250.50', 1250.5], ['€ 12,5', 12.5], ['0.99', .99], ['1.250.000', 1250000], ['1200 euro', 1200], ['EUR 1.200', 1200], ['1200,-', 1200], ['1.200,00 euro', 1200]]) assert.equal(amount(typed), value, typed);
  for (const wrong of ['', 'abc', '12.3456', '1,2,3', '-5']) assert(Number.isNaN(amount(wrong)), wrong);
});

test('months and weekdays come out in the language of the letter', () => {
  const body = (id, values, lang) => asText(templates[id], values, lang).text;
  assert.match(body('fixed-hours', {hours: '24', months: 'September, October and November 2026'}, 'nl'), /september, oktober en november 2026/);
  assert.match(body('fixed-hours', {hours: '24', months: 'september, oktober en november 2026'}, 'en'), /September, October and November 2026/);
  assert.match(body('work-from-home', {days: {chosen: ['dinsdag', 'donderdag']}}, 'nl'), /dinsdag en donderdag/);
  assert.match(body('work-from-home', {days: {chosen: ['dinsdag', 'donderdag']}}, 'en'), /Tuesday and Thursday/);
});

test('a question that needs a Dutch answer says so', () => {
  // An example with a Dutch word in it belongs to a field that asks for Dutch.
  for (const [id, {fields}] of Object.entries(templates)) for (const field of fields) if (field.type === 'text' && /(?<![\p{L}])(?:een|en|tot|uur|klantnummer|manager|projectmanager|januari|dinsdag|maandag)(?![\p{L}])/iu.test(field.example)) assert(field.dutch, `${id}: ${field.id}`);
});

test('a hack and a guide lead to the letter that goes with them', () => {
  const [[hack, item]] = letterForHack;
  assert(hackCard(hackById.get(hack)).includes('#tools/write/' + item.id));
  assert(hackCard(hackById.get(hack), {base: '/'}).includes('/#tools/write/' + item.id));
  assert.equal(letterFor('no-such-hack'), '');
  for (const {id} of lettersForGuide('rental-contract')) assert(lettersOf('rental-contract', '/').includes(`href="/#tools/write/${id}"`));
  assert(search('deposit').letters.some(found => found.id === 'deposit-back'));
  assert(search('salary').tools.some(found => found.id === 'pay'));
});

test('the reader finds the last day, whatever way it is written', () => {
  assert.deepEqual(due1('Betaal uiterlijk op 28 januari 2027.'), [['2027-01-28', 'pay']]);
  assert.deepEqual(due1('Betaal dit bedrag vóór 28 januari 2027.'), [['2027-01-27', 'pay']], 'before a day means the day before');
  assert.deepEqual(due1('Betaal uiterlijk 28-01-2027.'), [['2027-01-28', 'pay']]);
  assert.equal(due1('U kunt binnen 6 weken na de dagtekening bezwaar maken.')[0][0], '2027-02-21', 'the first day counts, so we say the earlier day');
  assert.equal(due1('Wij hebben uw betaling van 3 december 2026 ontvangen.').length, 0);
  assert.equal(from(letter('U kunt binnen zes weken bezwaar maken.').replace('Utrecht, 11 januari 2027', '')).deadlines.some(({date}) => date), false, 'without a date on the letter there is no day');
  assert.equal(from(letter('U kunt binnen zes weken bezwaar maken.').replace('Utrecht, 11 januari 2027', ''), {dated: '2027-01-11'}).deadlines[0].date, '2027-02-21');
});

test('the reader knows a warning from the thing itself', () => {
  assert.equal(from(letter('Betreft: aanmaning\n\nAls u niet betaalt, volgt een dwangbevel.')).kind.id, 'last');
  assert.equal(from(letter('DWANGBEVEL\n\nIn naam van de Koning.')).kind.id, 'order');
  assert.equal(from('Good morning, please send me the invoice for last month and tell me how to pay it today.').dutch, false);
});

test('money that someone has to pay is never money for them', () => {
  const fine = from('Dienst Uitvoering Onderwijs\n10-01-2027\n\nU moet uw OV-kaart voor 10-02-2027 stopzetten. Doet u dit niet, dan krijgt u een boete van € 75 per halve maand.');
  assert.notEqual(fine.amount?.role, 'get');
  assert.equal(fine.kind, undefined, 'a warning of a fine is no fine');
  assert.deepEqual(fine.deadlines.map(({date, act}) => [date, act]), [['2027-02-09', 'cancel']]);
  assert.notEqual(from(letter('U ontvangt een factuur van € 40,00.')).amount?.role, 'get');
  assert.equal(from(letter('U krijgt de boete van € 40,00 terug.')).amount.role, 'get');
  const refund = from('Belastingdienst\n\nDagtekening 10 januari 2027\n\nVoorlopige aanslag inkomstenbelasting 2027\n\nU ontvangt € 1.240. Wij maken dit bedrag over op uw rekening.');
  assert.deepEqual([refund.kind.id, refund.amount.role], ['refund', 'get']);
});

test('a traffic fine has another letter than any other fine', () => {
  assert.deepEqual(from(letter('Betreft: boete\n\nU reed te hard. De snelheid was 62 km per uur.')).kind.write, ['fine-appeal']);
  assert.equal(from(letter('Betreft: boete\n\nU hebt het formulier te laat ingestuurd.')).kind.write, undefined);
});

test('“you do not have to do anything, if” is no reason to do nothing', () => {
  const insurer = from('Beste klant,\n\nPer 1 januari 2028 verandert uw premie. U betaalt dan € 159,95 per maand. U hoeft niets te doen als u bij ons verzekerd wilt blijven. Wilt u overstappen? Dan moet u uw zorgverzekering uiterlijk 31 december 2027 opzeggen.');
  assert.equal(insurer.nothing, false);
  assert.equal(insurer.kind.id, 'premium');
  assert.equal(insurer.deadlines[0].date, '2027-12-31');
  assert.equal(from(letter('U hoeft verder niets te doen.')).nothing, true);
});

test('a message that wants money by link is a warning, with nothing in it to act on', () => {
  for (const message of ['CJIB: Uw boete van €149,00 staat nog open. Betaal binnen 24 uur via cjib-betalen.info om beslaglegging te voorkomen.', 'PostNL: Je pakket kan niet bezorgd worden. Betaal de kosten via postnl-pakket.info', 'Uw DigiD verloopt. Klik op de link om te verlengen: digid-nl.info/verleng']) {
    const found = from(message);
    assert(found.dutch, message);
    assert.equal(found.kind.id, 'scam', message);
    assert.deepEqual([found.deadlines, found.amount, found.numbers], [[], undefined, []], message);
    const html = resultHtml(message, found, now);
    assert.match(html, /is-serious/);
    assert.equal(html.match(/#guide\/scams/g).length, 1);
  }
  assert.equal(from(letter('Uw factuur staat klaar. Het bedrag van € 45,00 schrijven wij rond 28 januari 2027 af. Bekijk uw factuur op www.voorbeeld.nl.')).kind.id, 'bill');
});

test('only Dutch counts as Dutch', () => {
  for (const other of ['Madame, Monsieur, nous avons bien reçu votre demande de logement. La réponse vous parvient dans un délai de deux semaines.', 'Sehr geehrter Herr, wir haben Ihre Zahlung noch nicht erhalten. Bitte überweisen Sie den Betrag bis zum 30 Januar 2027.', 'Estimado cliente, le informamos de que el importe de la factura de su contrato de luz no ha sido abonado.']) assert.equal(from(other).dutch, false, other);
});

test('what they will do for you is not your last day, and a period can name its first day', () => {
  assert.deepEqual(due1('U krijgt het document binnen 2 weken.'), []);
  assert.deepEqual(due1('U moet het bedrag binnen 14 dagen na 10 januari 2027 betalen.'), [['2027-01-23', 'pay']]);
  assert.equal(from(letter('U moet binnen 24 uur reageren.')).deadlines[0].said, '24 hours');
});

test('every example gives its sender, its kind and something to do', () => {
  const expected = {reminder: ['energieleverancier', 'last'], decision: ['gemeente', 'decision'], parking: ['gemeente', 'parking'], appointment: [undefined, 'invitation'], nothing: ['waterschap', 'refund']};
  for (const today of ['2026-12-18', '2027-02-27', '2027-12-30']) for (const {id, text} of examples) {
    const source = text(today), found = read(source, {today});
    assert.deepEqual([found.sender, found.kind?.id], expected[id], `${id} on ${today}`);
    assert(found.dutch && found.enough, id);
    assert.equal(found.nothing, id === 'nothing', id);
    for (const item of found.deadlines) assert(item.date >= today, `${id}: ${item.date}`);
    if (id !== 'nothing') assert(found.deadlines.length, id);
    for (const number of found.numbers.filter(number => number.iban)) assert(number.valid, id);
    // The marked letter holds the same words as the letter.
    assert.equal(annotate(source, found).replace(/<[^>]+>/g, '').replaceAll('&#39;', "'").replaceAll('&amp;', '&'), source, id);
  }
});

test('a pasted letter cannot add anything to the page', () => {
  const source = letter('<img src=x onerror=alert(1)> Betaal € 10,00 vóór 28 januari 2027. Kenmerk: 1234"<script>');
  const html = resultHtml(source, from(source), now);
  assert.doesNotMatch(html, /<img|<script/);
});

test('an account number with a mistake is found out', () => {
  assert(validIban('NL91 ABNA 0417 1643 00'));
  assert(validIban('DE89370400440532013000'));
  assert(!validIban('NL91 ABNA 0417 1643 01'));
  assert(!validIban('NL91 ABNA 0417 1643'));
});

test('what the reader says leads somewhere', () => {
  for (const {id, guide, write = [], keys} of kinds) {
    assert(!guide || guideIds.has(guide), id);
    for (const item of write) assert(letterById.has(item), `${id}: ${item}`);
    for (const key of keys) assert(links[key], `${id}: ${key}`);
  }
  const forms = words.flatMap(word => word.forms.map(form => form.toLowerCase()));
  assert.equal(new Set(forms).size, forms.length, 'a word is explained twice: ' + forms.filter((form, i) => forms.indexOf(form) !== i));
  for (const {nl, en} of words) assert(en && en.length <= 70 && !/\.$/.test(en), nl);
  assert(letters.some(item => item.id === 'energieleverancier'));
});

test('the year holds real days, in order, with an official page each', () => {
  assert.equal(new Set(events.map(event => event.id)).size, events.length);
  for (const {id, date, end, key, guide, note} of events) {
    assert(!Number.isNaN(Date.parse(date)) && new Date(date + 'T12:00Z').toISOString().startsWith(date) && end >= date, id);
    assert(end >= firstDay && date <= finalDay, id);
    assert(links[key], `${id}: ${key}`);
    assert(!guide || guideIds.has(guide), id);
    assert(!note || note.split(/\s+/).length <= 25, id);
  }
  assert.deepEqual(events.map(event => event.date), events.map(event => event.date).sort());
  // Easter decides five of the days. Work it out from the calendar, not from our own list.
  const easter = year => { const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433), month = Math.floor((h + l - 7 * m + 90) / 25); return `${year}-${String(month).padStart(2, '0')}-${String((h + l - 7 * m + 33 * month + 19) % 32).padStart(2, '0')}`; };
  const holidays = eventsFrom('2027-01-01', 'holiday').map(event => event.date);
  for (const days of [-2, 0, 1, 39, 49, 50]) assert(holidays.includes(addDays(easter(2027), days)), `Easter and ${days}`);
  assert.equal(nth(2027, 3, 0, -1), '2027-03-28');
  assert.equal(nth(2027, 9, 2, 3), '2027-09-21');
});

test('days off that count double start and end with a free day and cost what they say', () => {
  const list = bridges('2026-12-18', ['friday', 'liberation']);
  assert(list.length > 5);
  for (const {start, end, length, take} of list) {
    assert.equal(addDays(start, length - 1), end);
    for (const day of take) assert(day > start && day < end && new Date(day + 'T12:00Z').getUTCDay() % 6, `${start}: ${day}`);
    assert(!take.includes(start) && !take.includes(end));
  }
  assert(list.some(item => item.start === '2026-12-25' && item.end === '2027-01-03' && item.take.length === 4));
  assert(best(list).length <= 6);
  assert(bridges('2027-05-01', []).every(item => item.length && !item.take.includes('2027-05-06')));
});

test('a calendar file holds whole days, ends after the last one and folds long lines', () => {
  const file = ics([{id: 'a', date: '2027-12-31', title: 'Pay; now, please', note: 'x'.repeat(200), alarm: 7}], new Date('2027-01-01T10:00:00Z'));
  assert.match(file, /DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101/);
  assert.match(file, /SUMMARY:Pay\\; now\\, please/);
  assert.match(file, /TRIGGER:-PT159H/);
  assert(file.split('\r\n').every(line => line.length <= 75));
  assert(file.endsWith('END:VCALENDAR\r\n'));
});

test('take-home pay follows the published rates', () => {
  const near = (a, b) => assert(Math.abs(a - b) < 1, `${a} is not ${b}`);
  near(tax(39337), 14098.38);
  near(tax(80819), 14098.38 + 41482 * .3802);
  near(tax(100000), 14098.38 + 41482 * .3802 + 19181 * .495);
  // €48,000: 24% of the first credit is gone, the second is just past its top.
  near(due(48000), tax(48000) - (3164 - .0634 * (48000 - 30910)) - (5791 - .0651 * (48000 - 47784)));
  assert.equal(due(8000), 0);
  let last = 0;
  for (let month = 500; month <= 15000; month += 50) {
    const result = pay({month});
    assert(result.month > last && result.month <= month, `€${month}`);
    near(result.net + result.tax + result.saved, result.gross);
    near(result.month * 12 + result.holidayNet, result.net);
    last = result.month;
  }
  const kept = ofNextHundred({month: 4000});
  assert(kept > 40 && kept < 60);
  // The credits are used up where the table of the tax office says they are.
  near(taxYear.general[1][1] + taxYear.general[1][2] * (80819 - 30910), 0);
  near(taxYear.labour[3][1] + taxYear.labour[3][2] * (136740 - 47784), 0);
});

test('the tax-free part never brings the taxed salary under the requirement', () => {
  assert.equal(expatFree(50000, 'other'), 0);
  assert.equal(expatFree(60000, 'other'), 60000 - taxYear.expatSalary);
  assert.equal(expatFree(100000, 'other'), 100000 * taxYear.expatShare);
  assert.equal(expatFree(50000, 'young'), 50000 - taxYear.expatYoung);
  assert(pay({month: 4000, expat: 'other'}).expatTooLow);
  assert(pay({month: 8000, expat: 'other'}).month > pay({month: 8000}).month);
});

test('the sentences are short, in pairs and not there twice', () => {
  const all = situations.flatMap(situation => situation.lines);
  assert(situations.length >= 15 && all.length >= 150);
  for (const {id, lines} of situations) {
    assert.equal(new Set(lines.map(line => line.nl)).size, lines.length, id);
    assert(lines.some(line => line.they) || lines.length > 4, id);
    for (const {nl, en} of lines) assert(/[.?!…]$/.test(nl) && /[.?!…]$/.test(en) && nl.split(' ').length <= 16, `${id}: ${nl}`);
  }
});

test('the limits a letter names come from official.js', () => {
  for (const key of ['depositBack', 'depositCosts', 'rentRepair', 'rentNotice', 'objection']) assert(limits[key], key);
});
