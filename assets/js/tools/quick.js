// Answers straight in the search results: what a salary leaves, when a day is, how
// to say something and what a Dutch word means. It only looks things up in what the
// tools already know. Loads with the first search.
import { away, showDate, today } from '../dates.js';
import { chevron, text } from '../flow-ui.js';
import { escapeHTML } from '../html.js';
import { taxYear } from '../official.js';
import { same, split, telling } from '../search.js';
import { amount } from './letter.js';
import { pay } from './pay.js';
import { situations } from './phrases.js';
import { euro } from './ui.js';
import { words } from './words.js';
import { eventsFrom } from './year.js';

const aMonth = 'a month|per month|per maand|monthly|month|pm|p/m', aYear = 'a year|per year|per jaar|yearly|annual|annually|year|pa|p/a';
const about = 'net|gross|netto|bruto|salary|pay|wage|income|before tax|after tax';
const sum = new RegExp(`^(?:(?:${about}|of)\\s+)*(€\\s*)?(\\d[\\d.,]*)\\s*(k)?\\s*(€|euros?|eur)?((?:\\s*(?:${about}|${aMonth}|${aYear}))*)$`, 'i');

/** “4000 net” or “€55k a year”. A bare number that can be a year or a phone number is no salary. */
function salary(query) {
  const found = sum.exec(query.trim());
  if (!found) return;
  const value = amount(found[2].replace(/[.,]$/, '')) * (found[3] ? 1000 : 1);
  const named = /[a-z€]/i.test(query.replace(/k$/i, ''));
  if (!named && !found[3] && value >= 1900 && value <= 2100) return;
  const yearly = new RegExp(`\\b(?:${aYear})\\b`, 'i').test(found[5]) || !new RegExp(`\\b(?:${aMonth})\\b`, 'i').test(found[5]) && value > 20000;
  const month = yearly ? value / 12 : value;
  if (!(month >= 1000 && month <= 20000)) return;
  return {id: 'pay', ask: `${euro(value)} a ${yearly ? 'year' : 'month'} before tax`, answer: euro(pay({month}).month), note: `a month in your bank, estimate for ${taxYear.year}`,
    href: '#tools/pay', pay: {month, per: yearly ? 'year' : 'month'}};
}

// Other names for a day.
const names = [[/^Easter/, 'pasen'], [/^Whit/, 'pentecost pinksteren'], [/^Second day of Christmas/, 'boxing'], [/^Christmas Day/, 'xmas kerst'], [/^The clock/, 'daylight saving summer winter time change'],
  [/^Elections/, 'vote voting'], [/^New Year/, 'eve'], [/health insurer/, 'insurance switch zorgverzekering'], [/^The tax return/, 'taxes deadline'], [/^Budget/, 'third tuesday september']];
// Alone these say nothing about one day.
const vague = new Set(['day', 'days', 'last', 'tax', 'time', 'test', 'health', 'money', 'year', 'new', 'school', 'choose', 'phone', 'legal', 'insurer', 'switch', 'message', 'eve', 'change', 'september']);
const holidayWords = new Set(['holiday', 'public', 'bank', 'next', 'national']);

function days(query, now) {
  const coming = eventsFrom(now).filter(event => event.kind !== 'money');
  if (query.some(word => same(word, 'holiday')) && query.every(word => [...holidayWords].some(other => same(word, other)))) return coming.filter(({kind}) => kind === 'holiday').slice(0, 1);
  if (query.every(word => vague.has(word))) return [];
  const seen = new Set();
  return coming.filter(({title, dutch = ''}) => {
    const all = split([title, dutch, ...names.filter(([pattern]) => pattern.test(title)).map(([, more]) => more)].join(' '));
    if (seen.has(title) || !query.every(word => word === 's' || all.some(other => same(word, other) || word.length > 4 && other.startsWith(word)))) return false;
    seen.add(title);
    return true;
  }).sort((a, b) => (b.kind === 'holiday') - (a.kind === 'holiday')).slice(0, 2);
}
const dayAnswer = ({id, title, date, end, guide}, now) => {
  const on = date < now;
  return {id, ask: title, answer: showDate(on ? end : date).replace(/ \d{4}$/, ''), note: on ? 'is the last day' : `${new Intl.DateTimeFormat('en-GB', {weekday: 'long'}).format(new Date(date + 'T12:00'))}, ${away(date, now)}`,
    href: guide ? `#guide/${guide}` : '#tools/year'};
};

const lines = situations.flatMap(situation => situation.lines.map(line => ({...line, situation: situation.id, words: {en: split(line.en), nl: split(line.nl)}})));
/** A whole sentence, then the typed words in a row, then all of them somewhere. */
function phrases(typed, alone) {
  if (typed.length < 2 && !alone) return [];
  const query = telling(typed);
  const said = ` ${typed.join(' ')} `;
  const fit = ({words: both}) => Math.max(...[both.en, both.nl].map(own => {
    const line = ` ${own.join(' ')} `;
    if (line === said) return 3;
    if (line.includes(said)) return 2;
    return (query.length > 1 || alone) && query.every(word => own.some(other => same(word, other))) ? 1 : 0;
  }));
  const seen = new Set();
  return lines.map(line => ({line, score: fit(line)})).filter(({line, score}) => score && !seen.has(line.nl) && seen.add(line.nl))
    .sort((a, b) => b.score - a.score || a.line.nl.length - b.line.nl.length).slice(0, 2)
    .map(({line}) => ({id: line.nl, ask: line.en, answer: line.nl, dutch: 'answer', href: `#tools/say/${line.situation}`}));
}

function meaning(query) {
  const plain = query.trim().toLowerCase();
  const word = words.find(({forms}) => forms.includes(plain));
  return word && {id: word.nl, ask: plain, answer: word.en, dutch: 'ask'};
}

/** At most three answers. `named` says the word already has its own page, `alone` that nothing else was found. */
export function quick(asked, {now = today(), named = false, alone = false} = {}) {
  const query = asked.trim().replace(/^(?:how (?:do (?:i|you)|to) say|when is|what is|what does)\s+/i, '').replace(/(?:\s+in dutch|\s+mean)?\s*\?*$/i, '');
  const typed = split(query);
  if (!typed.length) return [];
  const money = salary(query);
  if (money) return [money];
  return [!named && meaning(query), ...days(telling(typed), now).map(event => dayAnswer(event, now)), ...phrases(typed, alone)].filter(Boolean).slice(0, 3);
}

const nl = (value, dutch) => dutch ? `<span lang="nl" translate="no">${escapeHTML(value)}</span>` : text(value);
export const quickHtml = answers => answers.map(({ask, answer, note, dutch, href, pay: set}) => {
  const inside = `<span class="quick-ask">${nl(ask, dutch === 'ask')}</span><span class="quick-answer"><b>${nl(answer, dutch === 'answer')}</b>${note ? ` <span>${text(note)}</span>` : ''}</span>`;
  return href ? `<a class="quick" href="${href}"${set ? ` data-pay='${JSON.stringify(set)}'` : ''}>${inside}${chevron}</a>` : `<div class="quick">${inside}</div>`;
}).join('');
